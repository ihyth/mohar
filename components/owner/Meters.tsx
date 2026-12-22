import css from "./dashboard.module.css";

/** Ranked bars: a name, a bar and a number. */
export function Meters({
  title,
  headline,
  rows,
  empty,
  of,
}: {
  title: string;
  headline?: string | null;
  rows: { name: string; n: number }[];
  empty: string;
  /** What 100% of the bar means. Defaults to the biggest row. */
  of?: number;
}) {
  const top = of ?? Math.max(1, ...rows.map((r) => r.n));
  const any = rows.some((r) => r.n > 0);
  return (
    <section className={css.chart}>
      <h2 className={css.chartTitle}>{title}</h2>
      {headline && any ? <p className={css.headline}>{headline}</p> : null}
      {any ? (
        <ol className={css.meters}>
          {rows.map((r, i) => (
            <li key={`${i}-${r.name}`} style={{ animationDelay: `${i * 40}ms` }}>
              <span className={css.meterName}>{r.name}</span>
              <span className={css.meterTrack}>
                <span className={css.meterFill} style={{ width: `${Math.max(r.n ? 2 : 0, (r.n / top) * 100)}%` }} />
              </span>
              <span className={css.meterNum}>{r.n}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className={css.empty}>{empty}</p>
      )}
    </section>
  );
}
