'use client';

import { Button } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { signOut } from "next-auth/react";
import { logoutAction } from "@/server/actions/logout/logout";

export default function Logout() {
    const handleLogout = async () => {
        await logoutAction();
        await signOut({ callbackUrl: '/login' });
    }
    return (
        <Button
            onClick={handleLogout}
            variant="outlined"
            color="secondary"
            size="small"
            startIcon={<LogoutIcon />}
            sx={{ whiteSpace: "nowrap" }}
        >
            Cerrar sesión
        </Button>
    );
}
