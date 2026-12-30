export type AgreementType = "samarbejde" | "kontrakt";
export type Status = "kladde" | "afventer" | "underskrevet";
export type SiteId = "gaard" | "vaerksted" | "klinik" | "hotel";
export type View = "home" | "form" | "place" | "sign";

export type ContainerLine = {
  id: string;
  fractionId: string;
  fraction: string;
  size: string;
  qty: number;
  unitPrice: number;
  x: number;
  y: number;
};

export type Agreement = {
  id: string;
  ref: string;
  type: AgreementType | null;
  status: Status;
  company: string;
  cvr: string;
  contact: string;
  phone: string;
  email: string;
  street: string;
  zip: string;
  city: string;
  accessNote: string;
  lines: ContainerLine[];
  signature: string | null;
  signedAt: string | null;
  signerName: string;
  updatedAt: string;
  time: string | null;
  when: string | null;
  site: SiteId;
};

export type FractionSize = { size: string; price: number };
export type Fraction = { id: string; label: string; sizes: FractionSize[] };

export const CATALOG: Fraction[] = [
  {
    id: "rest",
    label: "Restaffald",
    sizes: [
      { size: "240 L", price: 189 },
      { size: "660 L", price: 329 },
      { size: "1100 L", price: 469 },
    ],
  },
  {
    id: "mad",
    label: "Madaffald",
    sizes: [
      { size: "140 L", price: 159 },
      { size: "240 L", price: 219 },
    ],
  },
  {
    id: "pap",
    label: "Pap og karton",
    sizes: [
      { size: "660 L", price: 189 },
      { size: "1100 L", price: 259 },
    ],
  },
  {
    id: "glas",
    label: "Glas",
    sizes: [
      { size: "240 L", price: 99 },
      { size: "660 L", price: 149 },
    ],
  },
  {
    id: "metal",
    label: "Metal",
    sizes: [
      { size: "240 L", price: 99 },
      { size: "660 L", price: 149 },
    ],
  },
  {
    id: "have",
    label: "Haveaffald",
    sizes: [{ size: "660 L", price: 239 }],
  },
  {
    id: "klinik",
    label: "Klinikaffald",
    sizes: [{ size: "240 L", price: 410 }],
  },
  {
    id: "farlig",
    label: "Farligt affald",
    sizes: [{ size: "240 L", price: 520 }],
  },
];

export const SITES: { id: SiteId; label: string; src: string }[] = [
  { id: "gaard", label: "Gård", src: "/sites/gaard.jpg" },
  { id: "vaerksted", label: "Værksted", src: "/sites/vaerksted.jpg" },
  { id: "klinik", label: "Villa", src: "/sites/klinik.jpg" },
  { id: "hotel", label: "Hotelgård", src: "/sites/hotel.jpg" },
];

export const STEPS: { id: View; n: string; label: string }[] = [
  { id: "home", n: "01", label: "Kladder" },
  { id: "form", n: "02", label: "Aftale" },
  { id: "place", n: "03", label: "Placering" },
  { id: "sign", n: "04", label: "Underskrift" },
];

const MONTHS = [
  "januar",
  "februar",
  "marts",
  "april",
  "maj",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "december",
];

const DAYS = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

