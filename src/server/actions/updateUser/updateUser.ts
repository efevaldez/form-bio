"use server";

import { sql } from "@vercel/postgres";
import { revalidatePath } from "next/cache";

export async function updateUser(file: string, formData: FormData) {
  const name = formData.get("name") as string;
  const supervisor = formData.get("supervisor") as string;
  const site = formData.get("site") as string;
  const email = (formData.get("email") as string)?.trim() || null;

  console.log("[UPDATE USER]", { file, name, supervisor, site, email });

  if (!name || !supervisor || !site) {
    throw new Error("Todos los campos son obligatorios.");
  }

  try {
    const result = await sql`
      UPDATE "Users"
      SET name = ${name}, supervisor = ${supervisor}, site = ${site}, email = ${email}
      WHERE file = ${file}
    `;
    console.log("[UPDATE USER SUCCESS]", result);
    revalidatePath("/admin/users");
    revalidatePath("/admin/users/" + file + "/edit");
  } catch (error) {
    console.error("Error al actualizar el usuario:", error);
    throw new Error("Error al actualizar el usuario");
  }
}