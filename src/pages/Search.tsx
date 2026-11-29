import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { search } from '../api/search'
import ItemCard from '../components/ItemCard'
import type { ProductCategory, SearchResult } from '../types'

type Filter = ProductCategory | 'all'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'panika', label: 'Panika' },
  { id: 'hatchery', label: 'Hatchery' },
  { id: 'hostel', label: 'Hostel' },
]

const RECENT_KEY = 'sims-recent-searches'
const MAX_RECENT = 5

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function saveRecent(list: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list))
  } catch {
    /* storage blocked: skip */
  }
}

export default function Search() {
  // The search lives in the address (?q=...&cat=...) so Back from an item returns to the same results.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const filter = (params.get('cat') as Filter | null) ?? 'all'

  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(() => query.trim().length > 0)
  const [recent, setRecent] = useState<string[]>(loadRecent)

  useEffect(() => {
    if (!query.trim()) return
    let cancelled = false
    search(query, filter).then((r) => {
      if (!cancelled) {
        setResults(r)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [query, filter])

  function update(next: { q?: string; cat?: Filter }) {
    const q = next.q ?? query
    const cat = next.cat ?? filter
    const p = new URLSearchParams()
    if (q) p.set('q', q)
    if (cat !== 'all') p.set('cat', cat)
    setLoading(Boolean(q.trim()))
    setParams(p, { replace: true })
  }

  function remember(term: string) {
    const t = term.trim()
    if (!t) return
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, MAX_RECENT)
    setRecent(next)
    saveRecent(next)
  }

  const hasQuery = query.trim().length > 0

  return (
    <div className="px-4 pt-5">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          remember(query)
        }}
        role="search"
        className="flex items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2.5 shadow-md"
      >
        <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-gray-500" />
        <input
          type="search"
          value={query}
          onChange={(e) => update({ q: e.target.value })}
          placeholder="Search products, harvests, rooms"
          aria-label="Search"
          autoFocus
          className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-gray-800 outline-none placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => update({ q: '' })}
            aria-label="Clear search"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-400 text-white"
          >
            <XMarkIcon className="h-3 w-3" />
          </button>
        )}
      </form>

      <div className="mt-4 flex gap-2.5" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => update({ cat: f.id })}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold shadow ${filter === f.id ? 'bg-navy text-white' : 'bg-white text-navy'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {recent.length > 0 && (
        <section className="mt-4" aria-label="Recent searches">
          <h2 className="text-[11px] font-extrabold text-navy">Recent Searches</h2>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {recent.map((r) => (
              <button
                key={r}
                onClick={() => update({ q: r })}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  r.toLowerCase() === query.trim().toLowerCase()
                    ? 'border border-gold bg-gold/25 text-navy'
                    : 'bg-white/90 text-gray-600 shadow-sm'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-navy">Search Results</h2>
        {hasQuery && !loading && (
          <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-extrabold text-black">
            {results.length} {results.length === 1 ? 'match' : 'matches'}
          </span>
        )}
      </div>

      {!hasQuery ? (
        <p className="mt-6 text-center text-sm font-semibold text-gray-500">
          Type a name to find merchandise, hatchery harvests, or hostel rooms.
        </p>
      ) : loading ? (
        <p className="mt-6 text-center text-sm font-semibold text-gray-500">Searching...</p>
      ) : results.length === 0 ? (
        <p className="mt-6 text-center text-sm font-semibold text-gray-500">
          No results for &quot;{query}&quot;. Try another word.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-4">
          {results.map((r) => (
            <ItemCard
              key={r.key}
              title={r.title}
              to={r.to}
              image={r.image}
              priceText={r.priceText}
              status={r.status}
              onOpen={() => remember(query)}
            />
          ))}
        </div>
      )}
    </div>
  )
}