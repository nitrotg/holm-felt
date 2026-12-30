import { formatStamp, STEPS, type View } from "@/lib/felt/data";
import { useFelt } from "@/lib/felt/store";
import { FormScreen } from "./form-screen";
import { HomeScreen } from "./home-screen";
import { PlaceScreen } from "./place-screen";
import { SignScreen } from "./sign-screen";

export function FeltApp() {
  const felt = useFelt();
  const locked = (id: View) => {
    if (id === "home") return false;
    if (!felt.active) return true;
    return false;
  };

  return (
    <div className="flex h-dvh flex-col bg-paper text-ink">
      <div className="h-0.5 shrink-0 bg-brass" />
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line px-4 sm:px-5">
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-2xl leading-none">Holm</span>
          <span className="text-xs tracking-widest text-brass uppercase">Felt</span>
        </div>
        <p className="truncate text-sm text-muted">Ida Mørk · Holm Affald</p>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav className="hidden w-20 shrink-0 flex-col bg-ink text-cream lg:flex" aria-label="Trin">
          {STEPS.map((step) => {
            const on = felt.view === step.id;
            const off = locked(step.id);
            return (
              <button
                key={step.id}
                type="button"
                disabled={off}
                aria-current={on ? "step" : undefined}
                onClick={() => felt.go(step.id)}
                className={`flex flex-1 flex-col items-center justify-center gap-3 border-b border-cream/15 px-2 ${
                  on ? "bg-cream text-ink" : "bg-ink text-cream"
                } disabled:opacity-40`}
              >
                <span className="text-xs tracking-widest">{step.n}</span>
                <span className="spine font-serif text-lg">{step.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <nav className="flex shrink-0 border-b border-line lg:hidden" aria-label="Trin">
            {STEPS.map((step) => {
              const on = felt.view === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={locked(step.id)}
                  aria-current={on ? "step" : undefined}
                  onClick={() => felt.go(step.id)}
                  className={`h-12 min-w-0 flex-1 border-b-2 text-sm ${
                    on ? "border-ink text-ink" : "border-transparent text-muted"
                  } disabled:opacity-40`}
                >
                  {step.label}
                </button>
              );
            })}
          </nav>

          {felt.notice ? (
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-sheet px-4 py-2 sm:px-5" role="status">
              <p className="text-sm">{felt.notice}</p>
              <button type="button" className="h-11 shrink-0 px-2 text-sm underline" onClick={felt.dismissNotice}>
                Luk
              </button>
            </div>
          ) : null}

          {felt.active && felt.active.status === "underskrevet" && felt.view !== "home" ? (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-sheet px-4 py-2 sm:px-5">
              <p className="text-sm">
                Underskrevet {felt.active.signedAt ? formatStamp(felt.active.signedAt) : ""}
                {felt.active.signerName ? ` af ${felt.active.signerName}` : ""}.
              </p>
              <button type="button" className="h-11 border border-ink px-4 text-sm" onClick={felt.reopen}>
                Ret aftale
              </button>
            </div>
          ) : null}

          <main
            className={`min-h-0 flex-1 ${
              felt.view === "place" ? "overflow-auto lg:overflow-hidden" : "overflow-auto"
            }`}
          >
            {felt.view === "home" ? <HomeScreen /> : null}
            {felt.view === "form" && felt.active ? <FormScreen /> : null}
            {felt.view === "place" && felt.active ? <PlaceScreen /> : null}
            {felt.view === "sign" && felt.active ? <SignScreen /> : null}
          </main>
        </div>
      </div>
    </div>
  );
}
