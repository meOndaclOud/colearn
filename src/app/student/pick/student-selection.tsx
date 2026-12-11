"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { Check, MoveUpRight, Sparkles } from "lucide-react";
import { pickStudent } from "@/actions/auth";
import { StudentAvatar } from "@/components/student/student-avatar";
import type { StudentAvatarResolution } from "@/lib/student-avatar-resolver";
import styles from "./pick.module.css";

type StudentChoice = { id: string; name: string; color: string; avatar: StudentAvatarResolution };
const identityAccents: Record<string, string> = { indigo: "#7da6ff", blue: "#57b5ff", violet: "#ae8cff", purple: "#bb83fa", pink: "#fa8bca", teal: "#57d7c0", green: "#80d58e", amber: "#ffbe62", orange: "#ff9a63", rose: "#ff8292" };

export function StudentSelection({ students }: { students: StudentChoice[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className={styles.stationGrid}>
      {students.map((student, i) => {
        const isSelected = selected === student.id;
        return (
          <form key={student.id} action={pickStudent.bind(null, student.id)} onSubmit={() => setSelected(student.id)} className={styles.stationForm} style={{ animationDelay: `${Math.min(i * 45, 450)}ms` }}>
            <button type="submit" className={`${styles.station} ${isSelected ? styles.stationSelected : ""}`} style={{ "--student-accent": identityAccents[student.color] ?? "#7da6ff" } as CSSProperties} disabled={selected !== null} aria-label={`Choose ${student.name}`} aria-busy={isSelected}>
              <span className={styles.avatarHalo}>
                <span className={styles.avatarOrbit} />
                <span className={styles.avatarFrame}><StudentAvatar avatar={student.avatar} name={student.name} /></span>
                <span className={styles.avatarSpark} aria-hidden="true"><Sparkles /></span>
              </span>
              <span className={styles.stationName}>{student.name}</span>
              <span className={styles.stationHint}>{isSelected ? <><Check aria-hidden="true" />Opening your space…</> : <>Enter your space <MoveUpRight aria-hidden="true" /></>}</span>
            </button>
          </form>
        );
      })}
    </div>
  );
}
