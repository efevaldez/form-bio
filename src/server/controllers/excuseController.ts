"use server";

import { cookies } from "next/headers";
import { getUserByFile } from "../queries/users";
import { excuse } from "@/utils/const";
import nodemailer from "nodemailer";

type SubmitExcuseResult = {
  success: boolean;
  message: string;
};

// function normalizeAbsenceDate(value: string) {
//   const rawValue = String(value ?? "").trim();
//   if (!rawValue) {
//     return "";
//   }

//   const isoMatch = rawValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
//   if (isoMatch) {
//     return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
//   }

//   const dashMatch = rawValue.match(/^(\d{2})-(\d{2})-(\d{4})$/);
//   if (dashMatch) {
//     return `${dashMatch[3]}-${dashMatch[2]}-${dashMatch[1]}`;
//   }

//   const slashMatch = rawValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
//   if (slashMatch) {
//     return `${slashMatch[3]}-${slashMatch[2]}-${slashMatch[1]}`;
//   }

//   const parsed = new Date(rawValue);
//   if (!Number.isNaN(parsed.getTime())) {
//     return parsed.toISOString().slice(0, 10);
//   }

//   return rawValue;
// }

export async function submitExcuse(
  formData: FormData
): Promise<SubmitExcuseResult> {
  const hash = (await cookies()).get("hash")?.value;

  if (!hash) {
    return {
      success: false,
      message: "Sesión expirada. Volvé a iniciar sesión.",
    };
  }


  const selectedExcuse = formData.get("selectedExcuse") as string;
  // const rawDate = String(formData.get("date") ?? "");
  // const absenceDate = normalizeAbsenceDate(rawDate);

  // console.log("=== ABSENCE SUBMISSION ===");
  // console.log("Raw date:", rawDate);
  // console.log("Normalized date:", absenceDate);
  // console.log("Selected excuse:", selectedExcuse);

  // if (!absenceDate) {
  //   console.error("Absence date normalization failed. Raw value:", rawDate);
  //   return {
  //     success: false,
  //     message: "Error: No se pudo procesar la fecha. Por favor, intente nuevamente.",
  //   };
  // }

  try {
    const user = await getUserByFile(hash);

    if (!user?.file) {
      console.error("User not found or missing file:", hash);
      return {
        success: false,
        message: "Error: No se encontró el usuario. Intente reiniciar sesión.",
      };
    }

    console.log("Creating absence record for user:", user.name, "file:", user.file);

    // try {
    //   const record = await createAbsenceRecord({
    //     userFile: Number(user.file),
    //     userName: user.name,
    //     reason: selectedExcuse,
    //     absenceDate,
    //   });
    //   console.log("Absence record created successfully:", record);
    // } catch (recordError) {
    //   console.error("Failed to create absence record:", recordError);
    //   throw recordError;
    // }

    console.log(user);
    console.log('rrhh', user?.siteResponsibleEmail);
    console.log('supervisor', user?.supervisorEmail);

    const recipients = new Set<string>();
    const supervisorEmail = user?.supervisorEmail;
    if (supervisorEmail) {
      recipients.add(supervisorEmail);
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
      if (supervisorEmail) {
        recipients.add(supervisorEmail);
      }
    }

    const recipientList = Array.from(recipients);
    console.log('Mail enviado a:', recipientList)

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
        <p><b>Motivo:</b> ${selectedExcuse}</p>
        <p><b>Colaborador/a:</b> ${user?.name}</p>
        <p><b>N° de Legajo:</b> ${user?.file}</p>
        <p><b>Fecha de ausencia:</b> ${formData.get('date')}</p>
       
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

    return {
      success: false,
      message: "Ocurrió un error al enviar el reporte",
    };
  }
}
