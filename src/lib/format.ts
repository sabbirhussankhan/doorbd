import {
  SITE_CONFIG,
  type DeliveryAreaKey,
  type ProductItem,
} from "@/config/site";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBn(val: string | number): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function withCommas(n: number): string {
  return Math.round(n).toLocaleString("en-IN");
}

export function fmtTakaBn(n: number): string {
  return "৳" + toBn(withCommas(n));
}

export function fmtTakaEn(n: number): string {
  return "৳" + withCommas(n);
}

export function calcPackNetPrice(qty: number): number {
  const disc = SITE_CONFIG.comboDiscounts[qty] || 0;
  return Math.max(0, SITE_CONFIG.unitPrice * qty - disc);
}

export function resolveProductPrice(prod: ProductItem): number {
  if (typeof prod.customPrice === "number") return prod.customPrice;
  return calcPackNetPrice(prod.qty || 1);
}

export interface OrderMathResult {
  qty: number;
  itemTitle: string;
  areaKey: DeliveryAreaKey;
  areaLabel: string;
  rawProd: number;
  discount: number;
  prodNet: number;
  deliv: number;
  adv: number;
  totalBill: number;
  codDue: number;
}

export function computeOrderMath(
  qtyInput: number,
  areaKey: DeliveryAreaKey,
  activeCustomProduct: ProductItem | null
): OrderMathResult {
  const areaObj =
    SITE_CONFIG.deliveryAreas[areaKey] ||
    SITE_CONFIG.deliveryAreas.outside_dhaka;

  let qty = qtyInput || 1;
  let rawProd = SITE_CONFIG.unitPrice * qty;
  let discount = SITE_CONFIG.comboDiscounts[qty] || 0;
  let itemTitle = `${SITE_CONFIG.heroProductName} × ${qty}`;

  if (activeCustomProduct) {
    qty = 1;
    rawProd = resolveProductPrice(activeCustomProduct);
    discount = 0;
    itemTitle = activeCustomProduct.name;
  }

  const prodNet = Math.max(0, rawProd - discount);
  const deliv = areaObj.charge;
  const adv = areaObj.advance;
  const totalBill = prodNet + deliv;
  const codDue = Math.max(0, totalBill - adv);

  return {
    qty,
    itemTitle,
    areaKey,
    areaLabel: areaObj.label,
    rawProd,
    discount,
    prodNet,
    deliv,
    adv,
    totalBill,
    codDue,
  };
}

export function getOrCreateLeadId(): string {
  if (typeof window === "undefined") return "";
  try {
    let leadId = window.sessionStorage.getItem("dbd_sg_lead_id") || "";
    if (!leadId) {
      leadId =
        "DBD-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        Math.random().toString(36).slice(2, 6).toUpperCase();
      window.sessionStorage.setItem("dbd_sg_lead_id", leadId);
    }
    return leadId;
  } catch {
    return "DBD-" + Date.now().toString(36).toUpperCase();
  }
}
