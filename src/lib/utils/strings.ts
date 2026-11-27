export function capitalizeFirst(text: string): string {
  if (text.length === 0) return text;

  const [first, ...rest] = Array.from(text);
  return first.toUpperCase() + rest.join("");
}
