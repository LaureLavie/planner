import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function Page() {
  return <ForgotForm />;
}
