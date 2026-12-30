import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { formatStamp, kr, monthTotal, pieceLabel, typeLabel } from "@/lib/felt/data";
import { useFelt } from "@/lib/felt/store";
import { SiteMap } from "./site-map";

export type SignatureHandle = {
  toDataUrl: () => string | null;
  clear: () => void;
};

export function SignScreen() {
  const felt = useFelt();
  const active = felt.active;
  const pad = useRef<SignatureHandle>(null);
  const [signer, setSigner] = useState("");
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    setSigner(active.signerName || active.contact);
    setHint(null);
  }, [active?.id]);

  if (!active) return null;
  const signed = active.status === "underskrevet";

  function save() {
    const url = pad.current?.toDataUrl();
    if (!url) {
      setHint("Skriv underskriften i feltet først.");
      return;
    }
    if (!signer.trim()) {
      setHint("Skriv navnet på den der underskriver.");
      return;
    }
    felt.signNow(url, signer);
    setHint(null);
  }

  return (
    <div className="grid lg:h-full lg:min-h-0 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section className="border-b border-line px-4 py-5 sm:px-5 lg:overflow-auto lg:border-r lg:border-b-0">
        <p className="text-xs tracking-widest text-muted uppercase">{active.ref}</p>
        <h1 className="mt-1 font-serif text-3xl leading-tight text-balance">{active.company}</h1>
        <p className="mt-2 text-sm text-muted">
          {active.street}
          {active.street ? ", " : ""}
          {active.zip} {active.city}
        </p>
        <p className="mt-4 text-sm">{typeLabel(active.type)}</p>
        <ul className="mt-4 border-t border-line">
          {active.lines.map((line, index) => (
            <li key={line.id} className="flex items-baseline justify-between gap-3 border-b border-line py-2 text-sm">
              <span>
                {index + 1}. {line.fraction} {line.size} × {line.qty}
              </span>
              <span className="tabular-nums">{kr(line.qty * line.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-serif text-3xl tabular-nums">{kr(monthTotal(active.lines))}</p>
        <p className="text-xs tracking-widest text-muted uppercase">pr. måned · {pieceLabel(active.lines)}</p>
        <div className="mt-4 h-40">
          <SiteMap
            site={active.site}
            lines={active.lines}
            selectedId={null}
            street={active.street}
            zip={active.zip}
            city={active.city}
          />
        </div>
      </section>

      <section className="flex flex-col px-4 py-5 sm:px-6 lg:min-h-0">
        <h2 className="font-serif text-3xl">Underskrift</h2>
        <p className="mt-2 max-w-xl text-sm text-pretty text-muted">
          Kunden skriver med fingeren. Ved underskrift bekræftes tømning som anført. Holm Affald sender en kopi.
          Er kunden ikke til stede, gemmes aftalen til senere.
        </p>

        {signed ? (
          <div className="mt-6">
            <p className="text-sm">
              Underskrevet {active.signedAt ? formatStamp(active.signedAt) : ""}
              {active.signerName ? ` af ${active.signerName}` : ""}.
            </p>
            {active.signature ? (
              <img
                src={active.signature}
                alt="Kundens underskrift"
                className="mt-4 w-full max-w-xl border border-line bg-cream"
              />
            ) : (
              <p className="mt-4 max-w-xl border border-line bg-sheet px-4 py-6 text-sm">
                Underskriften fra besøget ligger i arkivet. Ret aftalen, hvis den skal skrives under igen.
              </p>
            )}
            <button type="button" className="mt-6 h-14 bg-ink px-6 text-cream" onClick={felt.home}>
              Tilbage til kladder
            </button>
          </div>
        ) : (
          <>
            <label className="field mt-6 max-w-md">
              <span className="field-label">Underskriver</span>
              <input value={signer} onChange={(e) => setSigner(e.target.value)} />
            </label>
            <div className="mt-4 min-h-56 flex-1">
              <SignaturePad ref={pad} />
            </div>
            {hint ? <p className="mt-3 text-sm text-brass">{hint}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="h-14 px-3 text-base" onClick={() => pad.current?.clear()}>
                Ryd
              </button>
              <button type="button" className="h-14 border border-ink px-4 text-base" onClick={felt.signLater}>
                Underskrives senere
              </button>
              <button type="button" className="h-14 bg-pine px-5 text-base text-cream" onClick={save}>
                Gem underskrift
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

const SignaturePad = forwardRef<SignatureHandle>(function SignaturePad(_, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dirty = useRef(false);
  const drawing = useRef(false);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  function cssVar(name: string, fallback: string) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function blank(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.fillStyle = cssVar("--color-cream", "#f3ead8");
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = cssVar("--color-line", "#d4cbbd");
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, h - 36);
    ctx.lineTo(Math.max(48, w - 24), h - 36);
    ctx.stroke();
    ctx.strokeStyle = cssVar("--color-ink", "#1a1814");
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function setup() {
    const node = canvas.current;
    const host = wrap.current;
    if (!node || !host) return;
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    node.width = Math.max(1, Math.floor(rect.width * dpr));
    node.height = Math.max(1, Math.floor(rect.height * dpr));
    node.style.width = `${rect.width}px`;
    node.style.height = `${rect.height}px`;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctxRef.current = ctx;
    blank(ctx, rect.width, rect.height);
    dirty.current = false;
  }

  useEffect(() => {
    setup();
  }, []);

  useImperativeHandle(ref, () => ({
    clear: () => setup(),
    toDataUrl: () => {
      if (!dirty.current || !canvas.current) return null;
      return canvas.current.toDataURL("image/png");
    },
  }));

  function pos(e: ReactPointerEvent<HTMLCanvasElement>) {
    const rect = canvas.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function down(e: ReactPointerEvent<HTMLCanvasElement>) {
    const ctx = ctxRef.current;
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    dirty.current = true;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function move(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !ctxRef.current) return;
    const p = pos(e);
    ctxRef.current.lineTo(p.x, p.y);
    ctxRef.current.stroke();
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(p.x, p.y);
  }

  function up() {
    drawing.current = false;
  }

  return (
    <div ref={wrap} className="relative h-full min-h-56 border border-ink bg-cream">
      <canvas
        ref={canvas}
        className="absolute inset-0 h-full w-full touch-none"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      <p className="pointer-events-none absolute top-3 left-4 text-xs tracking-widest text-muted uppercase">
        Skriv her
      </p>
    </div>
  );
});
