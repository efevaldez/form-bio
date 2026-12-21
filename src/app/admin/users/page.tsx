import { sql } from "@vercel/postgres";
import { requireAdmin } from "@/server/session";
import { hasSupervisor2 } from "@/server/schema";
import { Box, Button, Container, Typography } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import Searchbar, { type User } from "@/components/Searchbar";
import Link from "next/link";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  await requireAdmin();

  const { search = '' } = await searchParams;

  const pattern = search ? `%${search}%` : null;

  const result = (await hasSupervisor2())
    ? await sql`
        select
          usr.file, usr.name, usr.email, usr.supervisor, usr.site,
          sup.name as supervisorName,
          sup.email as supervisorEmail,
          sup2.name as supervisor2Name
        from "Users" usr
        left join "Users" sup on usr.supervisor = sup.file
        left join "Users" sup2 on usr.supervisor2 = sup2.file
        where ${pattern}::text is null
           or usr.name ilike ${pattern}
           or usr.file::text ilike ${pattern}
           or sup.name ilike ${pattern}
           or sup2.name ilike ${pattern}
        order by usr.name asc
      `
    : await sql`
        select
          usr.file, usr.name, usr.email, usr.supervisor, usr.site,
          sup.name as supervisorName,
          sup.email as supervisorEmail
        from "Users" usr
        left join "Users" sup on usr.supervisor = sup.file
        where ${pattern}::text is null
           or usr.name ilike ${pattern}
           or usr.file::text ilike ${pattern}
           or sup.name ilike ${pattern}
        order by usr.name asc
      `;
  const users = result.rows as User[];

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
            Nómina activa
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {users.length} {users.length === 1 ? "colaborador/a" : "colaboradores"}
            {search ? ` encontrados para “${search}”` : ""}
          </Typography>
        </Box>
        <Link href="/admin/users/newUser" style={{ textDecoration: "none" }}>
          <Button variant="contained" startIcon={<PersonAddIcon />} fullWidth sx={{ fontWeight: 600 }}>
            Crear usuario
          </Button>
        </Link>
      </Box>

      <Searchbar users={users} initialSearch={search} />
    </Container>
  );
}
