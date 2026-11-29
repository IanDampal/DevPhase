interface TabPillsProps<T extends string> {
  tabs: { id: T; label: string }[]
  active: T
  onChange: (id: T) => void
}

export default function TabPills<T extends string>({ tabs, active, onChange }: TabPillsProps<T>) {
  return (
    <div role="tablist" className="flex gap-3">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={active === t.id}
          onClick={() => onChange(t.id)}
          className={`rounded-full px-5 py-2 text-sm font-extrabold shadow-md transition ${
            active === t.id ? 'bg-navy text-white' : 'bg-white text-navy'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}