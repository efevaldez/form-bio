import { sql } from "@vercel/postgres";
import EditUserForm from "./editUserForm";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/server/session";
import { hasSupervisor2 } from "@/server/schema";


interface User {
  id: string;
  name: string;
  file: string;
  dni: string;
  supervisor: string;
  site: string;
  email?: string;
}
export default async function EditUserPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const { id } = await params;
  const { rows } = await sql`SELECT * FROM "Users" WHERE file = ${id}`;
  const user = rows[0] as User;

  const { rows: supervisors } = await sql`SELECT file, name FROM "Users" ORDER BY name ASC`;
  const supervisorOptions = supervisors.map((s) => ({
    value: s.file,
    label: s.name,
  }));

  if (!user) notFound();

  return (
    <EditUserForm user={user} supervisorOptions={supervisorOptions} showSupervisor2={await hasSupervisor2()} />
  );
}