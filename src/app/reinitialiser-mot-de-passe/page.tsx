import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function Page() {
  return <ResetForm />;
}
