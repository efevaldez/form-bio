import { sql } from "@vercel/postgres";
import { excuse, SITES } from "@/utils/const";

export const ABSENCES_LIMIT = 2000;

export type AbsenceFilters = {
  from: string; // YYYY-MM-DD o ""
  to: string;
  site: string; // "1" | "2" | "3" | ""
  reason: string;
  q: string;
};

export type AbsenceRow = {
  id: number;
  absenceDate: string; // DD/MM/YYYY
  createdAt: string; // DD/MM/YYYY HH:MM (hora Argentina)
  userFile: number;
  userName: string;
  reason: string;
  site: number | null;
  supervisorName: string | null;
};

const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Normaliza los parámetros de la URL; por defecto muestra los últimos 30 días. */
export function parseAbsenceFilters(params: Record<string, string | string[] | undefined>): AbsenceFilters {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value ?? "").trim();
  };

  const defaultFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const hasAnyFilter = ["from", "to", "site", "reason", "q"].some((k) => params[k] !== undefined);

  const from = get("from");
  const to = get("to");
  const site = get("site");
  const reason = get("reason");

  return {
    from: isIsoDate(from) ? from : hasAnyFilter ? "" : defaultFrom,
    to: isIsoDate(to) ? to : "",
    site: SITES.some((s) => s.value === site) ? site : "",
    reason: Object.values(excuse).includes(reason) ? reason : "",
    q: get("q").slice(0, 100),
  };
}

export async function getAbsences(f: AbsenceFilters) {
  const from = f.from || null;
  const to = f.to || null;
  const site = f.site || null;
  const reason = f.reason || null;
  const q = f.q ? `%${f.q}%` : null;

  const { rows } = await sql`
    SELECT
      a.id,
      to_char(a."absenceDate", 'DD/MM/YYYY') AS "absenceDate",
      to_char((a."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'America/Argentina/Buenos_Aires', 'DD/MM/YYYY HH24:MI') AS "createdAt",
      a."userFile",
      a."userName",
      a.reason,
      u.site,
      s.name AS "supervisorName",
      count(*) OVER () AS total
    FROM "Absences" a
    LEFT JOIN "Users" u ON u.file = a."userFile"
    LEFT JOIN "Users" s ON s.file = u.supervisor
    WHERE (${from}::date IS NULL OR a."absenceDate" >= ${from}::date)
      AND (${to}::date IS NULL OR a."absenceDate" <= ${to}::date)
      AND (${site}::int IS NULL OR u.site = ${site}::int)
      AND (${reason}::text IS NULL OR a.reason = ${reason}::text)
      AND (${q}::text IS NULL OR a."userName" ILIKE ${q}::text OR a."userFile"::text ILIKE ${q}::text)
    ORDER BY a."absenceDate" DESC, a."createdAt" DESC
    LIMIT ${ABSENCES_LIMIT}
  `;

  const total = rows.length ? Number(rows[0].total) : 0;
  return { rows: rows as AbsenceRow[], total };
}
