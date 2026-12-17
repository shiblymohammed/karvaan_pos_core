import { PendingAction } from '../../../services/offlineQueue';

export function getPendingActionTitle(action: PendingAction): string {
  if (action.payload?.billNumber) return action.payload.billNumber;
  if (action.type === 'sync_inventory') return 'Inventory Reconcile';
  if (action.type === 'receive_inventory_purchase') return 'Stock Purchase';
  if (action.type === 'sync_menu') return 'Menu Synchronization';
  return action.type;
}

export function mergeBillWithLatestOrder(billItems: any[], latestItems: any[]): any[] {
  const signature = (item: any) =>
    `${item.productId || item.id}:${(item.addons || []).map((addon: any) => addon.id).sort().join(',')}`;

  const remaining = new Map<string, number>();
  for (const item of latestItems) {
    remaining.set(signature(item), (remaining.get(signature(item)) || 0) + item.quantity);
  }

  const extras: any[] = [];
  const ordered = [
    ...billItems.filter((item: any) => item.status !== 'NEW'),
    ...billItems.filter((item: any) => item.status === 'NEW'),
  ];

  for (const item of ordered) {
    const key = signature(item);
    const saved = remaining.get(key) || 0;
    remaining.set(key, Math.max(0, saved - item.quantity));
    if (item.status === 'NEW' && item.quantity > saved) {
      extras.push({ ...item, quantity: item.quantity - saved });
    }
  }

  return [...latestItems, ...extras];
}
