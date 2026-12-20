import { useId } from "react";
import { Tumbler } from "./Tumbler";

type Props = {
  cafe: string;
  place: string;
  /** Visit date such as "20 Dec". Without one, the middle shows a tumbler. */
  date?: string;
};

/** The cafe's rubber stamp: name round the ring, visit date across the middle. */
export function RubberStamp({ cafe, place, date }: Props) {
  const id = useId();
  const [day, month] = date?.split(" ") ?? [];

  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      <defs>
        <path id={`${id}t`} d="M14.500 50a35.500 35.500 0 0 1 71 0" />
        <path id={`${id}b`} d="M7.500 50a42.500 42.500 0 0 0 85 0" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="50" cy="50" r="47.500" strokeWidth="3" />
        <circle cx="50" cy="50" r="31" strokeWidth="1.500" />
      </g>
      <g fontSize="10" fontWeight="700" textAnchor="middle" style={{ textTransform: "uppercase", fontStretch: "88%" }}>
        <text>
          <textPath href={`#${id}t`} startOffset="50%">{cafe}</textPath>
        </text>
        <text>
          <textPath href={`#${id}b`} startOffset="50%">{place}</textPath>
        </text>
      </g>
      {date ? (
        <g textAnchor="middle" fontWeight="800" style={{ textTransform: "uppercase", fontStretch: "80%" }}>
          <text x="50" y="54" fontSize="32">{day}</text>
          <text x="50" y="70" fontSize="17">{month}</text>
        </g>
      ) : (
        <Tumbler x={30} y={30} width={40} height={40} />
      )}
    </svg>
  );
}
