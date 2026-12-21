import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return {
    name: "Planner 2027",
    short_name: "Planner",
    start_url: `${base}/`,
    display: "standalone",
    icons: [{ src: `${base}/icon.png`, sizes: "512x512", type: "image/png" }],
  };
}