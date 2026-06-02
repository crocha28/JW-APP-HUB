export type UserRole = "admin" | "elder" | "publicador";

/**
 * Deduz o papel do utilizador a partir do email (modo demonstração).
 * - admin@… ou contém "admin"  → administrador
 * - elder@…/anciao@… ou contém "elder"/"anciao" → ancião
 * - restantes → publicador
 */
export function roleFromEmail(email: string): UserRole {
  const e = email.toLowerCase();
  if (e.startsWith("admin@") || e.includes("admin")) return "admin";
  if (
    e.startsWith("elder@") ||
    e.startsWith("anciao@") ||
    e.includes("elder") ||
    e.includes("anciao")
  )
    return "elder";
  return "publicador";
}
