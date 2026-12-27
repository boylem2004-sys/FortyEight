import { deleteAccountResponseSchema } from "@fortyeight/core";
import { requireUser } from "@/lib/server/auth";
import { jsonError, jsonOk } from "@/lib/server/http";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * DELETE /api/v1/account
 * Deletes the caller's own account. The database removes their profile,
 * answers, and plans along with it (every table cascades from auth.users).
 */
export async function DELETE(request: Request) {
  const result = await requireUser(request);
  if ("response" in result) return result.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return jsonError("not_configured", "Accounts are not set up yet.");
  const { error } = await admin.auth.admin.deleteUser(result.auth.userId);
  if (error) {
    console.error("Deleting an account failed", error);
    return jsonError("internal", "We couldn't delete your account. Please try again.");
  }
  return jsonOk(deleteAccountResponseSchema, { deleted: true });
}
