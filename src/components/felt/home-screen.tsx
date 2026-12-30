import { kr, monthTotal, pieceLabel, statusLabel, todayTitle, typeLabel, type Agreement } from "@/lib/felt/data";
import { useFelt } from "@/lib/felt/store";

function sortOpen(list: Agreement[]) {
  return [...list].sort((a, b) => {
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return a.company.localeCompare(b.company, "da");
  });
}

export function HomeScreen() {
  const { agreements, activeId, open, create, reset } = useFelt();
  const title = todayTitle();

  const openOnes = sortOpen(agreements.filter((a) => a.status !== "underskrevet"));
  const closed = agreements.filter((a) => a.status === "underskrevet");
  const next = openOnes.find((a) => a.time);

  return (
    <div className="flex min-h-full flex-col lg:h-full lg:flex-row">
      <aside className="order-1 flex flex-col gap-6 border-b border-line bg-sheet px-5 py-6 lg:order-2 lg:w-80 lg:shrink-0 lg:border-b-0 lg:border-l lg:overflow-auto">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Sælgerdag</p>
          <h1 className="mt-2 font-serif text-4xl leading-none text-balance">{title}</h1>
        </div>
        <button
          type="button"
          onClick={create}
          className="flex min-h-32 flex-col justify-end bg-pine px-5 py-5 text-left text-cream"
        >
          <span className="font-serif text-4xl leading-none">Ny aftale</span>
          <span className="mt-3 max-w-xs text-sm leading-snug text-cream/80">
            Start hos kunden. Vælg type, containere og plads. Underskrift nu eller senere.
          </span>
        </button>
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Næste besøg</p>
          {next ? (
            <button type="button" onClick={() => open(next.id)} className="mt-2 block text-left">
              <span className="block font-serif text-2xl leading-tight">{next.time}</span>
              <span className="mt-1 block text-base">{next.company}</span>
              <span className="mt-1 block text-sm text-muted">
                {next.street}, {next.zip} {next.city}
              </span>
            </button>
          ) : (
            <p className="mt-2 text-sm text-muted">Ingen tidsbestemte besøg tilbage.</p>
          )}
        </div>
        <button type="button" onClick={reset} className="mt-auto self-start text-sm text-muted underline">
          Nulstil eksempeldata
        </button>
      </aside>

      <div className="order-2 min-w-0 flex-1 overflow-auto px-4 py-6 sm:px-6 lg:order-1">
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl">Åbne</h2>
          <p className="text-sm text-muted">{openOnes.length} i arbejde</p>
        </div>
        <ul>
          {openOnes.map((a) => (
            <li key={a.id}>
              <Row agreement={a} on={a.id === activeId} onOpen={() => open(a.id)} />
            </li>
          ))}
        </ul>

        <h2 className="mt-10 mb-2 font-serif text-3xl">Underskrevet</h2>
        <ul>
          {closed.map((a) => (
            <li key={a.id}>
              <Row agreement={a} on={a.id === activeId} onOpen={() => open(a.id)} />
            </li>
          ))}
          {closed.length === 0 ? <li className="py-4 text-sm text-muted">Ingen lukkede aftaler endnu.</li> : null}
        </ul>
      </div>
    </div>
  );
}

function Row({ agreement, on, onOpen }: { agreement: Agreement; on: boolean; onOpen: () => void }) {
  const waiting = agreement.status === "afventer";
  return (
    <button type="button" className="ledger-row" data-on={on ? "true" : "false"} onClick={onOpen}>
      <span className="hidden text-sm text-muted tabular-nums sm:block">
        {agreement.time ?? "—"}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-serif text-2xl leading-tight">{agreement.company}</span>
        <span className="mt-1 block truncate text-sm text-muted">
          {agreement.street}, {agreement.zip} {agreement.city}
          {agreement.when && !agreement.time ? ` · ${agreement.when}` : ""}
        </span>
      </span>
      <span className="sm:text-right">
        <span className="block text-sm">{typeLabel(agreement.type)}</span>
        <span className="mt-1 block text-sm tabular-nums">
          {pieceLabel(agreement.lines)} · {kr(monthTotal(agreement.lines))}/md.
        </span>
        <span className={`mt-2 block text-xs tracking-widest uppercase ${waiting ? "text-brass" : "text-muted"}`}>
          {statusLabel(agreement.status)}
        </span>
      </span>
    </button>
  );
}
