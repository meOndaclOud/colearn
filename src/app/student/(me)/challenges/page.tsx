import Link from "next/link";
import { ArrowRight, CalendarDays, Code2, Compass, Trophy } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { must } from "@/lib/data";
import { STATUS } from "@/lib/constants";
import { fmtDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge, Empty, PageHeader } from "@/components/shared/bits";
import type { Challenge, ChallengeAssignment } from "@/lib/types";
import { resolveStudentAvatar } from "@/lib/student-avatar-resolver";
import { StudentLearningCharacter } from "@/components/student/student-learning-character";

export const metadata = { title: "Challenges" };

function challengeArtKind(category: string) {
  const value = category.toLowerCase();
  if (/art|design|creative|craft|story|music/.test(value)) return "creative";
  if (/build|construct|engineer|maker|robot|stem|science|tech|code|comput/.test(value)) return "technology";
  return "explore";
}

export default async function MyChallenges() {
  const { db, student, today } = await requireStudent();
  const rows = must<(ChallengeAssignment & { challenges: Challenge })[]>(await db.from("challenge_assignments").select("*, challenges(*)").eq("student_id", student.id).order("created_at", { ascending: false }));
  const featured = rows[0];
  const categories = rows.reduce<Record<string, number>>((acc, row) => { acc[row.challenges.category] = (acc[row.challenges.category] ?? 0) + 1; return acc; }, {});
  return (
    <div className="student-challenge-page">
      <PageHeader title="Challenge Zone" subtitle="Your mission board for trying ideas, making things and exploring what you can do." />
      <section className="mission-board-hero" aria-label="Challenge mission board">
        <div className="mission-board-copy"><p className="student-eyebrow">Mission control</p><h2>Ready for your next challenge?</h2><p>{rows.length ? `${rows.length} assigned ${rows.length === 1 ? "mission" : "missions"} are waiting in your zone.` : "New missions will appear here when your teacher assigns them."}</p><div className="mission-board-stats"><span><Trophy />{rows.length} assigned</span><span><Compass />{Object.keys(categories).length} {Object.keys(categories).length === 1 ? "category" : "categories"}</span></div></div>
        <div className="mission-board-character-panel" aria-label="Your student avatar"><StudentLearningCharacter character={resolveStudentAvatar(student, null).learningCharacter} name={student.full_name} /></div>
      </section>

      {Object.keys(categories).length > 0 && <div className="challenge-category-row" aria-label="Challenge categories">{Object.entries(categories).map(([category, count]) => <span key={category} className="challenge-category-chip"><span />{category}<b>{count}</b></span>)}</div>}

      {!featured ? <div className="student-empty-state challenge-empty"><span><Trophy /></span><div><h3>Your mission board is clear</h3><p>When a challenge is assigned, its goal, deadline and submission details will appear here.</p></div></div> : (
        <>
          <div className="student-section-heading challenge-section-heading"><div><p className="student-eyebrow">Your assignments</p><h2>Explore your missions</h2></div></div>
          <div className="challenge-featured-grid">
            {rows.map((a, index) => {
              const overdue = Boolean(a.deadline && a.deadline < today && a.status !== "completed");
              const isFeatured = index === 0;
              return (
                <Link key={a.id} href={`/student/challenges/${a.id}`} className={`challenge-mission-link ${isFeatured ? "challenge-mission-featured" : ""}`}>
                  <Card className={`challenge-mission-card challenge-mission-tone-${index % 3}`}>
                    <div className={`challenge-mission-art challenge-art-${index % 4}`} data-art={challengeArtKind(a.challenges.category)} aria-hidden="true"><span className="challenge-art-orbit" /><span className="challenge-art-icon">{index % 2 ? <Compass /> : <Code2 />}</span><span className="challenge-art-index">{String(index + 1).padStart(2, "0")}</span></div>
                    <div className="challenge-mission-body">
                      <div className="challenge-card-meta"><Badge tone="blue">{a.challenges.category}</Badge><Badge>{a.challenges.difficulty}</Badge><Badge tone="blue">{STATUS[a.status]?.label ?? a.status}</Badge></div>
                      <h2>{a.challenges.title}</h2>
                      <p className="challenge-description">{a.challenges.description || "Open this mission to see your goal, instructions and resources."}</p>
                      <div className="challenge-card-footer"><span className={overdue ? "challenge-deadline is-overdue" : "challenge-deadline"}><CalendarDays />{a.deadline ? `${overdue ? "Overdue · " : "Due "}${fmtDate(a.deadline, "d MMM")}` : "No due date"}</span><span className="challenge-open">View mission <ArrowRight /></span></div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
