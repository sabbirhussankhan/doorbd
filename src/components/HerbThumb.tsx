import React from "react";

interface HerbThumbProps {
  sheet: "s1" | "s2";
  quad: "q-tl" | "q-tr" | "q-bl" | "q-br";
}

export function HerbThumb({ sheet, quad }: HerbThumbProps) {
  const src =
    sheet === "s1"
      ? "url('./images/herbs-sheet-1.webp')"
      : "url('./images/herbs-sheet-2.webp')";
  return (
    <i
      aria-hidden="true"
      className={`sheet-crop ${quad}`}
      style={{ backgroundImage: src }}
    />
  );
}
