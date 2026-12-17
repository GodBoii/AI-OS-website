import { useId } from "react";
import { type Role } from "./roles";

const shapes: Record<Role["name"], string> = {
  Aetheria:
    "M150 48 Q166 48 177 88 Q186 114 213 123 Q252 134 252 150 Q252 166 213 177 Q186 186 177 213 Q166 252 150 252 Q134 252 123 213 Q114 186 87 177 Q48 166 48 150 Q48 134 87 123 Q114 114 123 87 Q134 48 150 48",
  Writer:
    "M85 80H215Q245 80 245 112V185Q245 217 215 217H118L81 242L84 217Q55 216 55 185V112Q55 80 85 80",
  Organizer:
    "M55 99Q55 73 83 73H121L145 96H218Q245 96 245 125V196Q245 225 217 225H85Q55 225 55 196Z",
  Coder:
    "M88 80H212Q245 80 245 113V187Q245 220 212 220H88Q55 220 55 187V113Q55 80 88 80",
  Operator: "M150 50C241 50 230 250 150 250C70 250 59 50 150 50",
};

export default function JellyFallback({ role }: { role: Role }) {
  const id = useId();
  return (
    <svg viewBox="0 0 300 300" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx=".48" cy=".39" r=".65">
          {["0%", "61%", "80%", "92%", "100%"].map((offset, i) => (
            <stop
              key={offset}
              offset={offset}
              stopColor={
                [
                  "#ffffff77",
                  "#ffffff00",
                  "#7a102727",
                  "#ffffffb0",
                  "#ffffff30",
                ][i]
              }
            />
          ))}
        </radialGradient>
      </defs>
      <g fill={role.color} stroke="#fff8">
        <path d={shapes[role.name]} />
        <path d={shapes[role.name]} fill={"url(#" + id + ")"} />
        <circle cx="56" cy="70" r="7" />
        <circle cx="237" cy="229" r="4" />
        <circle cx="70" cy="240" r="10" />
      </g>
      {role.name === "Aetheria" && (
        <ellipse
          cx="150"
          cy="150"
          rx="120"
          ry="42"
          transform="rotate(-27 150 150)"
          fill="none"
          stroke="#fff0b1"
          strokeWidth="3"
        />
      )}
      {role.name === "Coder" && (
        <path
          d="M100 130L80 150L100 170M200 130L220 150L200 170"
          fill="none"
          stroke="white"
          strokeWidth="9"
          strokeLinecap="round"
        />
      )}
      {role.name === "Operator" && (
        <rect x="145" y="76" width="10" height="30" rx="5" fill="#421426" />
      )}
      {[132, 168].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="150" rx="7" ry="10" fill="#301522" />
          <circle cx={x - 2} cy="146" r="2.5" fill="white" />
        </g>
      ))}
      <path
        d="M144 157Q150 165 156 157"
        fill="none"
        stroke="#301522"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
