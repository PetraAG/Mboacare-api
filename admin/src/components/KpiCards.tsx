interface KpiCard {
  label: string
  value: number
  hint?: string
}

export function KpiCards({ cards }: { cards: KpiCard[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className="mt-2 text-3xl font-semibold text-teal-800">{card.value}</p>
          {card.hint ? <p className="mt-1 text-xs text-slate-400">{card.hint}</p> : null}
        </div>
      ))}
    </div>
  )
}
