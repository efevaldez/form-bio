"use client";
import { loginAction } from "../../server/actions/loginAction/loginAction";
import { useRouter } from "next/navigation";
import React, { useActionState } from "react";
import Image from "next/image";
import { Alert, Box, Divider, Snackbar, TextField, Typography } from "@mui/material";
import MicrosoftIcon from "@mui/icons-material/Microsoft";
import Button from "@mui/material/Button";
import { signIn } from "next-auth/react";

export type LoginState = {
  ok: boolean;
  message: string;
  name: string | null;
};
const initialState: LoginState = {
  ok: false,
  message: "",
  name: null,
};

const formatDni = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
};

const formatFile = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits;
};

const Login = () => {
  const router = useRouter();
  const [state, formAction] = useActionState(loginAction, initialState);
  const [dni, setDni] = React.useState("");
  const [file, setFile] = React.useState("");

  // La cookie de sesión la crea el servidor en loginAction.
  React.useEffect(() => {
    if (state.ok && state.name) {
      router.push(`/`);
    }
  }, [state.ok, state.name, router]);

  return (
    <Box
  sx={{
    minHeight: "100vh",
    width: "100vw",
    backgroundImage: "url('/bio1.jpg')",
    backgroundSize: "cover",      
    backgroundPosition: "center", 
    backgroundRepeat: "no-repeat",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }}
>
    <Box
      component={"form"}
      action={formAction}
      gap={2}
      display="flex"
      flexDirection="column"
      sx={{
    width: { xs: "90%", sm: 360 },
    p: 4,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(6px)",
    boxShadow: 6,
  }}
    >
      <Box
  sx={{
    display: "flex",
    justifyContent: "center",
    mb: 2,
  }}
>
      <Image
      src="/bio_sidus_logo__1_-removebg-preview.png"
      alt="Biosidus"
      width={88}
      height={88}
      priority
    />
    </Box>
      <Typography component="h1" variant="h5" sx={{ textAlign: "center", fontWeight: 700, mt: -1 }}>
        Reporte de ausencias
      </Typography>
      <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary", mb: 1 }}>
        Ingresá con tu DNI y número de legajo
      </Typography>
      <TextField
        label="DNI"
        name="dni"
        value={dni}
        onChange={(e) => setDni(formatDni(e.target.value))}
        slotProps={{
          htmlInput: {
            maxLength: 11,
            inputMode: "numeric",
            pattern: "[0-9.]*",
          },
        }}
        required
        error={!state.ok && !!state.message}
      />

      <TextField
        label="Legajo"
        name="file"
        value={file}
        onChange={(e) => setFile(formatFile(e.target.value))}
        slotProps={{
          htmlInput: {
            maxLength: 4,
            inputMode: "numeric",
            pattern: "[0-9]*",
          },
        }}
        required
        error={!state.ok && !!state.message}
      />

      <Button variant="contained" type="submit" size="large" disabled={state.ok} sx={{ fontWeight: 600, py: 1.25 }}>
        Ingresar
      </Button>

      <Divider sx={{ my: 0.5, fontSize: 13, color: "text.secondary" }}>Administradores</Divider>

      <Button variant="outlined" color="secondary" type="button" startIcon={<MicrosoftIcon />} onClick={() =>{
         signIn("azure-ad", {callbackUrl:"/admin/users", redirect: true}, {prompt: "none"})}} >
        Ingresar con Outlook
      </Button>
      <Snackbar
        open={!!state.message}
        
        autoHideDuration={2000}
        onClose={() => { }}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={state.ok ? "success" : "error"}>
          {state.message}
        </Alert>
      </Snackbar>


    </Box>
    </Box>
  );
};

export default Login;
