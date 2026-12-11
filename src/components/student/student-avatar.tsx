"use client";

import { useState } from "react";
import Image from "next/image";
import type { StudentAvatarResolution } from "@/lib/student-avatar-resolver";

const CHARACTER_ASSETS = {
  boy: "/avatars/student-boy.png",
  girl: "/avatars/student-girl.png",
} as const;

export function StudentAvatar({
  avatar,
  name,
  size = "station",
  mode = "profile",
}: {
  avatar: StudentAvatarResolution;
  name: string;
  size?: "station" | "hero" | "sidebar" | "fullbody";
  mode?: "profile" | "learning";
}) {
  const [failed, setFailed] = useState(false);
  const src = mode === "profile" ? avatar.personalAvatarUrl || CHARACTER_ASSETS[avatar.learningCharacter] : CHARACTER_ASSETS[avatar.learningCharacter];

  return (
    <Image
      width={512}
      height={768}
      sizes={size === "fullbody" ? "(max-width: 768px) 40vw, 280px" : size === "station" ? "80px" : "48px"}
      className={`student-avatar student-avatar-${size}`}
      src={failed ? CHARACTER_ASSETS[avatar.learningCharacter] : src}
      alt={mode === "learning" ? `${name}'s learning character` : `${name}'s avatar`}
      onError={() => {
        if (!failed && process.env.NODE_ENV !== "production") console.error(`[CoLearn] Avatar image failed to load for ${name}: ${src}`);
        setFailed(true);
      }}
    />
  );
}
