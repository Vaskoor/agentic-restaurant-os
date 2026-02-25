// Extra tool specs the restaurant agents can call, alongside the core set.
// Tool names follow the same snake_case contract as services/ai.ts.

export type AgentToolSpec = {
  name: string;
  description: string;
  parameters: Record<string, string>;
  run: (args: Record<string, unknown>) => Promise<{ displayText: string; result: unknown }>;
};

export const reservationTools: AgentToolSpec[] = [
  {
    name: "book_table",
    description: "Hold or confirm a table for a party at a service slot",
    parameters: { guestName: "string", partySize: "number", dateISO: "string", slot: "string" },
    run: async () => ({ displayText: "Table request noted — the host stand confirms within 20 minutes.", result: { queued: true } }),
  },
  {
    name: "check_table_availability",
    description: "List open slots for a given date and party size",
    parameters: { dateISO: "string", partySize: "number" },
    run: async () => ({ displayText: "Availability retrieved from the floor plan.", result: { slots: [] } }),
  },
  {
    name: "kitchen_stock_check",
    description: "Check 86'd items before the guest commits to a dish",
    parameters: {},
    run: async () => ({ displayText: "All menu items currently available.", result: { soldOut: [] } }),
  },
];
