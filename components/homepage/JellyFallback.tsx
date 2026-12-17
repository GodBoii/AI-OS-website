import { memo } from "react";
import { forms, type Role } from "./roles";

// Five columns of 280px renders baked from the same 3D molds as the scene.
function JellyFallback({ role }: { role: Role }) {
  const i = forms.indexOf(role);
  return (
    <span
      aria-hidden="true"
      className="jelly-pose"
      style={{
        backgroundPosition: `${(i % 5) * 25}% ${(Math.floor(i / 5) * 100) / 3}%`,
      }}
    />
  );
}
export default memo(JellyFallback);
