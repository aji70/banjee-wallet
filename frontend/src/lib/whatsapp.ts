import { WHATSAPP_BOT_NUMBER } from "@/lib/constants";

/** Deep link that opens the BANJEE chat with a message ready to send. */
export function whatsappLink(text?: string): string {
  const base = `https://wa.me/${WHATSAPP_BOT_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function forgotPinMessage(phone: string): string {
  return `forgot pin\n(My BANJEE number: ${phone})`;
}

export const SUPPORT_MESSAGE = "Hi BANJEE, I need help with my account.";
