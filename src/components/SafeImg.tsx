"use client";
import { useState } from "react";
import { asset } from "@/lib/planner";

/** <img> qui disparaît proprement si le fichier n'existe pas encore dans /public/images. */
export function SafeImg({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={asset(src)} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
