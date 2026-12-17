import { memo, useId } from "react";
import { star, type Role } from "./roles";
import { molds } from "./molds";

function JellyFallback({ role }: { role: Role }) {
  const id = useId().replace(/:/g, "");
  const {
    parts,
    eyes: [x, y, s],
    tilt,
  } = molds[role.name];
  return (
    <svg viewBox="-42 -42 284 284" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx=".42" cy=".38" r=".69">
          <stop stopColor="white" stopOpacity=".35" />
          <stop offset=".55" stopColor={role.color} stopOpacity="0" />
          <stop offset=".8" stopColor="#30113e" stopOpacity=".21" />
          <stop offset=".95" stopColor="white" stopOpacity=".44" />
          <stop offset="1" stopColor={role.color} />
        </radialGradient>
        <linearGradient id={id + "shine"} x2=".25" y2="1">
          <stop stopColor="white" stopOpacity=".85" />
          <stop offset=".32" stopColor="white" stopOpacity="0" />
          <stop offset=".8" stopColor="white" stopOpacity=".09" />
          <stop offset="1" stopColor="white" stopOpacity=".65" />
        </linearGradient>
      </defs>
      <image
        key={role.name}
        data-miniature={role.name}
        x="-42"
        y="-42"
        width="284"
        height="284"
      />
      <g transform={`rotate(${tilt} 100 100)`}>
        {parts.map((d, i) => (
          <g key={i}>
            <path
              d={d}
              fill={role.color}
              stroke={role.color}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d={d}
              fill={"url(#" + id + ")"}
              stroke={"url(#" + id + "shine)"}
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {role === star && (
          <ellipse
            cx="100"
            cy="100"
            rx="117"
            ry="37"
            transform="rotate(-22 100 100)"
            stroke="#efe4ff"
            strokeWidth="3"
            fill="none"
          />
        )}
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          {[-16, 16].map((px) => (
            <g key={px}>
              <ellipse cx={px} rx="6.5" ry="9" fill="#241436" />
              <circle cx={px - 2} cy="-4" r="2.6" fill="white" />
              <circle cx={px + 2} cy="4" r="1.2" fill="white" />
            </g>
          ))}
          <path
            d="M-5 6Q0 12 5 6"
            stroke="#261436"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
export default memo(JellyFallback);
