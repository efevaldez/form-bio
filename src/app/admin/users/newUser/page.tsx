import { sql } from "@vercel/postgres";
import UserForm from "./userForm";
import { requireAdmin } from "@/server/session";
import { hasSupervisor2 } from "@/server/schema";

export default async function NewUserPage() {
  await requireAdmin();

  const { rows } = await sql`
    SELECT file, name FROM "Users" ORDER BY name ASC
  `;

  const supervisorOptions = rows.map((s) => ({
    value: s.file,
    label: s.name,
  }));

  return <UserForm supervisorOptions={supervisorOptions} showSupervisor2={await hasSupervisor2()} />;
}
