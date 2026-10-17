export function pageMeta(title: string, description: string) {
  return { meta: [
    { title: `${title} — D-Coramed` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — D-Coramed` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] };
}