# Agentic Restaurant OS

A restaurant operating system where AI agents share live state with the
floor: guests order through a conversational agent, the kitchen works a
real-time display, and the admin console watches covers, tickets and agent
activity. Built with React, TypeScript, Tailwind and the Vite toolchain.

## Modules

- **Menu and ordering** — agents compose orders against the live menu
- **Kitchen display** — ticket firing with agent-produced status notes
- **Reservations** (`modules/reservations.ts`) — table inventory, service
  slots, 20-minute holds with automatic no-show sweeping, occupancy by slot
- **Inventory** (`modules/inventory.ts`) — recipe-level depletion on fired
  tickets, reorder points and an automatic purchase list
- **Staff roster** (`modules/staff.ts`) — shift assignment with weekly hour
  caps and overlap detection
- **Analytics** (`modules/analytics.ts`) — average ticket, covers by hour,
  channel mix and the two-hour peak window
- **Agent tools** (`services/agentTools.ts`) — table booking, availability
  and stock checks exposed to the agents in the same tool contract as the
  core services

## Running

```bash
npm install
npm run dev
```

Type checking:

```bash
npx tsc --noEmit
```

## Architecture

The `context/AppContext` holds menu, orders and agent logs; modules are pure
functions over that state so the agents can reason about the same numbers
the UI renders. Agent tools follow a shared snake_case contract with typed
parameters and return both a structured result and a display string.

## License

MIT — see [LICENSE](LICENSE).
