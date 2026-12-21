import Logout from "@/components/Logout";
import AppHeader from "@/components/AppHeader";
import { sql } from "@vercel/postgres";
import { redirect } from "next/navigation";
import { getEmployeeFile } from "@/server/session";
import Report from "./Form";
import { getServerSession } from "next-auth";
import { loginAuth } from "@/pages/api/auth/[...nextauth]";
import { Box, Container, Paper, Typography } from "@mui/material";


export default async function Dashboard() {
  const session = await getServerSession(loginAuth);

  const hash = await getEmployeeFile();

  let userName = "";

  if (session) {
    return redirect('/admin/users');
  }
  else if (hash) {
    const result = await sql`SELECT name FROM "Users" WHERE file = ${hash} LIMIT 1`;

    if (result.rows.length > 0) {
      userName = result.rows[0].name;
    } else {
      return redirect("/login");
    }
  } else {
    return redirect("/login");
  }

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "background.default" }}>
      <AppHeader subtitle="Reporte de ausencias" actions={<Logout />} />

      <Container component="main" maxWidth="sm" sx={{ py: { xs: 3, sm: 6 }, px: { xs: 2, sm: 3 } }}>
        <Paper
          elevation={0}
          sx={{
            mx: 0,
            p: { xs: 2.5, sm: 4 },
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
          }}
        >
          <Typography component="h1" variant="h4" sx={{ mb: 0.5 }}>
            ¡Hola, {userName}!
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Elegí el motivo, la fecha de tu ausencia y tocá Enviar:
          </Typography>

          <Report />
        </Paper>
      </Container>
    </Box>
  );
}
