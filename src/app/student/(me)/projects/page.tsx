import { FolderCheck } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { clean, must, resourcesFor } from "@/lib/data";
import { fmtDate } from "@/lib/utils";
import { Card, CardTitle } from "@/components/ui/card";
import { Empty, PageHeader, Rich } from "@/components/shared/bits";
import { ResourceLinks } from "@/components/shared/resource-links";
import { SubmissionCard } from "@/components/shared/submission-card";
import { SubmitWork } from "@/components/student/controls";
import { LearningWorldArt } from "@/components/student/learning-world-art";
import type { Feedback, Submission } from "@/lib/types";

export const metadata = { title: "My Projects" };

function projectArtKind(title: string, instructions: string) {
  const value = `${title} ${instructions}`.toLowerCase();
  if (/paint|draw|art|design|story|music|craft|poster/.test(value)) return "creative";
  if (/code|robot|technology|app|digital|computer|science|circuit/.test(value)) return "technology";
  return "build";
}

export default async function MyProjects() {
  const { db, student, profile, timezone } = await requireStudent();
  const [pr, sr, fr] = await Promise.all([
    db.from("project_assignments").select("projects(id, title, instructions, due_date)").eq("student_id", student.id).order("created_at", { ascending: false }),
    db.from("submissions").select("*").eq("student_id", student.id).order("created_at", { ascending: false }),
    db.from("teacher_feedback").select("*").eq("student_id", student.id),
  ]);
  const projects = must<{ projects: { id: string; title: string; instructions: string; due_date: string | null } }[]>(pr as never).map((x) => x.projects);
  const subs = must<Submission[]>(sr), feedback = must<Feedback[]>(fr);
  const res = await resourcesFor(db, "project_id", projects.map((p) => p.id));
  const other = subs.filter((s) => !s.project_id);
  return (
    <div className="student-projects-page space-y-5">
      <PageHeader title="My projects" subtitle="Project instructions, documents and everything you have sent." />
      <section className="creative-studio-hero" aria-label="Creative studio">
        <div className="creative-studio-copy"><p className="student-eyebrow">Maker space</p><h2>Creative Studio</h2><p>{projects.length ? `${projects.length} project ${projects.length === 1 ? "brief is" : "briefs are"} ready to explore. Your instructions and resources are gathered below.` : "Project briefs, resources and submissions will appear here when assigned."}</p><span className="studio-status"><FolderCheck />{projects.length} assigned {projects.length === 1 ? "brief" : "briefs"}</span></div>
        <LearningWorldArt variant="studio" />
      </section>
      {!projects.length && <Empty icon={FolderCheck} title="No projects assigned yet" />}
      {projects.length > 0 && <div className="student-project-grid">{projects.map((p, i) => {
        const mine = subs.filter((s) => s.project_id === p.id);
        return (
          <Card key={p.id} className="student-project-card">
            <div className={`project-card-art project-art-${i % 3}`} data-art={projectArtKind(p.title, p.instructions)} aria-hidden="true"><span>{String(i + 1).padStart(2, "0")}</span></div>
            <div className="student-project-content">
              <p className="project-kicker">Project brief {i + 1}</p>
              <div className="student-project-title"><div><CardTitle className="text-xl">{p.title}</CardTitle>{p.due_date && <p className="project-deadline">Due {fmtDate(p.due_date, "EEEE d MMMM")}</p>}</div><span className="project-record-count">{mine.length} {mine.length === 1 ? "submission" : "submissions"}</span></div>
              <section className="project-mission-section"><h3>Your mission</h3><Rich html={clean(p.instructions)} /></section>
              {(res[p.id] ?? []).length > 0 && <section className="project-resource-section"><h3>Studio resources</h3><ResourceLinks items={res[p.id] ?? []} /></section>}
              {mine.length > 0 && <section className="project-submissions"><h3>Your creations</h3>{mine.map((s) => <SubmissionCard key={s.id} s={s} timezone={timezone} feedback={feedback} heading="Your submission" />)}</section>}
              <div className="project-submit"><h3>Submit your creation</h3>{!mine.some((s) => s.status === "submitted") && <SubmitWork type="project" target={p.id} folder={`${profile.teacher_id}/${student.id}`} label={mine.length ? "Submit again" : "Submit your work"} />}</div>
            </div>
          </Card>);
      })}</div>}
      {other.length > 0 && <><h2 className="pt-3 text-lg font-semibold">Lesson and challenge work</h2>{other.map((s) => <SubmissionCard key={s.id} s={s} timezone={timezone} feedback={feedback} />)}</>}
    </div>
  );
}
