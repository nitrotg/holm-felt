import { useState } from "react";
import { CATALOG, isReady, kr, monthTotal, statusLabel, typeLabel } from "@/lib/felt/data";
import { useFelt } from "@/lib/felt/store";

export function FormScreen() {
  const { active, patch, addLine, patchLine, removeLine, go } = useFelt();
  const [fractionId, setFractionId] = useState<string | null>(null);
  if (!active) return null;
  const locked = active.status === "underskrevet";
  const fraction = CATALOG.find((f) => f.id === fractionId) ?? null;
  const ready = isReady(active);

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <p className="text-xs tracking-widest text-muted uppercase">
          {active.ref} · {statusLabel(active.status)}
        </p>
        <h1 className="mt-1 font-serif text-4xl leading-tight text-balance sm:text-5xl">
          {active.company.trim() || "Ny aftale"}
        </h1>

        <section className="mt-8">
          <h2 className="font-serif text-2xl">Aftaletype</h2>
          <div className="mt-3 grid border border-ink sm:grid-cols-2">
            <TypeButton
              n="Løbende"
              title="Samarbejdsaftale"
              body="Opsigelse med 3 måneder. Prisen følger den aftalte liste."
              selected={active.type === "samarbejde"}
              disabled={locked}
              onClick={() => patch({ type: "samarbejde" })}
            />
            <TypeButton
              n="Fast"
              title="Kontrakt"
              body="Binding i 24 måneder. Prisen står stille i perioden."
              selected={active.type === "kontrakt"}
              disabled={locked}
              edge
              onClick={() => patch({ type: "kontrakt" })}
            />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="border-b border-ink pb-2 font-serif text-2xl">Kontakt</h2>
          <div className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            <Field label="Firma" value={active.company} disabled={locked} onChange={(company) => patch({ company })} />
            <Field label="CVR" value={active.cvr} disabled={locked} inputMode="numeric" onChange={(cvr) => patch({ cvr })} />
            <Field label="Kontaktperson" value={active.contact} disabled={locked} onChange={(contact) => patch({ contact })} />
            <Field label="Telefon" value={active.phone} disabled={locked} inputMode="tel" onChange={(phone) => patch({ phone })} />
            <Field label="E-mail" value={active.email} disabled={locked} inputMode="email" onChange={(email) => patch({ email })} />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="border-b border-ink pb-2 font-serif text-2xl">Leveringsadresse</h2>
          <div className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            <Field label="Vej og nr." value={active.street} disabled={locked} onChange={(street) => patch({ street })} />
            <div className="grid grid-cols-3 gap-6">
              <Field label="Postnr." value={active.zip} disabled={locked} inputMode="numeric" onChange={(zip) => patch({ zip })} />
              <div className="col-span-2">
                <Field label="By" value={active.city} disabled={locked} onChange={(city) => patch({ city })} />
              </div>
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Port, kode, læssetid"
                value={active.accessNote}
                disabled={locked}
                multiline
                onChange={(accessNote) => patch({ accessNote })}
              />
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-2">
            <h2 className="font-serif text-2xl">Containere</h2>
            <p className="text-sm text-muted">{typeLabel(active.type)}</p>
          </div>

          {active.lines.length === 0 ? (
            <p className="py-5 text-sm text-muted">Ingen linjer endnu. Vælg fraktion og størrelse nedenfor.</p>
          ) : (
            <ul>
              {active.lines.map((line, index) => (
                <li key={line.id} className="border-b border-line py-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="min-w-0">
                      <span className="mr-3 text-sm text-muted tabular-nums">{index + 1}</span>
                      <span className="font-serif text-2xl">{line.fraction}</span>
                    </p>
                    <button
                      type="button"
                      className="h-11 shrink-0 px-2 text-sm underline disabled:opacity-40"
                      disabled={locked}
                      onClick={() => removeLine(line.id)}
                    >
                      Fjern
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-muted">{line.size}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div className="inline-flex items-stretch border border-ink">
                      <button
                        type="button"
                        className="h-12 w-12 border-r border-ink text-lg disabled:opacity-30"
                        disabled={locked || line.qty <= 1}
                        aria-label="Færre"
                        onClick={() => patchLine(line.id, { qty: line.qty - 1 })}
                      >
                        −
                      </button>
                      <span className="grid w-12 place-items-center tabular-nums">{line.qty}</span>
                      <button
                        type="button"
                        className="h-12 w-12 border-l border-ink text-lg"
                        disabled={locked}
                        aria-label="Flere"
                        onClick={() => patchLine(line.id, { qty: line.qty + 1 })}
                      >
                        +
                      </button>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <span className="text-muted">Pris</span>
                      <input
                        inputMode="numeric"
                        disabled={locked}
                        aria-label={`Pris for ${line.fraction}`}
                        className="h-12 w-24 border-b border-ink bg-transparent text-base tabular-nums outline-none"
                        value={String(line.unitPrice)}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/[^\d]/g, "");
                          patchLine(line.id, { unitPrice: digits ? Number(digits) : 0 });
                        }}
                      />
                      <span>kr./md.</span>
                    </label>
                    <p className="ml-auto font-serif text-xl tabular-nums">{kr(line.qty * line.unitPrice)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {locked ? null : (
            <div className="mt-6">
              <p className="text-xs tracking-widest text-muted uppercase">Tilføj container</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATALOG.map((item) => {
                  const on = item.id === fractionId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFractionId(on ? null : item.id)}
                      className={`h-11 border border-ink px-3 text-sm ${on ? "bg-ink text-cream" : "bg-transparent"}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              {fraction ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {fraction.sizes.map((size) => (
                    <button
                      key={size.size}
                      type="button"
                      className="h-12 border border-brass px-3 text-sm"
                      onClick={() => {
                        addLine(fraction.id, fraction.label, size.size, size.price);
                        setFractionId(null);
                      }}
                    >
                      {size.size} · {kr(size.price)}/md.
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">Vælg fraktion, derefter størrelse. To tryk.</p>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="sticky bottom-0 border-t border-ink bg-paper px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-widest text-muted uppercase">Månedligt i alt</p>
            <p className="font-serif text-4xl leading-none tabular-nums">{kr(monthTotal(active.lines))}</p>
          </div>
          <button
            type="button"
            disabled={!ready}
            onClick={() => go("place")}
            className="h-14 bg-pine px-6 text-base text-cream disabled:opacity-40"
          >
            Videre til placering
          </button>
        </div>
      </div>
    </div>
  );
}

function TypeButton({
  n,
  title,
  body,
  selected,
  disabled,
  edge,
  onClick,
}: {
  n: string;
  title: string;
  body: string;
  selected: boolean;
  disabled: boolean;
  edge?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-28 px-4 py-4 text-left disabled:opacity-60 ${edge ? "border-t border-ink sm:border-t-0 sm:border-l" : ""} ${
        selected ? "bg-ink text-cream" : "bg-paper text-ink"
      }`}
    >
      <span className={`block text-xs tracking-widest uppercase ${selected ? "text-cream/70" : "text-muted"}`}>{n}</span>
      <span className="mt-1 block font-serif text-2xl leading-tight">{title}</span>
      <span className={`mt-2 block text-sm leading-snug ${selected ? "text-cream/80" : "text-muted"}`}>{body}</span>
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  inputMode,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  inputMode?: "numeric" | "tel" | "email" | "text";
  multiline?: boolean;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {multiline ? (
        <textarea rows={2} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} disabled={disabled} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}
