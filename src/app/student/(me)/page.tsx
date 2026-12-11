import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Clock, Code2, FolderCheck, ListChecks, MessageSquare, Sparkles, Trophy } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { must } from "@/lib/data";
import { lessonState, totals } from "@/lib/stats";
import { fmtDate, fmtDateTime, pct } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge, Empty, ProgressBar, StatusBadge } from "@/components/shared/bits";
import type { Feedback, Progress } from "@/lib/types";
import { StartLesson } from "@/components/student/controls";
import { resolveStudentAvatar } from "@/lib/student-avatar-resolver";
import { StudentLearningCharacter } from "@/components/student/student-learning-character";

export const metadata = { title: "Today" };

export default async function Today() {
  const { db, student, today, timezone } = await requireStudent();
  const [pr, ch, fb, subjects] = await Promise.all([
    db.from("assignment_progress").select("*").eq("student_id", student.id).lte("scheduled_date", today).order("scheduled_date", { ascending: false }).limit(60),
    db.from("challenge_assignments").select("id, status, deadline, challenges(title, category)").eq("student_id", student.id).neq("status", "completed").order("deadline", { nullsFirst: false }),
    db.from("teacher_feedback").select("*").eq("student_id", student.id).order("created_at", { ascending: false }).limit(4),
    db.from("subjects").select("id, name"),
  ]);
  const all = must<Progress[]>(pr);
  const todays = all.filter((r) => r.scheduled_date === today);
  const unfinished = all.filter((r) => r.scheduled_date < today && r.completed < r.total).slice(0, 4);
  const intros = todays.length ? must<{ id: string; introduction: string; objectives: string }[]>(await db.from("lessons").select("id, introduction, objectives").in("id", todays.map((r) => r.lesson_id))) : [];
  const challenges = must<{ id: string; status: string; deadline: string | null; challenges: { title: string; category: string } }[]>(ch as never);
  const feedback = must<Feedback[]>(fb);
  const names = Object.fromEntries(must<{ id: string; name: string }[]>(subjects).map((s) => [s.id, s.name]));
  const t = totals(todays);
  const done = pct(t.completed, t.total);
  // first unfinished activity of today's lessons, in lesson order
  const open = todays.filter((r) => r.completed < r.total);
  let next: { title: string; lesson: string; href: string; minutes: number }[] = [];
  if (open.length) {
    const [acts, recs] = await Promise.all([
      db.from("activities").select("id, lesson_id, title, estimated_minutes, position").in("lesson_id", open.map((r) => r.lesson_id)).order("position"),
      db.from("progress_records").select("assignment_id, activity_id, status").in("assignment_id", open.map((r) => r.assignment_id)),
    ]);
    const done_ = new Set(must<{ assignment_id: string; activity_id: string; status: string }[]>(recs).filter((p) => p.status === "completed" || p.status === "awaiting_review").map((p) => p.assignment_id + p.activity_id));
    next = open.flatMap((r) => must<{ id: string; lesson_id: string; title: string; estimated_minutes: number }[]>(acts)
      .filter((x) => x.lesson_id === r.lesson_id && !done_.has(r.assignment_id + x.id))
      .map((x) => ({ title: x.title, lesson: r.title, minutes: x.estimated_minutes, href: `/student/lessons/${r.assignment_id}` }))).slice(0, 4);
  }
  const plain = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").trim();

  return (
    <>
      <section aria-label="Today's learning overview" className="student-world-hero mb-8">
        <div className="student-world-intro">
          <div className="student-identity"><div><p className="student-eyebrow">{fmtDate(today, "EEEE · d MMMM yyyy")}</p><h1>Welcome back, {student.full_name.split(" ")[0]}.</h1><p>{t.total ? "Your learning world is ready. Choose a mission and pick up where you left off." : "Your next learning steps will show up here."}</p></div></div>
          <div className="student-today-progress"><div><span className="text-sm font-semibold">Today&apos;s learning</span><span className="text-sm font-semibold tabular-nums">{t.completed}<span className="student-progress-total"> / {t.total}</span></span></div><ProgressBar value={done} label="Today's progress" /><span className="student-progress-caption">{t.total ? `${done}% complete` : "No lessons assigned for today"}</span></div>
          {t.total > 0 && done === 100 && <Badge tone="teal" className="student-complete-badge"><Sparkles className="size-3.5" />All done today</Badge>}
        </div>
        <div className="student-world-visual" aria-label="Your student avatar"><StudentLearningCharacter character={resolveStudentAvatar(student, null).learningCharacter} name={student.full_name} /></div>
      </section>

      <section className="student-lessons-section" aria-labelledby="today-lessons-title">
      <div className="student-section-heading"><div><p className="student-eyebrow">Your learning plan</p><h2 id="today-lessons-title">Today&apos;s lessons</h2><p>Choose a mission and make your next move.</p></div><span className="student-section-count">{todays.length} {todays.length === 1 ? "lesson" : "lessons"}</span></div>
      {!todays.length ? <div className="student-empty-state"><span><BookOpen /></span><div><h3>Nothing assigned for today</h3><p>Take a look at your challenges or projects while you wait for your next lesson.</p></div><Link href="/student/challenges">Explore challenges <ArrowRight /></Link></div> : (
        <div className="grid gap-4 md:grid-cols-2">
          {todays.map((r, index) => {
            const l = intros.find((x) => x.id === r.lesson_id);
            const state = lessonState(r);
            return (
              <Card key={r.assignment_id} className={`student-mission-card mission-card-tone-${index % 3}`}>
                <div className={`student-mission-art mission-art-${index % 3}`}><span className="mission-art-subject">{r.subject_id ? names[r.subject_id] : "Learning mission"}</span><span className="mission-art-symbol">{index % 2 ? <Code2 /> : <BookOpen />}</span></div>
                <div className="student-mission-meta">{r.subject_id ? <Badge tone="blue">{names[r.subject_id]}</Badge> : <span className="student-meta-label">Learning mission</span>}<StatusBadge status={state} /></div>
                <h3>{r.title}</h3>
                {l?.introduction && <p className="student-mission-description">{plain(l.introduction)}</p>}
                {l?.objectives && <p className="student-mission-goal"><b>Mission goal</b><span>{l.objectives}</span></p>}
                <p className="student-mission-details"><span><Clock />{r.duration_minutes} min</span><span><ListChecks />{r.activity_total ? `${r.activity_total} activities` : "Instructions only"}</span><span>{fmtDate(r.scheduled_date, "d MMM")}</span></p>
                <div className="student-mission-progress"><ProgressBar value={pct(r.completed, r.total)} label={`${r.title} progress`} /><span>{pct(r.completed, r.total)}%</span></div>
                {state === "not_started" ? <StartLesson assignmentId={r.assignment_id} /> : <Button asChild className="student-primary-action"><Link href={`/student/lessons/${r.assignment_id}`}>{state === "completed" ? "Review lesson" : "Continue learning"}<ArrowRight /></Link></Button>}
              </Card>);
          })}
        </div>
      )}
      </section>

      <section className="mt-7" aria-labelledby="explore-learning">
        <div className="student-section-heading"><div><p className="student-eyebrow">Beyond today</p><h2 id="explore-learning">Explore your world</h2><p>Step into another corner of Co-Learn.</p></div></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { href: "/student/challenges", title: "Challenge Zone", text: "Explore your assigned missions.", Icon: Trophy, art: "challenge" },
            { href: "/student/projects", title: "Creative Studio", text: "Find your project instructions and work.", Icon: FolderCheck, art: "studio" },
            { href: "/student/progress", title: "Learning Journey", text: "Look back at the steps you have taken.", Icon: BarChart3, art: "journey" },
          ].map(({ href, title, text, Icon, art }) => <Link href={href} key={href} className={`world-destination-link group destination-${art}`}>
            <span className={`world-destination-art destination-art-${art}`} aria-hidden="true"><Icon /></span><span className="world-destination-copy"><span className="world-destination-title">{title}</span><span className="world-destination-description">{text}</span><span className="world-destination-cta">Enter destination <ArrowRight /></span></span>
          </Link>)}
        </div>
      </section>

      {next.length > 0 && (
        <><h2 className="mb-3 mt-7 text-lg font-semibold">Up next</h2>
          <ol className="space-y-2">{next.map((n, i) => (
            <li key={i}><Link href={n.href} className="block"><Card className="flex items-center justify-between gap-3 p-3 hover:border-brand">
              <span className="text-sm font-medium">{n.title}<span className="ml-2 text-xs font-normal text-muted">{n.lesson}</span></span><span className="whitespace-nowrap text-xs text-muted">{n.minutes} min</span></Card></Link></li>))}</ol></>
      )}

      {unfinished.length > 0 && (
        <><h2 className="mb-3 mt-7 text-lg font-semibold">Still to finish</h2>
          <div className="space-y-2">{unfinished.map((r) => (
            <Link key={r.assignment_id} href={`/student/lessons/${r.assignment_id}`} className="block"><Card className="flex items-center justify-between gap-3 p-3 hover:border-brand">
              <span className="text-sm font-medium">{r.title}<span className="ml-2 text-xs font-normal text-muted">{fmtDate(r.scheduled_date, "EEE d MMM")}</span></span><span className="text-xs text-muted">{r.completed}/{r.total}</span></Card></Link>))}</div></>
      )}

      <div className="mt-7 grid gap-4 lg:grid-cols-2">
        <Card><CardTitle className="mb-3">Active challenges</CardTitle>
          {challenges.length ? <ul className="space-y-2">{challenges.slice(0, 5).map((c) => (
            <li key={c.id}><Link href={`/student/challenges/${c.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-line p-3 hover:border-brand">
              <span className="text-sm"><span className="block font-medium">{c.challenges.title}</span><span className="text-xs text-muted">{c.deadline ? `Due ${fmtDate(c.deadline, "EEE d MMM")}${c.deadline < today ? " (overdue)" : ""}` : c.challenges.category}</span></span><StatusBadge status={c.status} /></Link></li>))}</ul>
            : <Empty icon={Trophy} title="No open challenges" />}
        </Card>
        <Card><CardTitle className="mb-3">From your teacher</CardTitle>
          {feedback.length ? <ul className="space-y-2">{feedback.map((f) => (
            <li key={f.id} className="rounded-xl bg-teal-soft p-3 text-sm">{f.kind === "achievement" && <Badge tone="amber" className="mr-2">Achievement</Badge>}{f.body}<span className="mt-1 block text-xs text-muted">{fmtDateTime(f.created_at, timezone)}</span></li>))}</ul>
            : <Empty icon={MessageSquare} title="No feedback yet" />}
        </Card>
      </div>
    </>
  );
}
