import { useEffect, useRef } from "react";
import { siteSrc, type ContainerLine, type SiteId } from "@/lib/felt/data";

type Props = {
  site: SiteId;
  lines: ContainerLine[];
  selectedId: string | null;
  street: string;
  zip: string;
  city: string;
  interactive?: boolean;
  onSelect?: (id: string) => void;
  onMove?: (id: string, x: number, y: number, commit: boolean) => void;
};

function clamp(n: number) {
  return Math.min(96, Math.max(4, n));
}

export function SiteMap({
  site,
  lines,
  selectedId,
  street,
  zip,
  city,
  interactive = false,
  onSelect,
  onMove,
}: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<string | null>(null);
  const onMoveRef = useRef(onMove);
  const onSelectRef = useRef(onSelect);
  onMoveRef.current = onMove;
  onSelectRef.current = onSelect;

  function point(clientX: number, clientY: number) {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: clamp(((clientX - rect.left) / rect.width) * 100),
      y: clamp(((clientY - rect.top) / rect.height) * 100),
    };
  }

  useEffect(() => {
    function move(e: PointerEvent) {
      const id = drag.current;
      if (!id) return;
      const p = point(e.clientX, e.clientY);
      if (p) onMoveRef.current?.(id, p.x, p.y, false);
    }
    function up(e: PointerEvent) {
      const id = drag.current;
      if (!id) return;
      drag.current = null;
      const p = point(e.clientX, e.clientY);
      if (p) onMoveRef.current?.(id, p.x, p.y, true);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  function nudge(id: string, dx: number, dy: number) {
    const line = lines.find((l) => l.id === id);
    if (!line || !onMove) return;
    onMove(id, clamp(line.x + dx), clamp(line.y + dy), true);
  }

  return (
    <div
      ref={frame}
      className="relative h-full min-h-72 w-full overflow-hidden bg-ink"
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (!interactive || !selectedId) return;
        const step = e.shiftKey ? 4 : 1.5;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          nudge(selectedId, -step, 0);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          nudge(selectedId, step, 0);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          nudge(selectedId, 0, -step);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          nudge(selectedId, 0, step);
        }
      }}
    >
      <img
        src={siteSrc(site)}
        alt="Luftfoto af leveringsadressen"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute top-3 left-3 max-w-[70%] bg-cream px-3 py-2">
        <p className="text-xs tracking-widest text-muted uppercase">Leveringsadresse</p>
        <p className="font-serif text-lg leading-tight">{street || "Adresse mangler"}</p>
        <p className="text-sm">
          {zip} {city}
        </p>
      </div>
      {lines.map((line, index) => (
        <button
          key={line.id}
          type="button"
          className="pin"
          data-on={line.id === selectedId ? "true" : "false"}
          style={{ left: `${line.x}%`, top: `${line.y}%` }}
          aria-label={`${index + 1}. ${line.fraction}, ${line.size}. ${interactive ? "Træk for at flytte." : ""}`}
          onPointerDown={(e) => {
            if (!interactive) return;
            e.preventDefault();
            drag.current = line.id;
            onSelectRef.current?.(line.id);
            try {
              frame.current?.setPointerCapture(e.pointerId);
            } catch {
              /* finger already owns the gesture */
            }
          }}
        >
          {index + 1}
        </button>
      ))}
    </div>
  );
}
