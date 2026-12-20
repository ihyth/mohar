export const STAMP_ICONS = ["cup", "leaf", "bean", "star"] as const;
export type StampIconName = (typeof STAMP_ICONS)[number];

const paths: Record<StampIconName, string> = {
  cup: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2 2 0 0 1 0 4.5H16M8.5 3.5c-1 1 1 1.700 0 3M12.500 3.500c-1 1 1 1.700 0 3",
  leaf: "M5 19C4 10 9 5 19 5c0 10-5 15-14 14zM5 19 14 10",
  bean: "M7 17C3.500 13.500 5 8 8.500 5.500S17 4 18.500 7 18.500 15 15 18 9.500 19.500 7 17zM17.500 5.500C15 9 13.500 10 12 12s-3 3.500-5 5",
  star: "m12 4 2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.700L7 19l1.100-5.500L4 9.700 9.600 9z",
};

export function StampIcon({ name }: { name: StampIconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
