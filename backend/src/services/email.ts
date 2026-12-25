import { Resend } from "resend";
import { env } from "../config/env.js";

let resendClient: Resend | undefined;

function getResendClient() {
  if (!env.RESEND_API_KEY) {
    throw new Error("Missing RESEND_API_KEY");
  }

  resendClient ??= new Resend(env.RESEND_API_KEY);
  return resendClient;
}

export async function sendEmail(to: string, subject: string, html: string) {
  const { data, error } = await getResendClient().emails.send({
    from: "ALADAIN LAB <onboarding@resend.dev>",
    to: [to],
    subject,
    html,
  });

  if (error) {
    console.error("Erreur Resend:", error);
    throw new Error(error.message);
  }

  return data;
}
