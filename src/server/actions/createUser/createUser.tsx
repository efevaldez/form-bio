"use server";

import { sql } from "@vercel/postgres";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/session";
import { hasSupervisor2 } from "@/server/schema";


export async function createUser(formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const file = formData.get("file") as string;
  const dni = formData.get("dni") as string;
  const supervisor = formData.get("supervisor") as string;
  const supervisor2 = (formData.get("supervisor2") as string | null)?.trim() || null;
  const email = formData.get("email") as string;
  const siteRaw = formData.get("site") as string;

  const site = parseInt(siteRaw, 10);

  if (isNaN(site)) {
    throw new Error("El site debe ser un número válido.");
  }

  if (!name || !file || !dni || !supervisor || !site) {
    throw new Error("Todos los campos son obligatorios.");
  }

  if (supervisor2 && (supervisor2 === supervisor || supervisor2 === file)) {
    throw new Error("El segundo supervisor/a debe ser distinto del principal y del propio usuario.");
  }

  try {
    if (await hasSupervisor2()) {
      await sql`
        INSERT INTO "Users" (name, file, dni, supervisor, supervisor2, site, email)
        VALUES (${name}, ${file}, ${dni}, ${supervisor}, ${supervisor2}, ${site}, ${email || null})
      `;
    } else {
      await sql`
        INSERT INTO "Users" (name, file, dni, supervisor, site, email)
        VALUES (${name}, ${file}, ${dni}, ${supervisor}, ${site}, ${email || null})
      `;
    }
  } catch (error) {
    console.error("Error al crear el usuario:", error);
    throw new Error("Error al crear el usuario");
  }

  revalidatePath("/admin/users");
}
