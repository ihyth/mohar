import css from "@/components/guest.module.css";

export default function NotFound() {
  return (
    <main className={css.page}>
      <h1>There’s nothing at this address</h1>
      <p>If you scanned a poster, ask the cafe for a new one.</p>
    </main>
  );
}
