import { Card } from "@/components/ui/card";
import { Detail, Rich } from "./bits";
import { ResourceLinks } from "./resource-links";
import type { Challenge, Resource } from "@/lib/types";
import { LearningWorldArt } from "@/components/student/learning-world-art";

export function ChallengeBrief({ c, resources, studentView = false }: { c: Challenge; resources: Resource[]; studentView?: boolean }) {
  return (
    <Card className="mission-brief space-y-5">
      {studentView && <><div className="mission-cover-art"><LearningWorldArt variant="missions" /></div><p className="mission-kicker text-[10px] font-bold uppercase tracking-[.16em]">Mission briefing</p></>}
      <div className="mission-details">
        {c.description && <div className="mission-detail mission-detail-wide"><Detail label={studentView ? "Challenge overview" : "What this is about"}>{c.description}</Detail></div>}
        {c.objective && <div className="mission-detail"><Detail label={studentView ? "Your mission" : "Learning objective"}>{c.objective}</Detail></div>}
        {c.required_resources && <div className="mission-detail"><Detail label="What you need">{c.required_resources}</Detail></div>}
        {c.expected_outcome && <div className="mission-detail"><Detail label={studentView ? "What you will create" : "Expected outcome"}>{c.expected_outcome}</Detail></div>}
        {c.submission_requirements && <div className="mission-detail"><Detail label="What to submit">{c.submission_requirements}</Detail></div>}
      </div>
      <section className="mission-instructions" aria-labelledby="challenge-instructions">
        <h3 id="challenge-instructions" className="mb-2 font-semibold"><span className="mission-number" aria-hidden="true">01</span>{studentView ? "Mission instructions" : "Your instructions"}</h3>
        {c.instructions ? <Rich html={c.instructions} /> : <p className="text-sm text-muted">Your teacher hasn’t added specific instructions. Use the goal and submission details below to guide your work.</p>}
      </section>
      {resources.length > 0 && <section className="mission-resources" aria-labelledby="mission-resources-title"><h3 id="mission-resources-title" className="mb-3 text-xs font-bold uppercase tracking-[.12em] text-muted">Learning resources</h3><ResourceLinks items={resources} /></section>}
    </Card>
  );
}
