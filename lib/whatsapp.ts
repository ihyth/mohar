/** The home page's contact link, or null until WHATSAPP_NUMBER is set (digits with country code). */
export function whatsappLink(number = process.env.WHATSAPP_NUMBER) {
  const digits = number?.replace(/\D/g, "") ?? "";
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent("Hi, I’d like a Mohar stamp card for my cafe.")}`;
}

/** Opens WhatsApp with the guest's card link ready to send to themselves. We never see who they pick. */
export function saveCardLink(cafe: string, url: string) {
  const text = `My ${cafe} stamp card. Keep this link to yourself: anyone who has it can use the card. ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
