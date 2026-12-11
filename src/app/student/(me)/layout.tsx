import { requireStudent } from "@/lib/auth";
import { Shell } from "@/components/shared/shell";
import { signedAvatars } from "@/lib/data";
import { resolveStudentAvatar } from "@/lib/student-avatar-resolver";

export const metadata = { title: { default: "Student Portal · Co-Learn", template: "%s · Co-Learn" } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { db, student } = await requireStudent();
  const signed = await signedAvatars(db, [student.avatar_path]);
  const studentAvatar = resolveStudentAvatar(student, student.avatar_path ? signed[student.avatar_path] ?? null : null);
  return <Shell mode="student" name={student.full_name} studentAvatar={studentAvatar}>{children}</Shell>;
}
