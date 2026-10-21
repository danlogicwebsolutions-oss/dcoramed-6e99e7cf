export function matchingClinicalServices<T extends { name: string }>(services: T[], query: string): T[] {
  const term = query.trim().toLowerCase();
  if (term.length < 3) return [];
  return services.filter((service) => service.name.toLowerCase().includes(term));
}