import css from "./home.module.css";
import { TryCard } from "./TryCard";

export default function Home() {
  return (
    <main>
      <div className={css.hero}>
        <div className={css.pitch}>
          <p className={css.name}>Mohar</p>
          <h1>The stamp card your regulars can’t lose</h1>
          <p>
            It sits in the wallet already on their phone. They don’t install an app, and you don’t buy a machine.
          </p>
        </div>
        <TryCard />
      </div>

      <section className={css.how}>
        <h2>At your counter</h2>
        <ol>
          <li>
            <h3>A guest scans your poster</h3>
            <p>Your card opens, in your colour, with your reward on it.</p>
          </li>
          <li>
            <h3>They save it to their wallet</h3>
            <p>Apple Wallet or Google Wallet. Their name and number are optional.</p>
          </li>
          <li>
            <h3>Your staff stamp it</h3>
            <p>They scan the card with their own phone, and the guest’s card updates.</p>
          </li>
        </ol>
      </section>
    </main>
  );
}
