import "server-only";

export type StudentAvatarType = "boy" | "girl";

/**
 * Temporary normalized-name assignment for the explicitly classified current
 * class. The student table has no gender field and the live roster could not
 * be queried from this environment to associate these names with UUIDs.
 * Replace with UUID assignments when that roster can be read. Per the supplied
 * teacher classification, every other student in this class is a boy.
 */
const GIRL_STUDENT_NAMES = new Set([
  "grace", "maya", "mary", "sweety", "tesla", "dardar", "erik", "elsa",
]);

export function normalizeStudentName(name: string) {
  return name.normalize("NFKC").replace(/\s+/g, "").toLocaleLowerCase("en");
}

export function resolveStudentAvatarType(_studentId: string, studentName: string): StudentAvatarType {
  return GIRL_STUDENT_NAMES.has(normalizeStudentName(studentName)) ? "girl" : "boy";
}
