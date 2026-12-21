"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "./AuthCard";
import { Field, Notice, PasswordInput, SubmitButton } from "./fields";
import { useAuth } from "../AuthProvider";
import { ALLOW_SIGNUP, authClient, frError } from "@/lib/auth";

export function LoginForm() {
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authClient) return;
    setError("");
    setLoading(true);
    try {
      const res = await authClient.signIn.email({ email: email.trim(), password });
      if (res?.error) throw res.error;
      if (!(await refresh())) setError("Connexion impossible : la session n'a pas pu être ouverte. Réessaie.");
    } catch (err) {
      setError(frError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Connexion"
      subtitle="Retrouve ton carnet 2027."
      footer={
        ALLOW_SIGNUP ? (
          <>
            Pas encore de compte ?{" "}
            <Link href="/inscription/" className="font-sans text-label-lg text-primary underline-offset-2 hover:underline">
              Créer mon compte
            </Link>
          </>
        ) : undefined
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate={false}>
        {error && <Notice tone="error">{error}</Notice>}
        <Field label="Adresse e-mail">
          {(id) => <input id={id} type="email" required autoComplete="email" placeholder="prenom@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Mot de passe">{(id) => <PasswordInput id={id} value={password} onChange={setPassword} autoComplete="current-password" />}</Field>
        <div className="-mt-gutter-xs text-right">
          <Link href="/mot-de-passe-oublie/" className="font-sans text-label-sm text-primary underline-offset-2 hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
        <SubmitButton loading={loading}>Me connecter</SubmitButton>
      </form>
    </AuthCard>
  );
}
