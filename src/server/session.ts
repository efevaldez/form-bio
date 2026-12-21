import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { createHmac, timingSafeEqual } from "node:crypto";
import { loginAuth, adminList } from "@/pages/api/auth/[...nextauth]";

// Sesión de colaboradores (login con DNI + legajo).
// La cookie guarda "legajo.vencimiento.firma"; la firma impide que alguien
// cambie el legajo a mano para reportar ausencias a nombre de otra persona.
const EMPLOYEE_COOKIE = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 días

function sign(payload: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET no está configurado");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function startEmployeeSession(file: string) {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const payload = `${file}.${expires}`;
  (await cookies()).set(EMPLOYEE_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Devuelve el legajo del colaborador logueado, o null si la cookie falta, venció o fue alterada. */
export async function getEmployeeFile(): Promise<string | null> {
  const value = (await cookies()).get(EMPLOYEE_COOKIE)?.value;
  if (!value) return null;

  const [file, expires, signature] = value.split(".");
  if (!file || !expires || !signature) return null;

  const expected = Buffer.from(sign(`${file}.${expires}`));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }
  if (Number(expires) < Date.now() / 1000) return null;

  return file;
}

export async function endEmployeeSession() {
  const store = await cookies();
  store.delete(EMPLOYEE_COOKIE);
  store.delete("hash"); // cookie del sistema anterior
}

/**
 * Exige una sesión de administrador (login con Outlook).
 * Usar al principio de cada página y acción de /admin.
 */
export async function requireAdmin() {
  const session = await getServerSession(loginAuth);
  const email = session?.user?.email;
  if (!email || !adminList.includes(email)) {
    redirect("/login");
  }
  return session;
}
