import Link from "next/link";
import { whatsappLink } from "@/lib/whatsapp";
import { Colours } from "./_home/Colours";
import { Doorstep } from "@/components/Doorstep";
import { Loop } from "./_home/Loop";
import css from "./_home/home.module.css";
import { TryIt } from "./_home/TryIt";

export default function Home() {
  const link = whatsappLink();
  const missing = !link && process.env.NODE_ENV !== "production";
  // Until the number is set, the live site offers the demo instead of a dead button.
  const href = link ?? (missing ? "#whatsapp" : "#try");
  const label = link || missing ? "Message us on WhatsApp" : "Try it yourself";

  return (
    <>
      <header className={css.hero}>
        <nav className={css.nav}>
          <span className={css.name}>Mohar</span>
          <a href="#try">See it work</a>
        </nav>
        <Doorstep shape="wide" className={css.doorstep} />
        <div className={css.pitch}>
          <h1>
            <span>Come back.</span> <span>Join the dots.</span>
          </h1>
          <div className={css.offer}>
            <p>A stamp card on your guest’s own phone. Every visit joins one more dot. Finish it, and the coffee’s free.</p>
            <a className={css.cta} href={href}>{label}</a>
          </div>
        </div>
      </header>

      <main>
        <TryIt />
        <Colours />

        <section className={css.facts}>
          <h2>What you won’t need</h2>
          <dl>
            <div>
              <Loop at={0} />
              <dt>No app</dt>
              <dd>Guests scan the poster on your counter and their card opens. Scanning again brings it back.</dd>
            </div>
            <div>
              <Loop at={1} />
              <dt>No machine</dt>
              <dd>Your staff stamp cards with the phones they already carry. You choose who can.</dd>
            </div>
            <div>
              <Loop at={2} />
              <dt>No forms</dt>
              <dd>We don’t ask guests for a name or a number. They can delete their card whenever they like.</dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className={css.close}>
        <div className={css.border} aria-hidden="true" />
        <h2>Put one on your counter</h2>
        <a className={css.cta} href={href}>{label}</a>
        {missing && (
          <p id="whatsapp" className={css.setup}>
            Only you can see this: add WHATSAPP_NUMBER to .env and restart, and these buttons will open your WhatsApp.
          </p>
        )}
        <Link href="/privacy">What we keep about guests</Link>
      </footer>
    </>
  );
}
