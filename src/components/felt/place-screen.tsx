import { isReady, kr, monthTotal, pieceLabel, SITES } from "@/lib/felt/data";
import { useFelt } from "@/lib/felt/store";
import { SiteMap } from "./site-map";

export function PlaceScreen() {
  const felt = useFelt();
  const active = felt.active;
  if (!active) return null;
  const locked = active.status === "underskrevet";
  const ready = isReady(active);

  return (
    <div className="flex flex-col lg:h-full lg:min-h-0">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3 px-4 py-4 sm:px-5">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">{active.ref}</p>
          <h1 className="font-serif text-3xl leading-tight">{active.company}</h1>
        </div>
        <p className="max-w-xs text-sm text-muted sm:text-right">
          Træk nummeret hen hvor containeren skal stå. Kunden kan se det med det samme.
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="h-[52vh] shrink-0 lg:h-auto lg:min-h-0 lg:flex-1">
          <SiteMap
            site={active.site}
            lines={active.lines}
            selectedId={felt.selectedLine}
            street={active.street}
            zip={active.zip}
            city={active.city}
            interactive={!locked}
            onSelect={felt.selectLine}
            onMove={felt.moveLine}
          />
        </div>

        <aside className="flex flex-col border-t border-line lg:w-80 lg:shrink-0 lg:overflow-auto lg:border-t-0 lg:border-l">
          <ul>
            {active.lines.map((line, index) => {
              const on = line.id === felt.selectedLine;
              return (
                <li key={line.id}>
                  <button
                    type="button"
                    onClick={() => felt.selectLine(line.id)}
                    className={`flex w-full items-baseline gap-3 border-b border-line px-4 py-3 text-left ${on ? "inset-mark" : ""}`}
                  >
                    <span className="font-serif text-2xl tabular-nums">{index + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate">{line.fraction}</span>
                      <span className="block text-sm text-muted">
                        {line.size} × {line.qty}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {active.lines.length === 0 ? (
              <li className="px-4 py-4 text-sm text-muted">Ingen containere at placere.</li>
            ) : null}
          </ul>

          <div className="px-4 py-4">
            <p className="text-xs tracking-widest text-muted uppercase">Luftfoto der ligner grunden</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {SITES.map((site) => {
                const on = active.site === site.id;
                return (
                  <button
                    key={site.id}
                    type="button"
                    disabled={locked}
                    onClick={() => felt.patch({ site: site.id })}
                    className={`block border-2 ${on ? "border-brass" : "border-transparent"} disabled:opacity-60`}
                  >
                    <img src={site.src} alt={site.label} className="aspect-3/2 w-full object-cover" />
                    <span className="mt-1 block text-center text-xs">{site.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-ink bg-paper px-4 py-3 sm:px-5">
        <button type="button" className="h-14 px-2 text-base" onClick={() => felt.go("form")}>
          ← Aftale
        </button>
        <p className="text-sm tabular-nums text-muted">
          {pieceLabel(active.lines)} · {kr(monthTotal(active.lines))}/md.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="h-14 border border-ink px-4 text-base disabled:opacity-40"
            disabled={!ready || locked}
            onClick={felt.signLater}
          >
            Underskrives senere
          </button>
          <button
            type="button"
            className="h-14 bg-pine px-5 text-base text-cream disabled:opacity-40"
            disabled={!ready}
            onClick={() => felt.go("sign")}
          >
            Underskriv nu
          </button>
        </div>
      </div>
    </div>
  );
}