export function todayTitle(d = new Date()) {
  const w = DAYS[d.getDay()] ?? "i dag";
  const named = w.charAt(0).toUpperCase() + w.slice(1);
  return `${named} ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
}

export function formatStamp(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function kr(n: number) {
  return `${Math.round(n).toLocaleString("da-DK")} kr.`;
}

export function monthTotal(lines: ContainerLine[]) {
  return lines.reduce((sum, line) => sum + line.qty * line.unitPrice, 0);
}

export function pieceCount(lines: ContainerLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function pieceLabel(lines: ContainerLine[]) {
  const n = pieceCount(lines);
  if (n === 0) return "Ingen containere";
  if (n === 1) return "1 container";
  return `${n} containere`;
}

export function typeLabel(type: AgreementType | null) {
  if (type === "samarbejde") return "Samarbejdsaftale";
  if (type === "kontrakt") return "Kontrakt";
  return "Aftaletype ikke valgt";
}

export function statusLabel(status: Status) {
  if (status === "kladde") return "Kladde";
  if (status === "afventer") return "Afventer underskrift";
  return "Underskrevet";
}

export function isReady(a: Agreement) {
  return Boolean(a.type && a.company.trim() && a.lines.length > 0);
}

export function siteSrc(id: SiteId) {
  return SITES.find((s) => s.id === id)?.src ?? SITES[0].src;
}

export function newId() {
  return crypto.randomUUID();
}

export function emptyAgreement(): Agreement {
  const n = 1000 + Math.floor(Math.random() * 9000);
  return {
    id: newId(),
    ref: `HF-${n}`,
    type: null,
    status: "kladde",
    company: "",
    cvr: "",
    contact: "",
    phone: "",
    email: "",
    street: "",
    zip: "",
    city: "",
    accessNote: "",
    lines: [],
    signature: null,
    signedAt: null,
    signerName: "",
    updatedAt: new Date().toISOString(),
    time: null,
    when: "I dag",
    site: "gaard",
  };
}

function line(
  id: string,
  fractionId: string,
  fraction: string,
  size: string,
  qty: number,
  unitPrice: number,
  x: number,
  y: number,
): ContainerLine {
  return { id, fractionId, fraction, size, qty, unitPrice, x, y };
}

export const SEED: Agreement[] = [
  {
    id: "a-kragh",
    ref: "HF-1042",
    type: "samarbejde",
    status: "kladde",
    company: "Bageriet Kragh",
    cvr: "38491022",
    contact: "Malene Kragh",
    phone: "42 18 77 03",
    email: "malene@bagerietkragh.dk",
    street: "Algade 12",
    zip: "4000",
    city: "Roskilde",
    accessNote: "Porten i Algade. Kode 1842. Tømning før kl. 6, så gården er fri til morgenbageriet.",
    lines: [
      line("l-kragh-1", "rest", "Restaffald", "660 L", 2, 329, 73, 56),
      line("l-kragh-2", "mad", "Madaffald", "240 L", 1, 219, 46, 50),
      line("l-kragh-3", "pap", "Pap og karton", "660 L", 1, 189, 24, 40),
    ],
    signature: null,
    signedAt: null,
    signerName: "",
    updatedAt: "2026-12-30T07:40:00.000Z",
    time: "09:15",
    when: "I dag",
    site: "gaard",
  },
  {
    id: "a-vester",
    ref: "HF-1043",
    type: "kontrakt",
    status: "afventer",
    company: "Vestergaard Auto",
    cvr: "29184733",
    contact: "Thomas Vestergaard",
    phone: "22 61 09 44",
    email: "tv@vestergaard-auto.dk",
    street: "Industrivej 8",
    zip: "4600",
    city: "Køge",
    accessNote: "Kør ind fra Industrivej. Containerne står ved gavlen. Ring 20 minutter før.",
    lines: [
      line("l-ves-1", "rest", "Restaffald", "1100 L", 2, 469, 40, 76),
      line("l-ves-2", "metal", "Metal", "660 L", 1, 149, 70, 44),
      line("l-ves-3", "pap", "Pap og karton", "1100 L", 1, 259, 80, 62),
      line("l-ves-4", "farlig", "Farligt affald", "240 L", 1, 520, 30, 70),
    ],
    signature: null,
    signedAt: null,
    signerName: "",
    updatedAt: "2026-12-30T08:05:00.000Z",
    time: "11:00",
    when: "I dag",
    site: "vaerksted",
  },
  {
    id: "a-klinik",
    ref: "HF-1038",
    type: "samarbejde",
    status: "underskrevet",
    company: "Klinikken ved Åen",
    cvr: "55201984",
    contact: "Sara Lind",
    phone: "31 40 28 16",
    email: "sara@klinikkenvedaen.dk",
    street: "Ågade 9",
    zip: "4000",
    city: "Roskilde",
    accessNote: "Indkørsel fra Ågade. Klinikaffald står afskærmet ved bagtrappen.",
    lines: [
      line("l-kl-1", "rest", "Restaffald", "240 L", 1, 189, 52, 66),
      line("l-kl-2", "klinik", "Klinikaffald", "240 L", 1, 410, 46, 72),
      line("l-kl-3", "mad", "Madaffald", "140 L", 1, 159, 68, 58),
    ],
    signature: null,
    signedAt: "2026-12-28T12:00:00.000Z",
    signerName: "Sara Lind",
    updatedAt: "2026-12-28T12:10:00.000Z",
    time: "14:30",
    when: "I dag",
    site: "klinik",
  },
  {
    id: "a-hotel",
    ref: "HF-1044",
    type: "kontrakt",
    status: "kladde",
    company: "Hotel Øresund",
    cvr: "77364015",
    contact: "Jens Holm",
    phone: "53 20 11 86",
    email: "drift@hoteloresund.dk",
    street: "Strandvejen 44",
    zip: "2900",
    city: "Hellerup",
    accessNote: "Varegård mod vandet. Port åben 05–07. Ellers kode 9021.",
    lines: [
      line("l-ho-1", "rest", "Restaffald", "1100 L", 4, 469, 68, 56),
      line("l-ho-2", "mad", "Madaffald", "240 L", 3, 219, 76, 66),
      line("l-ho-3", "glas", "Glas", "660 L", 2, 149, 62, 70),
      line("l-ho-4", "pap", "Pap og karton", "1100 L", 2, 259, 82, 50),
    ],
    signature: null,
    signedAt: null,
    signerName: "",
    updatedAt: "2026-12-29T15:12:00.000Z",
    time: null,
    when: "I går",
    site: "hotel",
  },
  {
    id: "a-molle",
    ref: "HF-1041",
    type: "samarbejde",
    status: "afventer",
    company: "Mølle & Søn",
    cvr: "61092847",
    contact: "Pia Møller",
    phone: "26 77 41 90",
    email: "pia@molleogson.dk",
    street: "Møllevej 17",
    zip: "4300",
    city: "Holbæk",
    accessNote: "Læsning fra syd. Spåner i papcontaineren, ikke i rest.",
    lines: [
      line("l-mo-1", "rest", "Restaffald", "660 L", 1, 329, 62, 50),
      line("l-mo-2", "pap", "Pap og karton", "1100 L", 1, 259, 76, 60),
    ],
    signature: null,
    signedAt: null,
    signerName: "",
    updatedAt: "2026-12-29T11:20:00.000Z",
    time: null,
    when: "I går",
    site: "vaerksted",
  },
];
