import Link from "next/link";
import type { ReactNode } from "react";
import css from "./frame.module.css";
import { CardIcon, NumbersIcon, PosterIcon, ScanIcon, StaffIcon } from "./icons";

export type Tab = "numbers" | "card" | "staff" | "poster";
export type Hrefs = Record<Tab, string> & { scan?: string };

/** Where the owner pages live in the app. The Pages demo passes its own. */
export const APP_HREFS: Hrefs = {
  numbers: "/dashboard",
  card: "/owner/card",
  staff: "/owner/staff",
  poster: "/owner/poster",
  scan: "/scan",
};

const TABS = [
  ["numbers", "Numbers", NumbersIcon],
  ["card", "Card", CardIcon],
  ["staff", "Staff", StaffIcon],
  ["poster", "Poster", PosterIcon],
] as const;

/** Every owner page: the red doorstep with the cafe's name, four tabs, then the page. */
export function Frame({
  cafe,
  title,
  tab,
  hrefs = APP_HREFS,
  wide = false,
  notice,
  children,
}: {
  cafe: string;
  title: string;
  tab: Tab;
  hrefs?: Hrefs;
  wide?: boolean;
  /** A line above the band, such as "Demo: made-up numbers". */
  notice?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div data-theme="owner" className={css.sheet} data-wide={wide ? "" : undefined}>
      {notice ? <p className={css.notice}>{notice}</p> : null}
      <header className={css.band}>
        <div className={css.bandIn}>
          <div className={css.heading}>
            <p className={css.cafe}>{cafe}</p>
            <h1>{title}</h1>
          </div>
          {hrefs.scan ? (
            // A full page load: the scanner has its own dark look and app icon.
            <a className={css.scan} href={hrefs.scan}>
              <ScanIcon />
              Scan cards
            </a>
          ) : null}
        </div>
      </header>
      <nav className={css.tabs} aria-label="Owner pages">
        <div className={css.tabsIn}>
          {TABS.map(([key, label, Icon]) => (
            <Link key={key} href={hrefs[key]} className={css.tab} aria-current={tab === key ? "page" : undefined}>
              <span className={css.tabIcon}>
                <Icon />
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>
      <main className={css.main}>{children}</main>
    </div>
  );
}
