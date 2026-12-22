/** Opens WhatsApp with the guest's card link ready to send to themselves. We never see who they pick. */
export function saveCardLink(cafe: string, url: string) {
  const text = `My ${cafe} stamp card. Keep this link to yourself: anyone who has it can use the card. ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
