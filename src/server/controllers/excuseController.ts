"use server";

import { sql } from "@vercel/postgres";
import { getUserByFile } from "../queries/users";
import { getEmployeeFile } from "../session";
import { excuse } from "@/utils/const";
import nodemailer from "nodemailer";

type SubmitExcuseResult = {
  success: boolean;
  message: string;
};

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Convierte "DD-MM-YYYY" a "YYYY-MM-DD"; devuelve null si la fecha no es válida. */
function parseAbsenceDate(value: string): string | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const iso = `${yyyy}-${mm}-${dd}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return null;
  return iso;
}

export async function submitExcuse(
  formData: FormData
): Promise<SubmitExcuseResult> {
  const hash = await getEmployeeFile();

  if (!hash) {
    return {
      success: false,
      message: "Sesión expirada. Volvé a iniciar sesión.",
    };
  }

  const selectedExcuse = String(formData.get("selectedExcuse") ?? "");
  const rawDate = String(formData.get("date") ?? "");
  const absenceDate = parseAbsenceDate(rawDate);

  if (!Object.values(excuse).includes(selectedExcuse) || !absenceDate) {
    return { success: false, message: "Revisá el motivo y la fecha e intentá de nuevo." };
  }

  let absenceId: number | null = null;

  try {
    const user = await getUserByFile(hash);

    if (!user?.file) {
      console.error("Usuario no encontrado para el legajo", hash);
      return {
        success: false,
        message: "Error: No se encontró el usuario. Intente reiniciar sesión.",
      };
    }

    const recipients = new Set<string>();
    const supervisorEmail = user?.supervisorEmail;
    if (supervisorEmail) {
      recipients.add(supervisorEmail);
    }
    if (user.supervisor2Email) {
      recipients.add(user.supervisor2Email);
    }

    if (user?.siteResponsibleEmail?.length) {
      user.siteResponsibleEmail.forEach((email) => {
        if (email) recipients.add(email);
      });
    }

    const illnessExcuse = [
      excuse.ENFERMEDAD,
      excuse.ENFERMEDAD_DE_FAMILIAR,
    ].includes(selectedExcuse);

    const site = String(user?.site ?? "");
    if (illnessExcuse) {
      if (site === "1") {
        recipients.add("consultoriobernal@outlook.com");
      } else if (site === "2") {
        recipients.add("consultorioalmagro@outlook.com");
      }
    }

    const recipientList = Array.from(recipients);

    // 1) Se guarda el registro para el reporte de administración.
    const inserted = await sql`
      INSERT INTO "Absences" ("userFile", "userName", reason, "absenceDate")
      VALUES (${user.file}, ${user.name}, ${selectedExcuse}, ${absenceDate})
      RETURNING id
    `;
    absenceId = inserted.rows[0]?.id ?? null;

    // 2) Se envía el mail. Si falla, se borra el registro (el reporte refleja solo lo que efectivamente se notificó).
    const transporter = nodemailer.createTransport({
      host: "smtp.office365.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `${process.env.MAIL_USER}`,
      to: recipientList,
      subject: "Nueva inasistencia recibida",
      html: `
        <h3>¡Hola! Se reportó una nueva ausencia:</h3>
        <p><b>Motivo:</b> ${escapeHtml(selectedExcuse)}</p>
        <p><b>Colaborador/a:</b> ${escapeHtml(user.name)}</p>
        <p><b>N° de Legajo:</b> ${escapeHtml(user.file)}</p>
        <p><b>Fecha de ausencia:</b> ${escapeHtml(rawDate)}</p>

        <p>¡Gracias!</p>
      `,
    });

    return {
      success: true,
      message: `Reporte enviado correctamente.
    Estimado/a: Le recordamos que este canal tiene como única finalidad la notificación de ausencias.
     Por favor, recuerde subir el justificativo o constancia a la plataforma TuRecibo.com
¡Muchas gracias!`
    };
  } catch (error) {
    console.error("Error al enviar el reporte:", error);

    if (absenceId !== null) {
      await sql`DELETE FROM "Absences" WHERE id = ${absenceId}`.catch((e) =>
        console.error("No se pudo revertir el registro de ausencia:", e)
      );
    }

    return {
      success: false,
      message: "Ocurrió un error al enviar el reporte",
    };
  }
}
