// Shift roster with overtime guardrails.

export type Shift = {
  staffId: string;
  name: string;
  role: "chef" | "server" | "host" | "bar";
  date: string; // YYYY-MM-DD
  startHour: number;
  hours: number;
};

export const MAX_HOURS_PER_WEEK = 48;

export function weeklyHours(shifts: Shift[], staffId: string, weekStartISO: string): number {
  const start = Date.parse(weekStartISO);
  return shifts
    .filter((s) => s.staffId === staffId && Date.parse(s.date) >= start && Date.parse(s.date) < start + 7 * 86400000)
    .reduce((sum, s) => sum + s.hours, 0);
}

export function assignShift(shifts: Shift[], candidate: Shift): { ok: boolean; reason?: string } {
  if (candidate.hours <= 0) return { ok: false, reason: "shift must have positive hours" };
  const monday = new Date(candidate.date);
  const day = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - day);
  const weekStart = monday.toISOString().slice(0, 10);
  const already = weeklyHours(shifts, candidate.staffId, weekStart);
  if (already + candidate.hours > MAX_HOURS_PER_WEEK) {
    return { ok: false, reason: `weekly cap exceeded (${already}h booked, cap ${MAX_HOURS_PER_WEEK}h)` };
  }
  const clash = shifts.some(
    (s) => s.staffId === candidate.staffId && s.date === candidate.date && s.startHour < candidate.startHour + candidate.hours && candidate.startHour < s.startHour + s.hours,
  );
  if (clash) return { ok: false, reason: "overlaps an existing shift" };
  return { ok: true };
}
