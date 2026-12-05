export type Query = Record<string, string | string[] | undefined>;

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
}
