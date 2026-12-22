/* Tab and button icons, drawn for Mohar: one round 2.25px stroke on a 24px grid. */
import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const NumbersIcon = () => (
  <Icon>
    <path d="M5 20V12M12 20V5M19 20v-6" />
  </Icon>
);

/** Two rows of kolam dots: the card. */
export const CardIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="10" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="16" cy="10" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="8" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
  </Icon>
);

export const StaffIcon = () => (
  <Icon>
    <circle cx="9" cy="8.5" r="3" />
    <path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" />
    <circle cx="17" cy="9.5" r="2.3" />
    <path d="M16.2 14.3c2.3-.2 4 1.2 4.5 3.7" />
  </Icon>
);

/** A sheet with a code on it. */
export const PosterIcon = () => (
  <Icon>
    <path d="M6 3h12v18H6z" />
    <path d="M9.5 9.5h2v2h-2zM12.5 12.5h2v2h-2zM9.5 14.5h2M14.5 9.5h0" />
  </Icon>
);

export const ScanIcon = () => (
  <Icon>
    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16" />
  </Icon>
);

export const PrintIcon = () => (
  <Icon>
    <path d="M7 9V3h10v6M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17" />
    <path d="M7 14h10v7H7z" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
