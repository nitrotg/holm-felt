import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  SEED,
  emptyAgreement,
  isReady,
  newId,
  type Agreement,
  type ContainerLine,
  type View,
} from "./data";

const KEY = "holm-felt-v1";

function save(list: Agreement[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* private mode */
  }
}

function load(): Agreement[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Agreement[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    if (!parsed.every((a) => a && typeof a.id === "string" && Array.isArray(a.lines))) return null;
    return parsed;
  } catch {
    return null;
  }
}

type Store = {
  agreements: Agreement[];
  view: View;
  activeId: string | null;
  selectedLine: string | null;
  notice: string | null;
  active: Agreement | null;
  home: () => void;
  open: (id: string) => void;
  go: (view: View) => void;
  create: () => void;
  patch: (partial: Partial<Agreement>) => void;
  patchLine: (lineId: string, partial: Partial<ContainerLine>) => void;
  addLine: (fractionId: string, fraction: string, size: string, price: number) => void;
  removeLine: (lineId: string) => void;
  moveLine: (lineId: string, x: number, y: number, commit: boolean) => void;
  selectLine: (lineId: string | null) => void;
  signNow: (dataUrl: string, signer: string) => void;
  signLater: () => void;
  reopen: () => void;
  reset: () => void;
  dismissNotice: () => void;
};

const Ctx = createContext<Store | null>(null);

export function FeltProvider({ children }: { children: ReactNode }) {
  const [agreements, setAgreements] = useState<Agreement[]>(SEED);
  const [view, setView] = useState<View>("home");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedLine, setSelectedLine] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const stored = load();
    if (stored) setAgreements(stored);
  }, []);

  const active = useMemo(
    () => agreements.find((a) => a.id === activeId) ?? null,
    [agreements, activeId],
  );

  function commit(next: Agreement[]) {
    setAgreements(next);
    save(next);
  }

  function revise(recipe: (a: Agreement) => Agreement) {
    if (!activeId) return;
    setAgreements((prev) => {
      const next = prev.map((a) => {
        if (a.id !== activeId) return a;
        const revised = recipe(a);
        return { ...revised, id: a.id, ref: a.ref, updatedAt: new Date().toISOString() };
      });
      save(next);
      return next;
    });
  }

  const api: Store = {
    agreements,
    view,
    activeId,
    selectedLine,
    notice,
    active,
    dismissNotice: () => setNotice(null),
    home: () => {
      setView("home");
      setNotice(null);
    },
    open: (id) => {
      const found = agreements.find((a) => a.id === id);
      if (!found) return;
      setActiveId(id);
      setSelectedLine(found.lines[0]?.id ?? null);
      setNotice(null);
      setView(found.status === "afventer" ? "sign" : "form");
    },
    go: (next) => {
      if (next === "home") {
        setView("home");
        setNotice(null);
        return;
      }
      if (!active) {
        setNotice("Vælg en aftale, eller opret en ny.");
        return;
      }
      if ((next === "place" || next === "sign") && !isReady(active)) {
        setNotice("Udfyld firmanavn, vælg aftaletype og mindst én container.");
        setView("form");
        return;
      }
      setNotice(null);
      setView(next);
      if (next === "place" && !selectedLine) setSelectedLine(active.lines[0]?.id ?? null);
    },
    create: () => {
      const fresh = emptyAgreement();
      commit([fresh, ...agreements]);
      setActiveId(fresh.id);
      setSelectedLine(null);
      setNotice(null);
      setView("form");
    },
    patch: (partial) => {
      if (active?.status === "underskrevet") return;
      revise((a) => ({ ...a, ...partial }));
    },
    patchLine: (lineId, partial) => {
      if (active?.status === "underskrevet") return;
      revise((a) => ({
        ...a,
        lines: a.lines.map((l) => (l.id === lineId ? { ...l, ...partial } : l)),
      }));
    },
    addLine: (fractionId, fraction, size, price) => {
      if (active?.status === "underskrevet") return;
      const id = newId();
      revise((a) => {
        const n = a.lines.length;
        const spot: ContainerLine = {
          id,
          fractionId,
          fraction,
          size,
          qty: 1,
          unitPrice: price,
          x: Math.min(86, 28 + (n % 4) * 14),
          y: Math.min(82, 40 + (n % 3) * 12),
        };
        return { ...a, lines: [...a.lines, spot] };
      });
      setSelectedLine(id);
    },
    removeLine: (lineId) => {
      if (active?.status === "underskrevet") return;
      revise((a) => ({ ...a, lines: a.lines.filter((l) => l.id !== lineId) }));
      if (selectedLine === lineId) setSelectedLine(null);
    },
    moveLine: (lineId, x, y, persist) => {
      if (active?.status === "underskrevet") return;
      setAgreements((prev) => {
        const next = prev.map((a) => {
          if (a.id !== activeId) return a;
          return {
            ...a,
            lines: a.lines.map((l) => (l.id === lineId ? { ...l, x, y } : l)),
          };
        });
        if (persist) save(next);
        return next;
      });
    },
    selectLine: (lineId) => setSelectedLine(lineId),
    signNow: (dataUrl, signer) => {
      revise((a) => ({
        ...a,
        status: "underskrevet",
        signature: dataUrl,
        signedAt: new Date().toISOString(),
        signerName: signer.trim() || a.contact || "Kunden",
      }));
      setView("sign");
      setNotice(null);
    },
    signLater: () => {
      if (!active || !isReady(active)) {
        setNotice("Aftalen er ikke klar til at blive sendt til underskrift.");
        setView("form");
        return;
      }
      revise((a) => ({
        ...a,
        status: "afventer",
        signature: null,
        signedAt: null,
      }));
      setView("home");
      setNotice("Aftalen afventer kundens underskrift.");
    },
    reopen: () => {
      revise((a) => ({
        ...a,
        status: "kladde",
        signature: null,
        signedAt: null,
      }));
      setNotice("Underskriften er hævet. Aftalen er en kladde igen.");
      setView("form");
    },
    reset: () => {
      commit(SEED);
      setView("home");
      setActiveId(null);
      setSelectedLine(null);
      setNotice(null);
    },
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useFelt() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFelt uden for FeltProvider");
  return ctx;
}
