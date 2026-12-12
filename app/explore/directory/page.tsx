import Directory from "./directory";

export const metadata = { title: "US degree directory" };

export default async function DirectoryPage({
  searchParams,
}: PageProps<"/explore/directory">) {
  const { q } = await searchParams;
  return (
    <Directory initialQuery={typeof q === "string" ? q.slice(0, 150) : ""} />
  );
}
