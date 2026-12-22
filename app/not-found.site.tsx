import Link from "next/link";
import css from "@/components/guest.module.css";

export default function NotFound() {
  return (
    <main className={css.page}>
      <h1>There’s nothing at this address</h1>
      <p>
        <Link href="/">Go to the Mohar home page</Link>
      </p>
    </main>
  );
}
