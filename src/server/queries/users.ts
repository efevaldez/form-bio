// Sin "use server": son consultas internas, no deben exponerse como acciones públicas.
import { sql } from "@vercel/postgres";
import { hasSupervisor2 } from "../schema";


export type user = {
  name: string;
  dni: string;
  file: number;
  site: number;
  supervisorName: string;
  supervisorEmail: string;
  supervisor2Email: string | null;
  siteResponsibleName: string[];
  siteResponsibleEmail: string[];
};

export const getUserByFileAndDni = async (
  file: string,
  dni: string
): Promise<user | null> => {
  const result =
    await sql`SELECT * FROM "Users" WHERE file = ${file} AND dni = ${dni} LIMIT 1`;
  return result.rows[0] as user;
};

export const getUserByFile = async (file: string): Promise<user | null> => {
  const result = await sql`
  select usr.file, usr.name, usr.site, sup.name as "supervisorName", sup.email as "supervisorEmail", array_agg( sru.name) as "siteResponsibleName", array_agg(sru.email) as "siteResponsibleEmail"
    from "Users" usr
    join "Users" sup
    on usr.supervisor=sup.file
    join "SiteResponsible" sr
    on sr.site = usr.site
    join "Users" sru
    on sr.responsible = sru.file 
    where usr.file = ${file}
    group by usr.file, usr.name, usr.site, sup.name, sup.email`;

  const user = result.rows[0] as user | undefined;
  if (!user) return null;

  user.supervisor2Email = null;
  if (await hasSupervisor2()) {
    const sup2 = await sql`
      select sup2.email from "Users" usr
      join "Users" sup2 on usr.supervisor2 = sup2.file
      where usr.file = ${file}`;
    user.supervisor2Email = sup2.rows[0]?.email ?? null;
  }

  return user;
};
