export const excuse = {
  ENFERMEDAD: "Enfermedad",
  ENFERMEDAD_DE_FAMILIAR: "Enfermedad de familiar",
  CLIMA: "Fenómeno climático",
  ROBO_O_HURTO: "Robo o hurto",
  ACCIDENTE: "Accidente in itinere",
  SINIESTRO_EN_VIVIENDA: "Siniestro en vivienda",
  FALLECIMIENTO: "Fallecimiento familiar",
  OTROS: "Otros",
};

// En la base de datos los sites se guardan como número; en pantalla se muestra el nombre.
export const SITES = [
  { value: "1", label: "Planta Bernal" },
  { value: "2", label: "Planta Almagro" },
  { value: "3", label: "Urbana" },
];

export const siteName = (site: string | number | null | undefined) =>
  SITES.find((s) => s.value === String(site))?.label ?? String(site ?? "");