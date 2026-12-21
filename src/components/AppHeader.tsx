import Image from "next/image";
import { Box, Container, Typography } from "@mui/material";

type AppHeaderProps = {
  subtitle?: string;
  actions?: React.ReactNode;
};

/** Barra superior común: logo, nombre de la sección y acciones (ej. cerrar sesión). */
export default function AppHeader({ subtitle, actions }: AppHeaderProps) {
  return (
    <Box
      component="header"
      sx={{
        bgcolor: "background.paper",
        borderBottom: "4px solid",
        borderColor: "primary.main",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <Container
        maxWidth="lg"
        sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1.5, px: { xs: 2, sm: 3 } }}
      >
        <Image
          src="/bio_sidus_logo__1_-removebg-preview.png"
          alt="Biosidus"
          width={40}
          height={40}
          priority
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontWeight: 700,
              lineHeight: 1.2,
              color: "secondary.main",
              letterSpacing: 1,
            }}
          >
            BIOSIDUS
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 1 }}>{actions}</Box>
      </Container>
    </Box>
  );
}
