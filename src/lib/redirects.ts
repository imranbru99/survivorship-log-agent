import { redirect } from "next/navigation";

export function go(path: string, key: "error" | "notice", message: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}${key}=${encodeURIComponent(message)}`);
}
