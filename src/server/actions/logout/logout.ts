"use server";

import { endEmployeeSession } from "@/server/session";

export async function logoutAction() {
  await endEmployeeSession();
}
