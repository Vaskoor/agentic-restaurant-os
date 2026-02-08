// Kitchen inventory: recipe-level depletion and reorder points.
// The chef agent calls depleteForOrder when the kitchen fires a ticket.

export type StockItem = {
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  reorderAt: number;
};

export type RecipeLine = { sku: string; qty: number };

export type Recipe = { menuItemId: string; lines: RecipeLine[] };

export function depleteForOrder(stock: StockItem[], recipes: Recipe[], menuItemIds: string[]): {
  stock: StockItem[];
  shortages: string[];
} {
  const next = stock.map((s) => ({ ...s }));
  const shortages: string[] = [];
  for (const id of menuItemIds) {
    const recipe = recipes.find((r) => r.menuItemId === id);
    if (!recipe) continue;
    for (const line of recipe.lines) {
      const item = next.find((s) => s.sku === line.sku);
      if (!item) continue;
      item.quantity = Math.round((item.quantity - line.qty) * 1000) / 1000;
      if (item.quantity < 0) item.quantity = 0;
    }
  }
  for (const item of next) {
    if (item.quantity <= item.reorderAt && !shortages.includes(item.name)) shortages.push(item.name);
  }
  return { stock: next, shortages };
}

export function purchaseList(stock: StockItem[], parLevel: number): { sku: string; name: string; orderQty: number; unit: string }[] {
  return stock
    .filter((s) => s.quantity < parLevel)
    .map((s) => ({
      sku: s.sku,
      name: s.name,
      orderQty: Math.round((parLevel - s.quantity) * 100) / 100,
      unit: s.unit,
    }));
}
