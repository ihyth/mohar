/** Turns a flat shape into a heap of powder: a ragged edge, with dark and light specks all through it. */
export function Grain({ id }: { id: string }) {
  return (
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="heap" />
      <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9" result="m" />
      <feColorMatrix in="m" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.7 0 0 0 -.84" />
      <feComposite in2="heap" operator="in" result="dark" />
      <feColorMatrix in="m" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 1.9 0 0 -.98" />
      <feComposite in2="heap" operator="in" result="light" />
      <feMerge>
        <feMergeNode in="heap" />
        <feMergeNode in="dark" />
        <feMergeNode in="light" />
      </feMerge>
    </filter>
  );
}
