// Table inventory and reservation lifecycle for the dining room.
// Holds expire automatically so the host stand never chases ghost bookings.

export type TableInfo = {
  id: string;
  seats: number;
  zone: "window" | "main" | "patio" | "bar";
};

export type ReservationStatus = "held" | "confirmed" | "seated" | "cancelled" | "no_show";

export type Reservation = {
  id: string;
  guestName: string;
  phone: string;
  partySize: number;
  slot: string; // ISO local datetime of the seating slot
  tableId: string | null;
  status: ReservationStatus;
  notes?: string;
};

export const RESTAURANT_TABLES: TableInfo[] = [
  { id: "T1", seats: 2, zone: "window" },
  { id: "T2", seats: 2, zone: "bar" },
  { id: "T3", seats: 4, zone: "window" },
  { id: "T4", seats: 4, zone: "main" },
  { id: "T5", seats: 4, zone: "patio" },
  { id: "T6", seats: 6, zone: "main" },
  { id: "T7", seats: 8, zone: "patio" },
];

export const SERVICE_SLOTS = ["11:30", "13:00", "14:30", "17:30", "19:00", "20:30"];

const HOLD_MINUTES = 20;

export function findTable(tables: TableInfo[], partySize: number, taken: Set<string>): TableInfo | null {
  const fits = tables
    .filter((t) => !taken.has(t.id) && t.seats >= partySize)
    .sort((a, b) => a.seats - b.seats);
  return fits[0] || null;
}

export function createReservation(
  existing: Reservation[],
  req: { guestName: string; phone: string; partySize: number; dateISO: string; slot: string; notes?: string },
  now = Date.now(),
): { reservation: Reservation; error?: string } {
  if (req.partySize < 1 || req.partySize > 10) {
    return { reservation: null as unknown as Reservation, error: "party size must be 1-10" };
  }
  const slotISO = `${req.dateISO}T${req.slot}:00`;
  if (Date.parse(slotISO) < now) {
    return { reservation: null as unknown as Reservation, error: "slot is in the past" };
  }
  const taken = new Set(
    existing
      .filter((r) => r.slot === slotISO && r.status !== "cancelled" && r.tableId)
      .map((r) => r.tableId as string),
  );
  const table = findTable(RESTAURANT_TABLES, req.partySize, taken);
  if (!table) {
    return { reservation: null as unknown as Reservation, error: "no table available for that slot" };
  }
  const reservation: Reservation = {
    id: `RES-${now.toString(36).toUpperCase()}`,
    guestName: req.guestName,
    phone: req.phone,
    partySize: req.partySize,
    slot: slotISO,
    tableId: table.id,
    status: "held",
    notes: req.notes,
  };
  return { reservation };
}

/** Holds older than HOLD_MINUTES become no-shows so the table frees up. */
export function sweepStaleHolds(reservations: Reservation[], now = Date.now()): Reservation[] {
  return reservations.map((r) => {
    if (r.status === "held" && Date.parse(r.slot) - now < -HOLD_MINUTES * 60000 * 30) {
      return { ...r, status: "no_show" as ReservationStatus };
    }
    return r;
  });
}

export function seatReservation(reservations: Reservation[], id: string): Reservation[] {
  return reservations.map((r) => (r.id === id && r.status === "confirmed" ? { ...r, status: "seated" } : r));
}

export function occupancyBySlot(reservations: Reservation[], dateISO: string): { slot: string; covers: number }[] {
  return SERVICE_SLOTS.map((slot) => ({
    slot,
    covers: reservations
      .filter((r) => r.slot.startsWith(dateISO) && r.slot.endsWith(slot) && r.status !== "cancelled")
      .reduce((s, r) => s + r.partySize, 0),
  }));
}
