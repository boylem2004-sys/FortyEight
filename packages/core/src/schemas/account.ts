import { z } from "zod";

export const ACCOUNT_NAME_MAX = 80;
export const PASSWORD_MIN = 8;
/** Supabase hashes with bcrypt, which reads at most 72 bytes. */
export const PASSWORD_MAX_BYTES = 72;

const emailField = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));

/** Never trimmed: spaces are part of a password. */
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`)
  .refine((v) => utf8Length(v) <= PASSWORD_MAX_BYTES, "That password is too long");

/** Bytes in UTF-8. Written out because this package has no TextEncoder types. */
function utf8Length(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(ACCOUNT_NAME_MAX, "That name is too long"),
  email: emailField,
  password: newPasswordSchema,
});
export type SignUp = z.infer<typeof signUpSchema>;

/** Signing in only checks that something was typed. The server knows the rest. */
export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password"),
});
export type SignIn = z.infer<typeof signInSchema>;

/** Plain words for the error codes Supabase Auth sends back. */
export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case "invalid_credentials":
      return "That email and password don't match. Try again.";
    case "user_already_exists":
    case "email_exists":
      return "That email already has an account. Sign in instead.";
    case "weak_password":
      return "That password is too easy to guess. Try a longer one.";
    case "email_not_confirmed":
      return "Confirm your email first. Look for a message from us.";
    case "email_address_invalid":
      return "Enter a valid email";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many tries. Wait a few minutes and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/* ------------------------------------------------------------------ */
/* Whose data is on this device                                       */
/* ------------------------------------------------------------------ */

/**
 * What to do with the answers and plans on this device, so one account's data
 * never ends up in another.
 *
 * - `none`: signed out, and nothing here belongs to an account.
 * - `clear`: signed out, but an account's data is still here. Remove it.
 * - `adopt`: signed in, and what is here was made while signed out. Keep it.
 *   Saved answers in the account win over the ones here.
 * - `switch`: someone else's data is here. Remove it, then load this account's.
 * - `push`: this account has changes here that are not saved yet.
 * - `pull`: load this account's saved answers, in case another device changed them.
 */
export type AccountSyncStep = "none" | "clear" | "adopt" | "switch" | "push" | "pull";

export function accountSyncStep(device: {
  /** Signed-in account, or null. */
  userId: string | null;
  /** Account the data on this device belongs to. null = made while signed out. */
  ownerId: string | null;
  /** Answers changed here since they were last saved. */
  unsavedAnswers: boolean;
}): AccountSyncStep {
  const { userId, ownerId, unsavedAnswers } = device;
  if (userId === null) return ownerId === null ? "none" : "clear";
  if (ownerId === null) return "adopt";
  if (ownerId !== userId) return "switch";
  return unsavedAnswers ? "push" : "pull";
}

/** Response of DELETE /api/v1/account. */
export const deleteAccountResponseSchema = z.object({ deleted: z.literal(true) });
export type DeleteAccountResponse = z.infer<typeof deleteAccountResponseSchema>;
