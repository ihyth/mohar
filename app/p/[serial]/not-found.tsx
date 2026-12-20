import css from "@/components/guest.module.css";

export default function CardNotFound() {
  return (
    <main className={css.page}>
      <h1>We can’t find this card</h1>
      <p>It may have been deleted, or the link is incomplete. Scan the cafe’s poster to get a new one.</p>
    </main>
  );
}
