"use client";

import type { OrbMood } from "@/data/landing";

interface OrbAvatarProps {
  size?: number;
  mood?: OrbMood;
  blinking?: boolean;
  gaze?: { x: number; y: number };
  className?: string;
}

export function OrbAvatar({
  size = 148,
  mood = "neutral",
  blinking = false,
  gaze = { x: 0, y: 0 },
  className = "",
}: OrbAvatarProps) {
  const scale = size / 148;

  return (
    <div
      className={`relative select-none shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className={`w-full h-full rounded-full relative transition-all duration-300 ${
          mood === "error" ? "orb-sphere-error" : "orb-sphere"
        }`}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `scale(${scale})`,
          }}
        >
          <div
            className={`orb-eyes flex items-center justify-center gap-6 pt-2.5 transition-transform duration-150 ${
              mood !== "neutral" ? `mood-${mood}` : ""
            } ${blinking ? "blink" : ""}`}
            style={{
              transform: `translate(${gaze.x}px, ${gaze.y}px)`,
            }}
          >
            <div className="orb-eye" />
            <div className="orb-eye" />
          </div>
        </div>
      </div>
    </div>
  );
}
