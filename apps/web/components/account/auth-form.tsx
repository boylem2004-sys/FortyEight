"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  authErrorMessage,
  PASSWORD_MIN,
  signInSchema,
  signUpSchema,
  type SignIn,
  type SignUp,
} from "@fortyeight/core";
import { useState, type ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/onboarding/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export type AuthMode = "sign-in" | "sign-up";

const NOT_SET_UP = "Accounts aren't switched on yet. Your answers are still saved on this device.";

interface Props {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  /** Called once the person is signed in. */
  onDone?: () => void;
}

/** Email and password form, for a new account or an existing one. */
export function AuthForm({ mode, onModeChange, onDone }: Props) {
  const other = mode === "sign-in" ? "sign-up" : "sign-in";
  return (
    <div className="flex flex-col gap-4">
      {mode === "sign-in" ? <SignInForm onDone={onDone} /> : <SignUpForm onDone={onDone} />}
      <p className="text-center text-sm text-muted-foreground">
        {mode === "sign-in" ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => onModeChange(other)}
          className="rounded-full font-semibold text-link underline-offset-4 hover:underline"
        >
          {mode === "sign-in" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}

function SignInForm({ onDone }: { onDone?: () => void }) {
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, formState } = useForm<SignIn>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setFormError(NOT_SET_UP);
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) return setFormError(authErrorMessage(error.code));
    onDone?.();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Field
        id="sign-in-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Field
        id="sign-in-password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <FieldError id="sign-in-error" message={formError} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}

function SignUpForm({ onDone }: { onDone?: () => void }) {
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, formState } = useForm<SignUp>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setFormError(undefined);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setFormError(NOT_SET_UP);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // The database copies the name into the profile.
        data: { name },
        // Only used when Supabase is set to confirm emails (planned for Phase 4).
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) return setFormError(authErrorMessage(error.code));
    // No session means Supabase wants the email confirmed first.
    if (!data.session) return setFormError(authErrorMessage("email_not_confirmed"));
    onDone?.();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Field
        id="sign-up-name"
        label="Name"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <Field
        id="sign-up-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Field
        id="sign-up-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN} characters. We can't reset it for you yet, so save it somewhere.`}
        error={errors.password?.message}
        {...register("password")}
      />
      <FieldError id="sign-up-error" message={formError} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Creating your account..." : "Create account"}
      </Button>
    </form>
  );
}

type FieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

function Field({ id, label, hint, error, ...props }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
