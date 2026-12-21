import { NextRequest } from "next/server";
import { requireAdmin } from "@/server/session";
import { getAbsences, parseAbsenceFilters } from "@/server/queries/absences";
import { siteName } from "@/utils/const";

// CSV con ";" y BOM UTF-8: Excel en español lo abre directo, con acentos correctos.
const cell = (value: unknown) => {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // evita que Excel lo interprete como fórmula
  return `"${text.replace(/"/g, '""')}"`;
};

export async function GET(request: NextRequest) {
  await requireAdmin();

  const filters = parseAbsenceFilters(Object.fromEntries(request.nextUrl.searchParams));
  const { rows } = await getAbsences(filters);

  const header = ["Fecha de ausencia", "Colaborador/a", "Legajo", "Site", "Supervisor/a", "Motivo", "Enviado el"];
  const lines = rows.map((r) =>
    [r.absenceDate, r.userName, r.userFile, r.site ? siteName(r.site) : "", r.supervisorName ?? "", r.reason, r.createdAt]
      .map(cell)
      .join(";")
  );
  const csv = "﻿" + [header.map(cell).join(";"), ...lines].join("\r\n");

  const today = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ausencias-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
