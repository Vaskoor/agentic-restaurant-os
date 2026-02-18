// Service analytics computed from orders — no chart library needed.

export type OrderLike = { id: string; total: number; createdAt: string; channel: "dine_in" | "takeaway" | "delivery" };

export function avgTicket(orders: OrderLike[]): number {
  if (!orders.length) return 0;
  return Math.round((orders.reduce((s, o) => s + o.total, 0) / orders.length) * 100) / 100;
}

export function coversByHour(orders: OrderLike[]): { hour: number; covers: number }[] {
  const map = new Map<number, number>();
  for (const o of orders) {
    const h = new Date(o.createdAt).getHours();
    map.set(h, (map.get(h) || 0) + 1);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([hour, covers]) => ({ hour, covers }));
}

export function channelMix(orders: OrderLike[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const o of orders) out[o.channel] = (out[o.channel] || 0) + o.total;
  return out;
}

export function peakWindow(orders: OrderLike[]): { from: number; to: number; covers: number } | null {
  const byHour = coversByHour(orders);
  let best: { from: number; to: number; covers: number } | null = null;
  for (let i = 0; i + 1 < byHour.length; i++) {
    const covers = byHour[i].covers + byHour[i + 1].covers;
    if (!best || covers > best.covers) {
      best = { from: byHour[i].hour, to: byHour[i + 1].hour + 1, covers };
    }
  }
  return best;
}
