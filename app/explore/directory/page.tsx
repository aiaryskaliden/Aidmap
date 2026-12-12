import { redirect } from "next/navigation";

export default async function LegacyDirectory({ searchParams }: PageProps<"/explore/directory">) {
  const { q } = await searchParams;
  redirect(typeof q === "string" ? "/explore?q=" + encodeURIComponent(q) : "/explore");
}
