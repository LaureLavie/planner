"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "./AuthCard";
import { Field, Notice, PasswordInput, SubmitButton } from "./fields";
import { useAuth } from "../AuthProvider";
import { ALLOW_SIGNUP, authClient, frError } from "@/lib/auth";

export function SignupForm() {
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const footer = (
    <>
      Déjà un compte ?{" "}
      <Link href="/connexion/" className="font-sans text-label-lg text-primary underline-offset-2 hover:underline">
        Me connecter
      </Link>
    </>
  );

  if (!ALLOW_SIGNUP) {
    return (
      <AuthCard title="Inscription fermée" subtitle="La création de compte est désactivée sur ce planner." footer={footer}>
        <Notice tone="error">Les inscriptions ne sont pas ouvertes.</Notice>
      </AuthCard>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authClient) return;
    setError("");
    if (password !== confirm) {
      setError("Les deux mots de passe ne sont pas identiques.");
      return;
    }
    setLoading(true);
    try {
      const res = await authClient.signUp.email({ name: name.trim() || email.split("@")[0], email: email.trim(), password });
      if (res?.error) throw res.error;
      // Selon le réglage Neon (« e-mail à confirmer »), la session s'ouvre tout de suite ou après confirmation.
      if (!(await refresh())) setInfo("Compte créé ! Ouvre le lien de confirmation envoyé par e-mail, puis reviens te connecter.");
    } catch (err) {
      setError(frError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Créer mon compte" subtitle="Un espace personnel pour ton planner 2027." footer={footer}>
      {info ? (
        <Notice tone="success">{info}</Notice>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-gutter-md">
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="Prénom">{(id) => <input id={id} type="text" required autoComplete="given-name" placeholder="Ton prénom" value={name} onChange={(e) => setName(e.target.value)} />}</Field>
          <Field label="Adresse e-mail">
            {(id) => <input id={id} type="email" required autoComplete="email" placeholder="prenom@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Field label="Mot de passe" hint="8 caractères minimum.">
            {(id) => <PasswordInput id={id} value={password} onChange={setPassword} autoComplete="new-password" />}
          </Field>
          <Field label="Confirmer le mot de passe">{(id) => <PasswordInput id={id} value={confirm} onChange={setConfirm} autoComplete="new-password" />}</Field>
          <SubmitButton loading={loading}>Créer mon compte</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
