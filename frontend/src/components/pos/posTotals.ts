import { useMenuStore } from '../../store/useMenuStore';

export interface PosTotals {
  subtotal: number;
  floorSurcharge: number;
  appliedParcelCharge: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
}

export function calculatePosTotals(params: {
  items: any[];
  discount: number;
  orderType: string;
  parcelChargeAmount: number;
  selectedTableId: string | null;
  tables: any[];
  floors: any[];
}): PosTotals {
  const { items, discount, orderType, parcelChargeAmount, selectedTableId, tables, floors } = params;

  const subtotal = items.reduce((sum, item) => {
    const addonTotal = item.addons?.reduce((a: number, addon: any) => a + addon.price, 0) || 0;
    return sum + (item.price + addonTotal) * item.quantity;
  }, 0);

  let floorSurcharge = 0;
  if (selectedTableId) {
    const table = tables.find((t) => t.id === selectedTableId);
    if (table) {
      const floor = floors.find((f) => f.id === table.floorId);
      if (floor && floor.surchargeValue > 0) {
        floorSurcharge =
          floor.surchargeType === 'PERCENTAGE'
            ? (subtotal * floor.surchargeValue) / 100
            : floor.surchargeValue;
      }
    }
  }

  const appliedParcelCharge = orderType === 'PARCEL' ? parcelChargeAmount || 0 : 0;
  const products = useMenuStore.getState().products;
  const totalGst = Number(
    (
      items.reduce(
        (sum, item) =>
          sum +
          ((item.price + (item.addons?.reduce((s: number, a: any) => s + a.price, 0) || 0)) *
            item.quantity *
            (1 - discount / (subtotal || 1)) *
            (products.find((p) => p.id === item.productId)?.gstRate ?? 5)) /
            100,
        0,
      ) +
      (floorSurcharge + appliedParcelCharge) * 0.05
    ).toFixed(2),
  );

  const cgst = Number((totalGst / 2).toFixed(2));
  const sgst = Number((totalGst - cgst).toFixed(2));
  const grandTotal = Number(
    Math.max(0, subtotal - discount + floorSurcharge + appliedParcelCharge + cgst + sgst).toFixed(2),
  );

  return { subtotal, floorSurcharge, appliedParcelCharge, cgst, sgst, grandTotal };
}
