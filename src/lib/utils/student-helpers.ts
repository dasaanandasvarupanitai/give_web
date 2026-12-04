import type { Enrollment } from "@/lib/models/enrollment";
import type { User } from "@/lib/models/user";

/**
 * Returns the student's display name, prioritizing initiation (diksha) name,
 * then certificate name, then account name.
 */
export function getStudentDisplayName(
    enrollment: Enrollment,
    student?: Pick<User, "name"> | null
): string {
    return (
        enrollment.dikshaName?.trim() ||
        enrollment.studentName?.trim() ||
        student?.name?.trim() ||
        ""
    );
}

/**
 * Case-insensitive A-Z comparator for student entries using prioritized display name.
 */
export function compareStudentsByName(
    a: { enrollment: Enrollment; student?: Pick<User, "name"> | null },
    b: { enrollment: Enrollment; student?: Pick<User, "name"> | null }
): number {
    const nameA = getStudentDisplayName(a.enrollment, a.student);
    const nameB = getStudentDisplayName(b.enrollment, b.student);
    const diff = nameA.localeCompare(nameB, undefined, { sensitivity: "base" });
    if (diff !== 0) return diff;
    return nameA.localeCompare(nameB);
}
