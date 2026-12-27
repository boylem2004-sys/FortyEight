import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import {
  normalizeResearchedEvent,
  pageKey,
  researchPrompt,
  researchReportSchema,
  upcomingWeekend,
  type EventFeed,
} from "@fortyeight/core";
import { z } from "zod";

const REPORT_TOOL = "report_events";
/** Caps what one run can cost. */
const MAX_SEARCHES = 12;
const MAX_TURNS = 4;

/**
 * Claude searches the web for festivals, parades, and other events that no
 * calendar feed lists. Returns null until the key and model name are set.
 * Results are saved as unverified, and only if their source page really came
 * up in the search.
 */
export function webResearchFeed(): EventFeed | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.AI_MODEL_RANK;
  if (!apiKey || !model) return null;
  const { $schema: _, ...reportSchema } = z.toJSONSchema(researchReportSchema);

  return {
    id: "web-research",
    // Two searches never find the same list, so a missing event means nothing.
    complete: false,
    async pull({ window, timezone }) {
      const client = new Anthropic({ apiKey, timeout: 240_000, maxRetries: 1 });
      const pagesSeen = new Set<string>();
      const messages: Anthropic.MessageParam[] = [
        { role: "user", content: researchPrompt(upcomingWeekend(window.start)) },
      ];

      for (let turn = 0; turn < MAX_TURNS; turn++) {
        const response = await client.messages
          .stream({
            model,
            max_tokens: 32_000,
            output_config: { effort: "medium" },
            tools: [
              {
                type: "web_search_20260318",
                name: "web_search",
                max_uses: MAX_SEARCHES,
                // Plain search results, so we can check each source page ourselves.
                allowed_callers: ["direct"],
                user_location: {
                  type: "approximate",
                  city: "Philadelphia",
                  region: "Pennsylvania",
                  country: "US",
                  timezone,
                },
              },
              {
                name: REPORT_TOOL,
                description: "Hand back the final list of events. Call this once, at the end.",
                strict: true,
                input_schema: reportSchema as Anthropic.Tool.InputSchema,
              },
            ],
            messages,
          })
          .finalMessage();

        for (const block of response.content) {
          if (block.type !== "web_search_tool_result" || !Array.isArray(block.content)) continue;
          for (const result of block.content) {
            const key = pageKey(result.url);
            if (key) pagesSeen.add(key);
          }
        }

        if (response.stop_reason === "pause_turn") {
          messages.push({ role: "assistant", content: response.content });
          continue;
        }
        const report = response.content.find(
          (block): block is Anthropic.ToolUseBlock =>
            block.type === "tool_use" && block.name === REPORT_TOOL,
        );
        if (response.stop_reason !== "tool_use" || !report) {
          throw new Error(`Web research ended without a report (${response.stop_reason})`);
        }
        const { events: found } = researchReportSchema.parse(report.input);
        const events = found.flatMap(
          (event) => normalizeResearchedEvent(event, pagesSeen, timezone) ?? [],
        );
        return { events, skipped: found.length - events.length };
      }
      throw new Error("Web research took too many turns");
    },
  };
}
