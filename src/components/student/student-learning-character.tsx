"use client";

import { useEffect, useState } from "react";
import type { StudentAvatarType } from "@/lib/student-avatar-config";

type Pose = "idle" | "idle-alt" | "blink" | "wave-a" | "wave-b";
const POSES: readonly Pose[] = ["idle", "idle-alt", "blink", "wave-a", "wave-b"];

function assetPath(character: StudentAvatarType, pose: Pose) {
  return `/avatars/learning/student-${character}-${pose}.png`;
}

export function StudentLearningCharacter({ character, name }: { character: StudentAvatarType; name: string }) {
  const [pose, setPose] = useState<Pose>("idle");

  useEffect(() => {
    const preloaded = POSES.map((frame) => {
      const image = new window.Image();
      image.src = assetPath(character, frame);
      return image;
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    let active = true;
    const later = (callback: () => void, delay: number) => {
      timer = window.setTimeout(() => { if (active) callback(); }, delay);
    };
    const greet = (then: () => void) => {
      const frames: Pose[] = ["wave-a", "wave-b", "wave-a", "wave-b"];
      let frame = 0;
      const next = () => {
        if (frame >= frames.length) { setPose("idle"); then(); return; }
        setPose(frames[frame++]);
        later(next, 360);
      };
      next();
    };
    let idleBeat = 0;
    const idle = () => {
      const blink = idleBeat % 4 === 3;
      idleBeat++;
      setPose(blink ? "blink" : "idle-alt");
      later(() => {
        setPose("idle");
        later(idle, blink ? 3800 : 1700);
      }, blink ? 150 : 520);
    };

    const assetsReady = Promise.all(preloaded.map((image) => new Promise<void>((resolve) => {
      if (image.complete) { resolve(); return; }
      image.addEventListener("load", () => resolve(), { once: true });
      image.addEventListener("error", () => resolve(), { once: true });
    })));
    void assetsReady.then(() => { if (active) later(() => greet(() => later(idle, 2400)), 550); });
    return () => { active = false; window.clearTimeout(timer); preloaded.forEach((image) => { image.onload = null; }); };
  }, [character]);

  return (
    <div className="student-learning-character" role="img" aria-label={`${name}'s learning character`}>
      <img className="student-learning-character-frame" src={assetPath(character, pose)} width={640} height={960} alt="" aria-hidden="true" draggable={false} />
    </div>
  );
}
