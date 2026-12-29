export function normalizeSearchQuery(value: string | undefined | null) {
  return value?.trim().replace(/\s+/g, " ") ?? "";
}

export function textMatchesQuery(text: string, query: string) {
  const normalized = normalizeSearchQuery(query).toLowerCase();
  if (!normalized) return true;
  return text.toLowerCase().includes(normalized);
}

export function productMatchesQuery(
  product: {
    name: string;
    shortDescription: string;
    fullDescription?: string;
    category: { name: string; slug: string };
    maker: { name: string };
  },
  query: string,
) {
  return textMatchesQuery(
    [
      product.name,
      product.shortDescription,
      product.fullDescription ?? "",
      product.category.name,
      product.category.slug,
      product.maker.name,
    ].join(" "),
    query,
  );
}

export function articleMatchesQuery(
  article: { title: string; excerpt: string },
  query: string,
) {
  return textMatchesQuery(`${article.title} ${article.excerpt}`, query);
}
