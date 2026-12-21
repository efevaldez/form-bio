"use client";

import BasicSelect from "@/components/Select";
import { submitExcuse } from "@/server/controllers/excuseController";
import { excuse } from "@/utils/const";
import { Button, Stack } from "@mui/material";
import { useState } from "react";
import Snackbar, { SnackbarCloseReason } from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Daypicker from "@/components/Daypicker";
import dayjs, { Dayjs } from "dayjs";
import SickIcon from "@mui/icons-material/Sick";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import LocalPoliceIcon from "@mui/icons-material/LocalPolice";
import CarCrashIcon from "@mui/icons-material/CarCrash";
import HouseIcon from "@mui/icons-material/House";
import LocalFloristIcon from "@mui/icons-material/LocalFlorist";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import SendIcon from "@mui/icons-material/Send";

const excuseIcons: Record<string, React.ReactNode> = {
  [excuse.ENFERMEDAD]: <SickIcon fontSize="small" />,
  [excuse.ENFERMEDAD_DE_FAMILIAR]: <FamilyRestroomIcon fontSize="small" />,
  [excuse.CLIMA]: <ThunderstormIcon fontSize="small" />,
  [excuse.ROBO_O_HURTO]: <LocalPoliceIcon fontSize="small" />,
  [excuse.ACCIDENTE]: <CarCrashIcon fontSize="small" />,
  [excuse.SINIESTRO_EN_VIVIENDA]: <HouseIcon fontSize="small" />,
  [excuse.FALLECIMIENTO]: <LocalFloristIcon fontSize="small" />,
  [excuse.OTROS]: <MoreHorizIcon fontSize="small" />,
};

const excusesOptions = Object.values(excuse).map((value) => ({
  value,
  label: value,
  icon: excuseIcons[value],
}));

const Report = () => {
  const [selectedExcuse, setSelectedExcuse] = useState("");
  const [date, setDate] = useState<Dayjs | null>(() => dayjs());

  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error'>('success');

  const [fieldErrors, setFieldErrors] = useState({ selectedExcuse: '', date: '' });

  const validateFields = () => {
    const errors = { selectedExcuse: '', date: '' };
    let hasError = false;

    if (!selectedExcuse) {
      errors.selectedExcuse = 'Seleccioná un motivo';
      hasError = true;
    }

    if (!date || !date.isValid()) {
      errors.date = 'Seleccioná una fecha';
      hasError = true;
    }

    return { hasError, errors };
  };

  const handleSubmit = async () => {
    const { hasError, errors } = validateFields();

    if (hasError) {
      setFieldErrors(errors);
      setAlertSeverity('error');
      setAlertMessage('Por favor completá los campos requeridos correctamente');
      setOpen(true);
      return;
    }

    setFieldErrors({ selectedExcuse: '', date: '' });
    setLoading(true);

    const formData = new FormData();
    formData.append("selectedExcuse", selectedExcuse);
    formData.append('date', date ? date.format('DD-MM-YYYY') : '');

    try {
      const result = await submitExcuse(formData);
      setAlertSeverity(result.success ? 'success' : 'error');
      setAlertMessage(result.message);
      if (result.success) {
        setSelectedExcuse('');
        setDate(dayjs());
      }
    } catch {
      setAlertSeverity('error');
      setAlertMessage('No se pudo enviar el reporte. Revisá tu conexión e intentá de nuevo.');
    } finally {
      setLoading(false);
      setOpen(true);
    }
  }

  const handleClose = (
    event?: React.SyntheticEvent | Event,
    reason?: SnackbarCloseReason,
  ) => {
    if (reason === 'clickaway') {
      return;
    }

    setOpen(false);
  };

  return (
    <Stack spacing={2.5}>
      <BasicSelect
        id="motivo"
        label="Motivo de la ausencia"
        options={excusesOptions}
        value={selectedExcuse}
        onChange={setSelectedExcuse}
        error={Boolean(fieldErrors.selectedExcuse)}
        helperText={fieldErrors.selectedExcuse}
      />

      <Daypicker
        value={date}
        onChange={setDate}
        error={Boolean(fieldErrors.date)}
        helperText={fieldErrors.date}
      />

      <Button
        variant="contained"
        size="large"
        disabled={loading}
        onClick={() => handleSubmit()}
        endIcon={<SendIcon />}
        fullWidth
        sx={{ py: 1.5, fontWeight: 600, fontSize: "1rem" }}
      >
        {loading ? 'Enviando...' : 'Enviar'}
      </Button>

      <Snackbar
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ top: { xs: 16, sm: 24 } }}
      >
        <Alert
          onClose={handleClose}
          severity={alertSeverity}
          variant="filled"
          sx={{
            width: '100%',
            maxWidth: 520,
            whiteSpace: 'pre-line',
            textAlign: 'left',
            fontSize: '1rem',
            lineHeight: 1.5,
            py: 1.5,
            borderRadius: 3,
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            '& .MuiAlert-icon': { fontSize: 28 },
          }}
        >
          {alertMessage}
        </Alert>
      </Snackbar>
    </Stack>
  );
};

export default Report;
