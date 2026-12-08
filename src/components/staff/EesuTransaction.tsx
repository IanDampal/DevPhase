import { useEffect, useMemo, useState } from 'react'
import { getEnterprises, getPosProducts, submitTransaction } from '../../api/staffTransaction'
import AddEnterpriseModal from './AddEnterpriseModal'
import HarvestLog from './HarvestLog'
import PosProductCard from './PosProductCard'
import TransactionPanel, { type CheckoutState } from './TransactionPanel'
import type { CartLine, Enterprise, PosProduct } from '../../types'

const EMPTY_CHECKOUT: CheckoutState = { buyerType: 'employee', employeeName: '', employeeId: '', paymentMethod: 'Salary Deduction' }

// EESU side of the transaction page: enterprise tabs, then either the POS (products + cart) or the sales figure log.
export default function EesuTransaction({ search }: { search: string }) {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([])
  const [activeId, setActiveId] = useState('')
  const [products, setProducts] = useState<PosProduct[] | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [carts, setCarts] = useState<Record<string, CartLine[]>>({}) // one cart per enterprise
  const [checkout, setCheckout] = useState<CheckoutState>(EMPTY_CHECKOUT)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)

  const active = enterprises.find((e) => e.id === activeId)
  const lines = carts[activeId] ?? []

  useEffect(() => {
    let cancelled = false
    getEnterprises().then((list) => {
      if (cancelled) return
      setEnterprises(list)
      setActiveId(list[0]?.id ?? '')
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    getPosProducts(activeId).then((list) => {
      if (!cancelled) setProducts(list)
    })
    return () => {
      cancelled = true
    }
  }, [activeId])

  // short messages (like "Only 2 left") disappear by themselves
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(id)
  }, [notice])

  const visible = useMemo(() => (products ?? []).filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())), [products, search])

  function setLines(next: CartLine[]) {
    setCarts((c) => ({ ...c, [activeId]: next }))
    setSuccess('')
    setError('')
  }

  function selectEnterprise(next: Enterprise) {
    if (next.id === activeId) return
    setProducts(null)
    setNotice('')
    setActiveId(next.id)
    setError('')
    setSuccess('')
    // keep the payment method valid for this enterprise
    if (!next.payments.includes(checkout.paymentMethod)) setCheckout({ ...checkout, paymentMethod: next.payments[0] ?? 'Cash' })
  }

  function handleAdd(product: PosProduct, size?: string) {
    const max = size && product.sizeStock ? (product.sizeStock[size] ?? 0) : product.stock
    const key = `${product.id}-${size ?? ''}`
    const existing = lines.find((l) => l.key === key)
    if (existing) {
      if (existing.qty >= max) return setNotice(`Only ${max} left in stock.`)
      return setLines(lines.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)))
    }
    setLines([...lines, { key, productId: product.id, name: product.name, image: product.image, size, price: product.price, qty: 1, max }])
  }

  function handleQty(key: string, qty: number) {
    if (qty <= 0) return setLines(lines.filter((l) => l.key !== key))
    setLines(lines.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, l.max) } : l)))
  }

  async function handleSubmit() {
    if (!active) return
    setError('')
    setSuccess('')
    if (checkout.buyerType === 'employee' && (!checkout.employeeName.trim() || !checkout.employeeId.trim())) {
      return setError('Please enter the employee name and ID number.')
    }
    setSending(true)
    try {
      const result = await submitTransaction({
        enterpriseId: active.id,
        items: lines.map((l) => ({ productId: l.productId, size: l.size, qty: l.qty })),
        buyerType: checkout.buyerType,
        employeeName: checkout.employeeName.trim() || undefined,
        employeeId: checkout.employeeId.trim() || undefined,
        paymentMethod: checkout.paymentMethod,
      })
      setCarts((c) => ({ ...c, [active.id]: [] }))
      setCheckout({ ...checkout, employeeName: '', employeeId: '' })
      setSuccess(`${result.kind} ${result.receiptNo} issued.`)
      getPosProducts(active.id).then(setProducts) // the sold units are now out of stock
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete the transaction. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function handleCancel() {
    setLines([])
    setCheckout({ ...EMPTY_CHECKOUT, paymentMethod: active?.payments.includes('Salary Deduction') ? 'Salary Deduction' : (active?.payments[0] ?? 'Cash') })
  }

  const tabs = (
    <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Enterprises">
      {enterprises.map((e) => (
        <button
          key={e.id}
          type="button"
          role="tab"
          aria-selected={e.id === activeId}
          onClick={() => selectEnterprise(e)}
          className={`rounded-full px-6 py-2 text-[11px] font-extrabold tracking-wide shadow-sm transition ${e.id === activeId ? 'bg-navy text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
        >
          {e.label}
        </button>
      ))}
      <button type="button" onClick={() => setAddOpen(true)} className="rounded-full bg-white px-4 py-2 text-[11px] font-bold text-gray-600 shadow-sm transition hover:bg-gray-50">
        + Add
      </button>
    </div>
  )

  return (
    <>
      {active?.workflow === 'logging' ? (
        <div className="space-y-4">
          {tabs}
          <HarvestLog key={active.id} enterprise={active} />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_440px]">
          <section>
            {tabs}

            <div className="mt-3 flex items-center justify-between">
              <p className="text-[9px] font-bold text-gray-500">PRODUCTS</p>
              {notice && (
                <p role="status" className="rounded-full bg-red-50 px-3 py-0.5 text-[10px] font-bold text-red-600">
                  {notice}
                </p>
              )}
            </div>

            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              {!products && <p className="col-span-full py-10 text-center text-sm font-semibold text-gray-500">Loading products...</p>}
              {visible.map((p) => (
                <PosProductCard key={`${activeId}-${p.id}`} product={p} onAdd={handleAdd} />
              ))}
              {products && visible.length === 0 && (
                <p className="col-span-full py-10 text-center text-sm font-semibold text-gray-500">{search ? 'No products match your search.' : 'No products yet.'}</p>
              )}
            </div>
          </section>

          <div className="min-w-0">
            <TransactionPanel
              lines={lines}
              checkout={checkout}
              accepted={active?.payments ?? ['Cash']}
              error={error}
              success={success}
              sending={sending}
              onQty={handleQty}
              onCheckout={(patch) => setCheckout({ ...checkout, ...patch })}
              onCancel={handleCancel}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      )}

      {addOpen && (
        <AddEnterpriseModal
          onClose={() => setAddOpen(false)}
          onAdded={(e) => {
            setEnterprises((list) => [...list, e])
            selectEnterprise(e)
          }}
        />
      )}
    </>
  )
}