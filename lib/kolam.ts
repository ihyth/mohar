/** Dots sit in a grid, one unit apart. The line crosses itself between two joined dots. */
export const UNIT = 100;

type Joined = (dx: number, dy: number) => boolean;

/** The closed line round one dot, clockwise from the top. `joined` says which neighbours it meets. */
export function loopRound(x: number, y: number, joined: Joined): string {
  const r = UNIT / 2;
  const cx = (x + 0.5) * UNIT;
  const cy = (y + 0.5) * UNIT;
  const n = (v: number) => Math.round(v * 10) / 10;

  // One quarter of the loop, between the top or bottom point P and the side point Q.
  const quarter = (sx: number, sy: number) => {
    const v = joined(0, sy);
    const h = joined(sx, 0);
    const k = r * 0.5;
    const d = Math.SQRT1_2;
    const P = [cx, cy + sy * r * (v ? 1 : 0.76)] as const;
    const Q = [cx + sx * r * (h ? 1 : 0.76), cy] as const;
    const a = [P[0] + sx * k * (v ? d : 1), P[1] - (v ? sy * k * d : 0)] as const;
    const b = [Q[0] - (h ? sx * k * d : 0), Q[1] + sy * k * (h ? d : 1)] as const;
    return { P, Q, a, b };
  };
  const to = (...points: (readonly [number, number])[]) => `C${points.map((p) => `${n(p[0])} ${n(p[1])}`).join(" ")}`;

  const ne = quarter(1, -1);
  const se = quarter(1, 1);
  const sw = quarter(-1, 1);
  const nw = quarter(-1, -1);
  return `M${n(ne.P[0])} ${n(ne.P[1])}${to(ne.a, ne.b, ne.Q)}${to(se.b, se.a, se.P)}${to(sw.a, sw.b, sw.Q)}${to(nw.b, nw.a, nw.P)}Z`;
}

/** A card is two rows of dots, all joined. */
export function cardLoop(index: number, count: number): string {
  const cols = count / 2;
  const x = index % cols;
  const y = Math.floor(index / cols);
  return loopRound(x, y, (dx, dy) => x + dx >= 0 && x + dx < cols && y + dy >= 0 && y + dy < 2);
}
