"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "./AuthCard";
import { Field, Notice, SubmitButton } from "./fields";
import { absoluteUrl, authClient, frError } from "@/lib/auth";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authClient) return;
    setError("");
    setLoading(true);
    try {
      const res = await authClient.requestPasswordReset({ email: email.trim(), redirectTo: absoluteUrl("/reinitialiser-mot-de-passe/") });
      if (res?.error) throw res.error;
      setSent(true);
    } catch (err) {
      setError(frError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Mot de passe oublié"
      subtitle="Saisis ton adresse e-mail : tu recevras un lien pour choisir un nouveau mot de passe."
      footer={
        <Link href="/connexion/" className="font-sans text-label-lg text-primary underline-offset-2 hover:underline">
          ← Retour à la connexion
        </Link>
      }
    >
      {sent ? (
        <Notice tone="success">Si un compte existe pour {email.trim()}, un e-mail avec le lien de réinitialisation vient d&apos;être envoyé. Pense à vérifier tes courriers indésirables.</Notice>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-gutter-md">
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="Adresse e-mail">
            {(id) => <input id={id} type="email" required autoComplete="email" placeholder="prenom@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <SubmitButton loading={loading}>Envoyer le lien</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
