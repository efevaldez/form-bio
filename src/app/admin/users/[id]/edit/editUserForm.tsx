"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import { updateUser } from "@/server/actions/updateUser/updateUser";
import AdminFormLayout from "@/components/AdminFormLayout";
import { SITES } from "@/utils/const";

interface User {
 // id: number;
  name: string;
  file: string;
  dni: string;
  supervisor: string;
  supervisor2?: string | number | null;
  site: string;
  email?: string;
}
export default function EditUserForm({
  user,
  supervisorOptions = [],
  showSupervisor2 = false,
}: {
  user: User;
  supervisorOptions: { value: string; label: string }[];
  showSupervisor2?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    file: '',
    site: '',
    supervisor: '',
    supervisor2: ''
  });

  const validateFields = (formData: FormData) => {
    const errors = { name: '', file: '', site: '', supervisor: '', supervisor2: '' };
    let hasError = false;

    const name = (formData.get('name') as string || '').trim();
   const file = (formData.get('file') as string || '').trim();
    const site = (formData.get('site') as string || '').trim();
    const supervisor = formData.get('supervisor') as string || '';

    if (!name) {
      errors.name = 'El nombre es requerido';
      hasError = true;
    }

    if (!file) {
      errors.file = 'El legajo es requerido';
      hasError = true;
    }

    if (!site) {
      errors.site = 'El site es requerido';
      hasError = true;
    }

    if (!supervisor) {
      errors.supervisor = 'Seleccionar un supervisor/a';
      hasError = true;
    }

    const supervisor2 = formData.get('supervisor2') as string || '';
    if (supervisor2 && String(supervisor2) === String(supervisor)) {
      errors.supervisor2 = 'Debe ser distinto del supervisor/a principal';
      hasError = true;
    }

    return { hasError, errors };
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const { hasError, errors } = validateFields(formData);
    if (hasError) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({ name: '',  site: '', file: '', supervisor: '', supervisor2: '' });
    setError(null);
    setLoading(true);
    try {
      console.log("[SUBMIT] Enviando datos de usuario", { file: user.file });
      await updateUser(user.file, formData);
      console.log("[SUBMIT] Actualización exitosa");
      setSuccess(true);
      setTimeout(() => window.location.assign("/admin/users"), 1500);
    } catch (err) {
      console.error("[SUBMIT] Error:", err);
      setError(err instanceof Error ? err.message : "Error al actualizar el usuario. Intente nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminFormLayout title="Editar usuario" subtitle={`${user.name} · Legajo ${user.file}`}>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2, width: "100%" }}
        >
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">Usuario actualizado correctamente.</Alert>}

          <TextField
            name="name"
            label="Nombre"
            defaultValue={user.name}
            required
            error={Boolean(fieldErrors.name)}
            helperText={fieldErrors.name}
            fullWidth
          />
          <TextField
            name="file"
            label="Legajo"
            defaultValue={user.file}
            required
            error={Boolean(fieldErrors.file)}
            helperText={fieldErrors.file}
            fullWidth
          /> 
          <TextField name="dni" label="DNI" defaultValue={user.dni} required fullWidth />
          <TextField
            select
            name="site"
            label="Site"
            defaultValue={String(user.site ?? "")}
            required
            error={Boolean(fieldErrors.site)}
            helperText={fieldErrors.site}
            fullWidth
          >
            {SITES.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            name="email"
            label="Correo para notificaciones (opcional)"
            defaultValue={user.email ?? ""}
            helperText="Solo completar si este usuario es supervisor/a de otros usuarios."
            fullWidth
          />

          <FormControl fullWidth required error={Boolean(fieldErrors.supervisor)}>
            <InputLabel id="supervisor-label">Supervisor/a</InputLabel>
            <Select labelId="supervisor-label" name="supervisor" label="Supervisor/a" defaultValue={user.supervisor}>
              {supervisorOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
            {fieldErrors.supervisor && <FormHelperText>{fieldErrors.supervisor}</FormHelperText>}
          </FormControl>

          {showSupervisor2 && <TextField
            select
            name="supervisor2"
            label="Segundo supervisor/a (opcional)"
            defaultValue={user.supervisor2 != null ? String(user.supervisor2) : ""}
            error={Boolean(fieldErrors.supervisor2)}
            helperText={fieldErrors.supervisor2 || "También recibe los avisos de ausencia."}
            fullWidth
          >
            <MenuItem value="">Ninguno</MenuItem>
            {supervisorOptions.map((opt) => (
              <MenuItem key={opt.value} value={String(opt.value)}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>}

          <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth sx={{ mt: 1, fontWeight: 600 }}>
            {loading ? "Guardando..." : "Guardar cambios"}
          </Button>
        </Box>
    </AdminFormLayout>
  );
}