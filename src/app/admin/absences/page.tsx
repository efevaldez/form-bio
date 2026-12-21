import Link from "next/link";
import {
  Box, Button, Chip, Container, MenuItem, Paper, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FilterListIcon from "@mui/icons-material/FilterList";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import { requireAdmin } from "@/server/session";
import { ABSENCES_LIMIT, getAbsences, parseAbsenceFilters } from "@/server/queries/absences";
import { excuse, SITES, siteName } from "@/utils/const";

export default async function AbsencesReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const filters = parseAbsenceFilters(await searchParams);
  const { rows, total } = await getAbsences(filters);

  // Se pasan todos los filtros (aun vacíos) para que el Excel coincida exactamente con lo que se ve.
  const exportParams = new URLSearchParams(filters).toString();

  // Resumen por motivo (sobre las filas mostradas).
  const byReason = Object.values(excuse)
    .map((reason) => ({ reason, count: rows.filter((r) => r.reason === reason).length }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 4 }, px: { xs: 2, sm: 3 } }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "flex-end" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography component="h1" variant="h4">
            Reporte de ausencias
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {total} {total === 1 ? "ausencia reportada" : "ausencias reportadas"}
            {filters.from || filters.to ? " en el período seleccionado" : ""}
          </Typography>
        </Box>
        <a href={`/admin/absences/export?${exportParams}`} style={{ textDecoration: "none" }}>
          <Button variant="contained" startIcon={<FileDownloadIcon />} fullWidth sx={{ fontWeight: 600 }} disabled={total === 0}>
            Exportar a Excel
          </Button>
        </a>
      </Box>

      {/* Filtros: formulario GET, los valores quedan en la URL */}
      <Paper
        component="form"
        method="get"
        action="/admin/absences"
        elevation={0}
        sx={{ mx: 0, p: 2, mb: 2.5, border: "1px solid", borderColor: "divider", borderRadius: 3 }}
      >
        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(5, 1fr)" },
          }}
        >
          <TextField
            type="date"
            name="from"
            label="Desde"
            size="small"
            defaultValue={filters.from}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            type="date"
            name="to"
            label="Hasta"
            size="small"
            defaultValue={filters.to}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField select name="site" label="Site" size="small" defaultValue={filters.site}>
            <MenuItem value="">Todos</MenuItem>
            {SITES.map((s) => (
              <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
            ))}
          </TextField>
          <TextField select name="reason" label="Motivo" size="small" defaultValue={filters.reason}>
            <MenuItem value="">Todos</MenuItem>
            {Object.values(excuse).map((r) => (
              <MenuItem key={r} value={r}>{r}</MenuItem>
            ))}
          </TextField>
          <TextField name="q" label="Nombre o legajo" size="small" defaultValue={filters.q} />
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 1.5, justifyContent: "flex-end" }}>
          <Link href="/admin/absences?from=" style={{ textDecoration: "none" }}>
            <Button color="secondary">Ver todo</Button>
          </Link>
          <Button type="submit" variant="outlined" color="secondary" startIcon={<FilterListIcon />}>
            Filtrar
          </Button>
        </Stack>
      </Paper>

      {byReason.length > 0 && (
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mb: 2.5 }}>
          {byReason.map(({ reason, count }) => (
            <Chip key={reason} label={`${reason}: ${count}`} variant="outlined" />
          ))}
        </Stack>
      )}

      {rows.length === 0 ? (
        <Paper elevation={0} sx={{ mx: 0, py: 6, textAlign: "center", color: "text.secondary", border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
          <EventBusyIcon sx={{ fontSize: 40, mb: 1, opacity: 0.6 }} />
          <Typography>No hay ausencias para los filtros seleccionados.</Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ mx: 0, border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ "& th": { fontWeight: 600, color: "text.secondary", bgcolor: "grey.50", py: 1.5, whiteSpace: "nowrap" } }}>
                <TableCell>Fecha de ausencia</TableCell>
                <TableCell>Colaborador/a</TableCell>
                <TableCell>Legajo</TableCell>
                <TableCell>Site</TableCell>
                <TableCell>Supervisor/a</TableCell>
                <TableCell>Motivo</TableCell>
                <TableCell>Enviado el</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} hover sx={{ "&:last-child td": { borderBottom: 0 } }}>
                  <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 600 }}>{r.absenceDate}</TableCell>
                  <TableCell>{r.userName}</TableCell>
                  <TableCell>{r.userFile}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{r.site ? siteName(r.site) : "—"}</TableCell>
                  <TableCell>{r.supervisorName || "—"}</TableCell>
                  <TableCell>{r.reason}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap", color: "text.secondary" }}>{r.createdAt}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {total > ABSENCES_LIMIT && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          Se muestran las {ABSENCES_LIMIT} más recientes de {total}. Acotá las fechas para ver el resto.
        </Typography>
      )}
    </Container>
  );
}
