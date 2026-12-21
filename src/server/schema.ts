import { sql } from "@vercel/postgres";

// El segundo supervisor/a es opcional: la app funciona igual mientras la columna "supervisor2"
// no exista en la base, y la función se activa sola cuando se agrega
// (scripts/sql/2026-12-02-segundo-supervisor.sql).
let supervisor2Available = false;

export async function hasSupervisor2(): Promise<boolean> {
  if (supervisor2Available) return true;
  const { rows } = await sql`
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Users' AND column_name = 'supervisor2'
  `;
  supervisor2Available = rows.length > 0;
  return supervisor2Available;
}
