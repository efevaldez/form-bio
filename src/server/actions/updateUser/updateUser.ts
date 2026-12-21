"use server";

import { sql } from "@vercel/postgres";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/session";
import { hasSupervisor2 } from "@/server/schema";

export async function updateUser(file: string, formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const supervisor = formData.get("supervisor") as string;
  const supervisor2 = (formData.get("supervisor2") as string | null)?.trim() || null;
  const site = formData.get("site") as string;
  const email = (formData.get("email") as string)?.trim() || null;

  if (!name || !supervisor || !site) {
    throw new Error("Todos los campos son obligatorios.");
  }

  if (supervisor2 && (supervisor2 === String(supervisor) || supervisor2 === String(file))) {
    throw new Error("El segundo supervisor/a debe ser distinto del principal y del propio usuario.");
  }

  try {
    if (await hasSupervisor2()) {
      await sql`
        UPDATE "Users"
        SET name = ${name}, supervisor = ${supervisor}, supervisor2 = ${supervisor2}, site = ${site}, email = ${email}
        WHERE file = ${file}
      `;
    } else {
      await sql`
        UPDATE "Users"
        SET name = ${name}, supervisor = ${supervisor}, site = ${site}, email = ${email}
        WHERE file = ${file}
      `;
    }
    revalidatePath("/admin/users");
    revalidatePath("/admin/users/" + file + "/edit");
  } catch (error) {
    console.error("Error al actualizar el usuario:", error);
    throw new Error("Error al actualizar el usuario");
  }
}
