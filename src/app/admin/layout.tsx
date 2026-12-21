import { Box } from "@mui/material";
import AppHeader from "@/components/AppHeader";
import Logout from "@/components/Logout";
import AdminNav from "@/components/AdminNav";

// El control de acceso está en cada página/acción (requireAdmin); este layout solo arma la barra superior.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "background.default" }}>
      <AppHeader subtitle="Panel de administración" actions={<Logout />} />
      <AdminNav />
      <Box component="main">{children}</Box>
    </Box>
  );
}
