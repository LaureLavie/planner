"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthCard } from "./AuthCard";
import { Field, Notice, PasswordInput, SubmitButton } from "./fields";
import { authClient, frError } from "@/lib/auth";

export function ResetForm() {
  const [token, setToken] = useState<string | null>(null);
  const [linkError, setLinkError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Le lien reçu par e-mail revient ici avec ?token=… (ou ?error=INVALID_TOKEN s'il est périmé)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("token");
    const err = q.get("error");
    if (t) setToken(t);
    else setLinkError(frError({ code: err ?? "INVALID_TOKEN" }));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authClient || !token) return;
    setError("");
    if (password !== confirm) {
      setError("Les deux mots de passe ne sont pas identiques.");
      return;
    }
    setLoading(true);
    try {
      const res = await authClient.resetPassword({ newPassword: password, token });
      if (res?.error) throw res.error;
      setDone(true);
    } catch (err) {
      setError(frError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Nouveau mot de passe"
      subtitle="Choisis un mot de passe d'au moins 8 caractères."
      footer={
        <Link href="/connexion/" className="font-sans text-label-lg text-primary underline-offset-2 hover:underline">
          ← Retour à la connexion
        </Link>
      }
    >
      {done ? (
        <div className="flex flex-col gap-gutter-md">
          <Notice tone="success">Ton mot de passe a été modifié. Tu peux maintenant te connecter.</Notice>
          <Link href="/connexion/" className="inline-flex justify-center rounded-cell bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary hover:bg-primary-container">
            Me connecter
          </Link>
        </div>
      ) : linkError ? (
        <div className="flex flex-col gap-gutter-md">
          <Notice tone="error">{linkError}</Notice>
          <Link href="/mot-de-passe-oublie/" className="inline-flex justify-center rounded-cell border border-outline-variant px-gutter-md py-gutter-sm font-sans text-label-lg text-on-surface hover:bg-surface-container">
            Demander un nouveau lien
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-gutter-md">
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="Nouveau mot de passe">{(id) => <PasswordInput id={id} value={password} onChange={setPassword} autoComplete="new-password" />}</Field>
          <Field label="Confirmer le mot de passe">{(id) => <PasswordInput id={id} value={confirm} onChange={setConfirm} autoComplete="new-password" />}</Field>
          <SubmitButton loading={loading}>Enregistrer le mot de passe</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
