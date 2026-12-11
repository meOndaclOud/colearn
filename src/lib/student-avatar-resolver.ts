import "server-only";
import { resolveStudentAvatarType, type StudentAvatarType } from "./student-avatar-config";

export type StudentAvatarResolution = {
  personalAvatarUrl: string | null;
  learningCharacter: StudentAvatarType;
};

/** Keep private uploaded profile art separate from the reusable learning art. */
export function resolveStudentAvatar(
  student: { id: string; full_name: string },
  personalAvatarUrl: string | null,
): StudentAvatarResolution {
  return {
    personalAvatarUrl,
    learningCharacter: resolveStudentAvatarType(student.id, student.full_name),
  };
}
