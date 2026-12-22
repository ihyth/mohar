import Link from "next/link";
import { Doorstep } from "@/components/Doorstep";
import { CardIcon, NumbersIcon, PosterIcon, StaffIcon } from "@/components/owner/icons";
import { REPO_URL } from "@/lib/site";
import { Colours } from "./_home/Colours";
import { Loop } from "./_home/Loop";
import css from "./_home/home.module.css";
import site from "./_home/site.module.css";
import { TryIt } from "./_home/TryIt";

/** The showcase on GitHub Pages. Everything here runs in the visitor's browser. */
export default function Showcase() {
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
            <p>
              A stamp card on your guest’s own phone. Every visit joins one more dot. Finish it, and the coffee’s free.
              Mohar is free: run it on your own computer.
            </p>
            <a className={css.cta} href={REPO_URL}>
              Get it on GitHub
            </a>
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
              <dd>Guests never give a name or a number. They can delete their card whenever they like.</dd>
            </div>
          </dl>
        </section>

        <section className={site.owners} aria-labelledby="owners">
          <div className={site.ownersText}>
            <h2 id="owners">For the cafe owner</h2>
            <p>Four screens, in plain words. Set up takes about a minute, and nothing needs typing into a terminal.</p>
            <Link className={site.button} href="/demo/">
              Try the owner screens
            </Link>
            <p className={site.small}>The demo runs in your browser with made-up numbers. Nothing is saved.</p>
          </div>
          <ol className={site.screens}>
            <li>
              <CardIcon />
              <strong>Make your card</strong>
              <span>Your cafe’s name, colour and free reward. You see the card as you go.</span>
            </li>
            <li>
              <PosterIcon />
              <strong>Print the poster</strong>
              <span>Guests scan it at the counter to get their card.</span>
            </li>
            <li>
              <StaffIcon />
              <strong>Add your staff</strong>
              <span>Each person gets a link to open on their phone, once.</span>
            </li>
            <li>
              <NumbersIcon />
              <strong>Watch the numbers</strong>
              <span>Stamps each day, your busy hours, and how many guests come back.</span>
            </li>
          </ol>
        </section>

        <section className={site.run} aria-labelledby="run">
          <h2 id="run">Run it yourself</h2>
          <p>Mohar runs on your own computer. Your cards stay there, in one folder. You need Node.js 22 or newer.</p>
          <ol className={site.commands}>
            <li>
              <span>Download it</span>
              <code>git clone {REPO_URL}.git</code>
            </li>
            <li>
              <span>Get it ready, once</span>
              <code>cd mohar && npm install -g pnpm && pnpm install</code>
            </li>
            <li>
              <span>Start it. Your browser opens to set up your cafe.</span>
              <code>pnpm local</code>
            </li>
          </ol>
          <p className={site.small}>
            On one computer, guests’ phones open their card over your cafe’s Wi-Fi, and stamps are given with that
            computer’s camera. The README says how to put it online so phones work everywhere.
          </p>
        </section>
      </main>

      <footer className={css.close}>
        <div className={css.border} aria-hidden="true" />
        <h2>Put one on your counter</h2>
        <a className={css.cta} href={REPO_URL}>
          Get it on GitHub
        </a>
        <p className={site.small}>Free and open source, under the MIT licence.</p>
      </footer>
    </>
  );
}
