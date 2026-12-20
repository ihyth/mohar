import type { SVGProps } from "react";

/** Filter coffee tumbler sitting in its davara. One flat colour, like a block print. */
export function Tumbler(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="27" y="6" width="46" height="6" rx="3" />
      <path d="M31 16h38l-.700 7H31.700z" opacity=".4" />
      <path d="M32 27h36l-3.500 35h-29z" />
      <path d="M6 54h22.500l1.200 12h40.600l1.200-12H94v6h-4c-2 19-12 32-26 32H36C22 92 12 79 10 60H6z" />
    </svg>
  );
}
