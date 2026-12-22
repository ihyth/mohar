import Link from "next/link";
import { dayLabel, hourLabel, IST, percent, RANGES, type OwnerStats } from "@/lib/stats/shape";
import { Columns } from "./Columns";
import { Meters } from "./Meters";
import css from "./dashboard.module.css";

const when = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const TOP_STAFF = 6;

/** The Numbers page. Drawn the same in the app and in the Pages demo; only the numbers differ. */
export function Dashboard({ stats: s, rangeHref }: { stats: OwnerStats; rangeHref: (days: number) => string }) {
  const days = s.days;
  const dayCols = s.perDay.map((d, i) => ({
    key: d.day,
    label: dayLabel(d.day),
    short: dayLabel(d.day).split(" ")[0]!,
    n: d.stamps,
    tick: days === 7 ? dayLabel(d.day).split(" ")[0] : i % 5 === s.perDay.length % 5 ? String(Number(d.day.slice(8))) : undefined,
  }));
  const hourCols = s.perHour.map((h) => ({
    key: String(h.hour),
    label: `${hourLabel(h.hour)} to ${hourLabel((h.hour + 1) % 24)}`,
    short: hourLabel(h.hour),
    n: h.n,
    tick: h.hour % 6 === 0 ? hourLabel(h.hour) : undefined,
  }));

  const rest = s.staff.slice(TOP_STAFF);
  const crew = rest.length
    ? [...s.staff.slice(0, TOP_STAFF), { name: `${rest.length} others`, n: rest.reduce((a, r) => a + r.n, 0) }]
    : s.staff;

  const started = s.funnel[0]?.n ?? 0;
  const stamped = s.funnel[1]?.n ?? 0;
  const share = percent(stamped, started);

  return (
    <>
      <section aria-labelledby="today">
        <h2 id="today" className={css.sectionTitle}>
          Today
        </h2>
        <ul className={css.hero}>
          <li>
            <b>{s.today.newCards}</b>
            <span>New {s.today.newCards === 1 ? "card" : "cards"}</span>
          </li>
          <li>
            <b>{s.today.stamps}</b>
            <span>{s.today.stamps === 1 ? "Stamp" : "Stamps"} given</span>
          </li>
          <li>
            <b>{s.today.rewards}</b>
            <span>Free {s.today.rewards === 1 ? "reward" : "rewards"} given</span>
          </li>
        </ul>
      </section>

      <nav className={css.range} aria-label="How far back">
        {RANGES.map((d) => (
          <Link key={d} href={rangeHref(d)} aria-current={d === days ? "page" : undefined} replace scroll={false}>
            Last {d} days
          </Link>
        ))}
      </nav>

      <Columns
        key={`d${days}`}
        title={`Stamps each day, last ${days} days`}
        unit="stamp"
        columns={dayCols}
        empty="No stamps yet. They show up here as staff stamp cards."
      />
      <Columns
        key={`h${days}`}
        title="Busy hours"
        unit="stamp"
        columns={hourCols}
        mark={s.busiest}
        empty="No stamps yet. You’ll see which hours are busiest."
      />
      {s.busiest !== null ? (
        <p className={css.note}>
          Busiest hour: <b>{hourLabel(s.busiest)}</b>. Times are Indian time.
        </p>
      ) : null}

      <Meters
        title="Where guests get to"
        headline={share ? `${share} of new cards have at least one stamp.` : null}
        rows={s.funnel.map((f) => ({ name: f.label, n: f.n }))}
        of={Math.max(1, started)}
        empty="No cards yet. Guests appear here once they scan your poster."
      />
      <Meters title="Who stamped" rows={crew} empty="No stamps yet." />
      {s.outlets.length > 1 ? <Meters title="Which place" rows={s.outlets} empty="No stamps yet." /> : null}

      <section className={css.chart}>
        <h2 className={css.chartTitle}>Latest</h2>
        {s.latest.length ? (
          <ol className={css.latest}>
            {s.latest.map((v, i) => (
              <li key={i}>
                <span>{v.kind === "redeem" ? "Free reward given" : "Stamp"}</span>
                <span className={css.latestWho}>
                  {v.staff}
                  {s.outlets.length > 1 ? `, ${v.outlet}` : ""}
                </span>
                <time dateTime={v.at.toISOString()}>{when.format(v.at)}</time>
              </li>
            ))}
          </ol>
        ) : (
          <p className={css.empty}>Nothing yet. The last 10 stamps and rewards will be listed here.</p>
        )}
      </section>

      <p className={css.note}>
        Numbers only. No guest names or phone numbers are kept. {s.total.stamps}{" "}
        {s.total.stamps === 1 ? "stamp" : "stamps"} and {s.total.rewards} free{" "}
        {s.total.rewards === 1 ? "reward" : "rewards"} in the last {days} days.
      </p>
    </>
  );
}
