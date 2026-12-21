"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Container, Tab, Tabs } from "@mui/material";
import PeopleIcon from "@mui/icons-material/PeopleOutline";
import EventNoteIcon from "@mui/icons-material/EventNote";

const sections = [
  { href: "/admin/users", label: "Nómina", icon: <PeopleIcon fontSize="small" /> },
  { href: "/admin/absences", label: "Ausencias", icon: <EventNoteIcon fontSize="small" /> },
];

export default function AdminNav() {
  const pathname = usePathname();
  const current = sections.find((s) => pathname?.startsWith(s.href))?.href ?? false;

  return (
    <Box sx={{ bgcolor: "background.paper", borderBottom: "1px solid", borderColor: "divider" }}>
      <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 3 } }}>
        <Tabs
          value={current}
          textColor="inherit"
          slotProps={{ indicator: { sx: { height: 3, bgcolor: "primary.main" } } }}
          sx={{ minHeight: 44, "& .MuiTab-root": { minHeight: 44, fontWeight: 600 } }}
        >
          {sections.map((s) => (
            <Tab
              key={s.href}
              value={s.href}
              label={s.label}
              icon={s.icon}
              iconPosition="start"
              component={Link}
              href={s.href}
            />
          ))}
        </Tabs>
      </Container>
    </Box>
  );
}
