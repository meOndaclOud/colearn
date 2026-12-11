import { cn } from "@/lib/utils";

type CoLearnLogoProps = {
  className?: string;
  mode?: "student" | "teacher";
  tagline?: string;
  tone?: "light" | "dark";
  variant?: "standard" | "colearn";
};

/** Shared Co-Learn wordmark with a compact, integrated C+O mark variant. */
export function CoLearnLogo({ className, mode, tagline, tone = "light", variant = "standard" }: CoLearnLogoProps) {
  return (
    <span className={cn("colearn-logo", `colearn-logo-${tone}`, variant === "colearn" && "colearn-logo-co", className)}>
      <svg className="colearn-logo-mark" viewBox="0 0 64 54" aria-hidden="true" fill="none">
        {variant === "colearn" ? <>
          <path className="colearn-logo-c" d="M38.5 12.7A19.2 19.2 0 1 0 38.5 41.3" />
          <circle className="colearn-logo-o" cx="27" cy="27" r="10.2" />
        </> : <path d="M20.4 6.8 49.1 17.4c6.1 2.3 7 8.1 2.1 12.3L24.4 50.1c-5.1 4.4-11.8 1.5-13.1-5.1L5.7 18.8C4.3 12.2 13.4 4.2 20.4 6.8Z" />}
      </svg>
      <span className="colearn-logo-word">{variant === "colearn" ? "Co-Learn" : "C-LEARN"}</span>
      {mode && <span className="colearn-logo-mode">{mode}</span>}
      {tagline && <span className="colearn-logo-tagline">{tagline}</span>}
    </span>
  );
}
