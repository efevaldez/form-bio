"use client";
import Box from "@mui/material/Box";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import ListItemIcon from "@mui/material/ListItemIcon";
import MuiSelect from "@mui/material/Select";

type Option = {
  value: string;
  label: string;
  icon?: React.ReactNode;
};

export default function Select({
  id = "select",
  label,
  options,
  onChange,
  name,
  value,
  error,
  helperText,
}: {
  id?: string;
  label: string;
  options: Option[];
  value?: string;
  onChange?: (val: string) => void;
  name?: string;
  error?: boolean;
  helperText?: string;
}) {
  const renderOption = (opt: Option) => (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      {opt.icon && (
        <Box component="span" sx={{ display: "flex", color: "text.secondary" }}>
          {opt.icon}
        </Box>
      )}
      {opt.label}
    </Box>
  );

  return (
    <FormControl fullWidth error={Boolean(error)}>
      <InputLabel id={`${id}-label`}>{label}</InputLabel>
      <MuiSelect
        labelId={`${id}-label`}
        id={id}
        name={name}
        value={value ?? ""}
        label={label}
        onChange={(e) => onChange?.(e.target.value as string)}
        renderValue={(selected) => {
          const opt = options.find((o) => o.value === selected);
          return opt ? renderOption(opt) : "";
        }}
        MenuProps={{ slotProps: { paper: { sx: { mx: 0, borderRadius: 2 } } } }}
      >
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value} sx={{ py: 1.25 }}>
            {opt.icon && <ListItemIcon>{opt.icon}</ListItemIcon>}
            {opt.label}
          </MenuItem>
        ))}
      </MuiSelect>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}
