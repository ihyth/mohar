import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import css from "@/components/guest.module.css";
import button from "@/components/Button.module.css";
import { Doorstep } from "@/components/Doorstep";
import { cafeStyle } from "@/lib/colour";
import { Steps } from "@/components/Steps";
import { getDb } from "@/lib/db/client";
import { cardCookieName } from "@/lib/http";
import { getCard, getPass } from "@/lib/pass/service";
import { midSentence } from "@/lib/words";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = await getCard(await getDb(), (await params).slug);
  return card ? { title: `${card.cafe} stamp card`, description: card.reward } : {};
}

export default async function CardLanding({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();
  const card = await getCard(db, slug);
  if (!card) notFound();

  // Scanning the poster again brings back the same card.
  const saved = (await cookies()).get(cardCookieName(slug))?.value;
  if (saved && (await getPass(db, saved))?.card.slug === slug) redirect(`/p/${saved}`);

  return (
    <div className={css.ground} style={cafeStyle(card.colour)}>
    <header className={css.welcome}>
      <div className={css.sign}>
        <strong>{card.cafe}</strong>
        <span>{card.place}</span>
      </div>
      <Doorstep shape="small" />
    </header>
    <main className={css.page}>
      <h1>
        Collect {card.count} stamps, get a {midSentence(card.reward)}
      </h1>
      <p className={css.small}>
        If you get this card, {card.cafe} will save your stamps and the dates you visit. No name or phone number.{" "}
        <Link href="/privacy">What we keep</Link>
      </p>
      <form action="/api/passes" method="post">
        <input type="hidden" name="slug" value={slug} />
        <button className={button.button}>Get my card</button>
      </form>
      <h2>How it works</h2>
      <Steps words={["Show your phone", "Get a stamp", `${card.count} stamps: it’s free`]} />
    </main>
    </div>
  );
}
