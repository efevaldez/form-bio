import Link from "next/link";
import { Box, Button, Container, Paper, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

/** Marco común de los formularios de administración (crear / editar usuario). */
export default function AdminFormLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 3, sm: 4 }, px: { xs: 2, sm: 3 } }}>
      <Link href="/admin/users" style={{ textDecoration: "none" }}>
        <Button startIcon={<ArrowBackIcon />} color="secondary" size="small" sx={{ mb: 2, ml: -1 }}>
          Volver a la nómina
        </Button>
      </Link>
      <Box sx={{ mb: 2.5 }}>
        <Typography component="h1" variant="h4">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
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
        {children}
      </Paper>
    </Container>
  );
}
