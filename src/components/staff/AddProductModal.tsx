import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { ArrowUpTrayIcon, ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { createProduct } from '../../api/staffInventory'
import type { Enterprise, InventoryVariant } from '../../types'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'N/A']
const MAX_PHOTO = 5 * 1024 * 1024
const inputClass = 'mt-1 h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-800 outline-none placeholder:font-medium placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/30'
const hintClass = 'mt-0.5 text-[9px] font-medium text-gray-400'

interface AddProductModalProps {
  hubs: Enterprise[]
  defaultHubId: string
  onClose: () => void
  onAdded: (v: InventoryVariant) => void
}

// Pop up for creating a new product variant (one SKU).
export default function AddProductModal({ hubs, defaultHubId, onClose, onAdded }: AddProductModalProps) {
  const [name, setName] = useState('')
  const [hubId, setHubId] = useState(defaultHubId)
  const [sku, setSku] = useState('')
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [stock, setStock] = useState('0')
  const [reorder, setReorder] = useState('0')
  const [price, setPrice] = useState('')
  const [photo, setPhoto] = useState('') // data URL for the preview and for the mock save
  const [photoName, setPhotoName] = useState('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function takeFile(file: File | undefined) {
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) return setError('The photo must be a PNG or JPG image.')
    if (file.size > MAX_PHOTO) return setError('The photo is too big. Please use one up to 5 MB.')
    setError('')
    const reader = new FileReader()
    reader.onload = () => {
      setPhoto(String(reader.result))
      setPhotoName(file.name)
    }
    reader.readAsDataURL(file)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    takeFile(e.dataTransfer.files[0])
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const stockNum = Number(stock)
    const reorderNum = Number(reorder)
    const priceNum = Number(price.replace(/,/g, ''))
    if (!name.trim()) return setError('Please enter the product name.')
    if (!sku.trim()) return setError('Please enter a SKU code.')
    if (!Number.isInteger(stockNum) || stockNum < 0) return setError('Please enter the initial stock (0 or more).')
    if (!Number.isInteger(reorderNum) || reorderNum < 0) return setError('Please enter the reorder point (0 or more).')
    if (price.trim() === '' || !Number.isFinite(priceNum) || priceNum < 0) return setError('Please enter the unit price.')
    setSending(true)
    try {
      const created = await createProduct({ hubId, name, color, sku, size: size && size !== 'N/A' ? size : undefined, stock: stockNum, reorderPoint: reorderNum, price: priceNum, image: photo || undefined })
      onAdded(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the product. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="add-product-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-[38rem] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="add-product-title" className="text-lg font-extrabold text-gray-900">
          Add New Product
        </h2>
        <p className="text-[11px] font-medium text-gray-500">Create a new merchandise or hatchery item variant</p>
        <hr className="mt-4 border-gray-200" />

        <div className="mt-4 grid gap-4 sm:grid-cols-[9.75rem_1fr]">
          <div className="flex flex-col">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="sr-only" aria-label="Product photo" onChange={(e) => takeFile(e.target.files?.[0])} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`flex min-h-36 w-full flex-1 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-dashed px-3 text-center transition ${dragging ? 'border-brand bg-brand/5' : 'border-gray-300 bg-white hover:bg-gray-50'}`}
            >
              {photo ? (
                <img src={photo} alt="Product preview" className="h-full w-full object-contain" />
              ) : (
                <>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                    <ArrowUpTrayIcon className="h-4 w-4 text-navy" />
                  </span>
                  <span className="text-xs font-extrabold text-gray-800">Upload Product Photo</span>
                  <span className="text-[10px] font-medium text-gray-500">Click to upload or drag &amp; drop</span>
                  <span className="text-[9px] font-medium text-gray-400">PNG or JPG, up to 5 MB</span>
                </>
              )}
            </button>
            <p className={hintClass}>{photoName ? `${photoName} · click to change` : 'A clear photo helps identify your product.'}</p>
          </div>

          <div className="grid grid-cols-2 content-start gap-x-3 gap-y-3">
            <div>
              <label htmlFor="ap-name" className="block text-[11px] font-extrabold text-gray-800">
                Product Name
              </label>
              <input id="ap-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Varsity Jacket" className={inputClass} />
            </div>
            <div>
              <label htmlFor="ap-hub" className="block text-[11px] font-extrabold text-gray-800">
                Hub / Category
              </label>
              <div className="relative">
                <select id="ap-hub" value={hubId} onChange={(e) => setHubId(e.target.value)} className={`${inputClass} appearance-none pr-8`}>
                  {hubs.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 mt-0.5 h-3 w-3 -translate-y-1/2 text-gray-500" />
              </div>
              <p className={hintClass}>Choose which hub sells this item.</p>
            </div>
            <div>
              <label htmlFor="ap-sku" className="block text-[11px] font-extrabold text-gray-800">
                SKU Code
              </label>
              <input id="ap-sku" value={sku} onChange={(e) => setSku(e.target.value.toUpperCase())} placeholder="e.g., VJ-MC-XL" className={inputClass} />
              <p className={hintClass}>Use a unique code for each product variant.</p>
            </div>
            <div>
              <label htmlFor="ap-color" className="block text-[11px] font-extrabold text-gray-800">
                Color / Variant
              </label>
              <input id="ap-color" value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g., Maroon / Classic" className={inputClass} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="ap-size" className="block text-[11px] font-extrabold text-gray-800">
              Size
            </label>
            <div className="relative">
              <select id="ap-size" value={size} onChange={(e) => setSize(e.target.value)} className={`${inputClass} appearance-none pr-8 ${size ? '' : '!text-gray-400'}`}>
                <option value="">Select size</option>
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 mt-0.5 h-3 w-3 -translate-y-1/2 text-gray-500" />
            </div>
            <p className={hintClass}>XS, S, M, L, XL, N/A</p>
          </div>
          <div>
            <label htmlFor="ap-stock" className="block text-[11px] font-extrabold text-gray-800">
              Initial Stock
            </label>
            <input id="ap-stock" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value.replace(/\D/g, ''))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="ap-reorder" className="block text-[11px] font-extrabold text-gray-800">
              Reorder Point
            </label>
            <input id="ap-reorder" inputMode="numeric" value={reorder} onChange={(e) => setReorder(e.target.value.replace(/\D/g, ''))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="ap-price" className="block text-[11px] font-extrabold text-gray-800">
              Unit Price (₱)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-xs font-semibold text-gray-500">₱</span>
              <input id="ap-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className={`${inputClass} pl-7`} />
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <hr className="mt-5 border-gray-200" />
        <div className="mt-4 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-6 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-navy px-6 py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  )
}