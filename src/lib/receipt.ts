import { SITE_CONFIG } from "@/config/site";
import { fmtTakaBn } from "@/lib/format";

export interface ReceiptData {
  id: string;
  date: string;
  name: string;
  phone: string;
  address: string;
  areaLabel: string;
  itemLabel: string;
  prodNet: number;
  deliv: number;
  adv: number;
  codDue: number;
  lastNum: string;
}

export function formatReceiptDateTime(d: Date): string {
  return (
    d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    ", " +
    d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  );
}

function escXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = String(text || "").split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + " " + w : w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

type ColSpec = [string, number, string, number, "start" | "end" | "middle", boolean];
interface RowItem {
  t?: string;
  size?: number;
  b?: boolean;
  color?: string;
  x?: number;
  anchor?: "start" | "end" | "middle";
  dash?: boolean;
  solid?: boolean;
  cols?: ColSpec[];
  gap: number;
}

export function downloadReceiptPNG(d: ReceiptData | null): void {
  if (!d || typeof window === "undefined") return;
  const W = 840;
  const x = 48;
  const rx = W - 48;
  const rows: RowItem[] = [];

  const addText = (
    t: string,
    opt?: { size?: number; b?: boolean; color?: string; x?: number; anchor?: "start" | "end" | "middle"; gap?: number }
  ) => {
    rows.push({
      t,
      size: opt?.size ?? 25,
      b: Boolean(opt?.b),
      color: opt?.color ?? "#16261C",
      x: opt?.x ?? x,
      anchor: opt?.anchor ?? "start",
      gap: opt?.gap ?? 36,
    });
  };
  const addDash = (gap = 28) => rows.push({ dash: true, gap });

  rows.push({
    cols: [
      ["Order ID", 20, "#586B5E", x, "start", false],
      ["Date", 20, "#586B5E", rx, "end", false],
    ],
    gap: 26,
  });
  rows.push({
    cols: [
      [d.id, 26, "#16261C", x, "start", true],
      [d.date, 24, "#16261C", rx, "end", true],
    ],
    gap: 34,
  });
  addDash(28);
  addText("Customer Details", { b: true, gap: 34 });
  addText(`${d.name}  ·  ${d.phone}`, { gap: 34 });
  wrapLines(`${d.address} (${d.areaLabel})`, 52).forEach((line) => {
    addText(line, { size: 23, color: "#3B4E41", gap: 32 });
  });
  addDash(28);
  rows.push({
    cols: [
      [d.itemLabel, 25, "#16261C", x, "start", true],
      [fmtTakaBn(d.prodNet), 26, "#16261C", rx, "end", true],
    ],
    gap: 36,
  });
  rows.push({
    cols: [
      [`ডেলিভারি চার্জ (${d.areaLabel})`, 24, "#3B4E41", x, "start", false],
      [`+ ${fmtTakaBn(d.deliv)}`, 25, "#3B4E41", rx, "end", false],
    ],
    gap: 34,
  });
  rows.push({
    cols: [
      [`অ্যাডভান্স পেইড (${SITE_CONFIG.walletNumber})`, 24, "#175E30", x, "start", true],
      [`− ${fmtTakaBn(d.adv)}`, 26, "#175E30", rx, "end", true],
    ],
    gap: 34,
  });
  addText(`Sender Last Number: ${d.lastNum}`, {
    size: 21,
    color: "#586B5E",
    gap: 32,
  });
  rows.push({ solid: true, gap: 24 });
  rows.push({
    cols: [
      ["পণ্য হাতে পেয়ে বাকি দেবেন (COD)", 28, "#16261C", x, "start", true],
      [fmtTakaBn(d.codDue), 32, "#173524", rx, "end", true],
    ],
    gap: 42,
  });

  let bodyH = 24;
  rows.forEach((r) => {
    bodyH += Math.round(r.gap * 1.24);
  });
  const H = 136 + bodyH + 108;

  let y = 136 + 18;
  let svgBody =
    `<rect width="${W}" height="${H}" fill="#F8F5EC"/>` +
    `<defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12291B"/><stop offset="1" stop-color="#1E422C"/></linearGradient></defs>` +
    `<rect width="${W}" height="136" fill="url(#hg)"/>` +
    `<text x="${x}" y="64" font-size="42" font-weight="700" fill="#FFFFFF">DOOR <tspan fill="#E7CE96">BD</tspan></text>` +
    `<text x="${x}" y="102" font-size="22" fill="#F7F2E7" opacity="0.90">Skincare and Cosmetics · Official Order Receipt</text>` +
    `<rect x="${rx - 166}" y="40" width="166" height="42" rx="21" fill="#C8A45D"/>` +
    `<text x="${rx - 83}" y="68" font-size="21" font-weight="700" fill="#152318" text-anchor="middle">COD ORDER</text>`;

  rows.forEach((it) => {
    const step = Math.round(it.gap * 1.24);
    y += step;
    if (it.dash) {
      const ly = y - Math.round(step / 2) + 4;
      svgBody += `<line x1="${x}" y1="${ly}" x2="${rx}" y2="${ly}" stroke="#B8C4B4" stroke-width="2" stroke-dasharray="7 6"/>`;
    } else if (it.solid) {
      const ly = y - Math.round(step / 2) + 4;
      svgBody += `<line x1="${x}" y1="${ly}" x2="${rx}" y2="${ly}" stroke="#778B7B" stroke-width="2"/>`;
    } else if (it.cols) {
      it.cols.forEach((col) => {
        svgBody += `<text x="${col[3]}" y="${y}" font-size="${col[1]}" fill="${col[2]}" text-anchor="${col[4]}"${col[5] ? ' font-weight="700"' : ""}>${escXml(col[0])}</text>`;
      });
    } else if (it.t) {
      svgBody += `<text x="${it.x ?? x}" y="${y}" font-size="${it.size ?? 25}" fill="${it.color ?? "#16261C"}" text-anchor="${it.anchor ?? "start"}"${it.b ? ' font-weight="700"' : ""}>${escXml(it.t)}</text>`;
    }
  });

  svgBody +=
    `<text x="${W / 2}" y="${H - 54}" font-size="22" fill="#3B4E41" text-anchor="middle">ধন্যবাদ! DOOR BD Skincare and Cosmetics · Barcode ${SITE_CONFIG.barcode}</text>` +
    `<text x="${W / 2}" y="${H - 22}" font-size="20" fill="#586B5E" text-anchor="middle">facebook.com/doorbdskincare  ·  WhatsApp: 01886498465</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Hind Siliguri, Noto Sans Bengali, Plus Jakarta Sans, sans-serif">${svgBody}</svg>`;
  const blobUrl = URL.createObjectURL(
    new Blob([svg], { type: "image/svg+xml;charset=utf-8" })
  );
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#F8F5EC";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(blobUrl);
    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(pngBlob);
      a.download = `DOOR-BD-Order-${d.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, "image/png");
  };
  img.src = blobUrl;
}
