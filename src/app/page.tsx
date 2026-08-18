export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-10">
      <div className="w-full max-w-2xl rounded-xl border border-border bg-surface p-8">
        <div className="mb-1 text-[11.5px] font-semibold uppercase tracking-wider text-accent-2">
          Fase 0 — Setup
        </div>
        <h1 className="font-serif text-3xl font-semibold text-ink">
          ADEPE · Planejamento 2027–2031
        </h1>
        <p className="mt-2 text-sm text-muted">
          Tema visual do protótipo carregado: paleta teal + dourado, Fraunces
          para títulos, Inter para corpo, IBM Plex Mono para códigos.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-chip-bg px-3 py-1 font-mono text-xs font-semibold text-primary">
            KR-03
          </span>
          <span className="rounded-full bg-chip-gold-bg px-3 py-1 font-mono text-xs font-semibold text-accent-2">
            API-001
          </span>
          <span className="rounded-full bg-success-bg px-3 py-1 text-xs font-semibold text-success">
            Completo
          </span>
          <span className="rounded-full bg-warning-bg px-3 py-1 text-xs font-semibold text-accent-2">
            Pendente
          </span>
        </div>

        <div className="mt-6 rounded-lg bg-gradient-to-br from-primary to-primary-dark p-4 text-white">
          <div className="text-xs uppercase tracking-wide text-white/70">
            Orçamento 2027
          </div>
          <div className="font-serif text-2xl font-semibold">R$ 4,8 mi</div>
        </div>
      </div>
    </main>
  );
}
