import { Dayjs } from "dayjs";
import "dayjs/locale/es";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

type DaypickerProps = {
  value: Dayjs | null;
  onChange: (date: Dayjs | null) => void;
  error?: boolean;
  helperText?: string;
};

export default function Daypicker({ value, onChange, error, helperText }: DaypickerProps) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <DatePicker
        label="Fecha de la ausencia"
        value={value}
        onChange={onChange}
        format="DD/MM/YYYY"
        slotProps={{
          textField: {
            fullWidth: true,
            error: Boolean(error),
            helperText,
          },
        }}
      />
    </LocalizationProvider>
  );
}
