import { useMemo, useState } from 'react'
import { AlertTriangle, Boxes, Minus, PackageCheck, PackageX, Plus, Search, Wallet } from 'lucide-react'
import { useStore } from '../store.jsx'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  StatCard,
  Tabs,
} from '../components/ui.jsx'
import { compactCurrency, currency } from '../lib/utils.js'

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'in_stock', label: 'In stock' },
  { value: 'low', label: 'Low stock' },
  { value: 'out', label: 'Out of stock' },
]

function stockMeta(p) {
  if (p.stock <= 0) return { key: 'out', label: 'Out of stock', tone: 'danger' }
  if (p.stock <= p.reorderLevel) return { key: 'low', label: 'Low stock', tone: 'warn' }
  return { key: 'in_stock', label: 'In stock', tone: 'success' }
}

export default function Inventory() {
  const { db, addProduct, adjustStock } = useStore()
  const { products, settings } = db
  const code = settings.currency || 'USD'

  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return products.filter((p) => {
      const status = stockMeta(p).key
      const matchesTab = tab === 'all' || status === tab
      const matchesQ =
        !s ||
        p.name.toLowerCase().includes(s) ||
        p.sku.toLowerCase().includes(s) ||
        p.category.toLowerCase().includes(s) ||
        (p.supplier || '').toLowerCase().includes(s)
      return matchesTab && matchesQ
    })
  }, [products, tab, q])

  const totalUnits = products.reduce((sum, p) => sum + Number(p.stock || 0), 0)
  const stockValue = products.reduce((sum, p) => sum + Number(p.stock || 0) * Number(p.unitPrice || 0), 0)
  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel).length
  const outCount = products.filter((p) => p.stock <= 0).length

  const [form, setForm] = useState({
    sku: `SKU-${101 + products.length}`,
    name: '',
    category: 'Hardware',
    unitPrice: '',
    stock: '10',
    reorderLevel: '5',
    supplier: '',
  })

  const submit = () => {
    if (!form.name.trim() || !form.sku.trim()) return
    addProduct({
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category,
      unitPrice: Number(form.unitPrice) || 0,
      stock: Math.max(0, Number(form.stock) || 0),
      reorderLevel: Math.max(0, Number(form.reorderLevel) || 0),
      supplier: form.supplier.trim() || 'Internal',
    })
    setForm({
      sku: `SKU-${102 + products.length}`,
      name: '',
      category: 'Hardware',
      unitPrice: '',
      stock: '10',
      reorderLevel: '5',
      supplier: '',
    })
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        subtitle={`${products.length} SKUs · ${totalUnits} total units in stock`}
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add product
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total SKUs" value={products.length} icon={Boxes} />
        <StatCard label="Inventory value" value={compactCurrency(stockValue, code)} icon={Wallet} />
        <StatCard label="Low stock alerts" value={lowCount} icon={AlertTriangle} />
        <StatCard label="Out of stock" value={outCount} icon={PackageX} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />
        <div className="relative w-full max-w-xs">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search SKU, name, supplier…" className="pl-9" />
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={PackageCheck}
            title="No matching products"
            description="Adjust your filter or add a new SKU to inventory."
            action={
              <Button variant="primary" onClick={() => setOpen(true)}>
                <Plus size={16} /> Add product
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Supplier</th>
                  <th className="px-5 py-3 text-right">Unit price</th>
                  <th className="px-5 py-3 text-center">Stock</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((p) => {
                  const status = stockMeta(p)
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-surface-2">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-fg">{p.name}</p>
                        <p className="text-[11px] text-faint">{p.sku}</p>
                      </td>
                      <td className="px-5 py-3.5 text-muted">{p.category}</td>
                      <td className="px-5 py-3.5 text-muted">{p.supplier}</td>
                      <td className="tabular px-5 py-3.5 text-right font-medium text-fg">{currency(p.unitPrice, code)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease stock for ${p.name}`}
                            onClick={() => adjustStock(p.id, p.stock - 1)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="tabular w-10 text-center font-medium text-fg">{p.stock}</span>
                          <button
                            type="button"
                            aria-label={`Increase stock for ${p.name}`}
                            onClick={() => adjustStock(p.id, p.stock + 1)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add inventory product"
        description="Track stock levels, pricing, and supplier details."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit}>
              Save product
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Product name" className="sm:col-span-2">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Barcode Scanner Pro" />
          </Field>
          <Field label="SKU">
            <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="SKU-107" />
          </Field>
          <Field label="Category">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Hardware</option>
              <option>Software</option>
              <option>Service</option>
              <option>Supplies</option>
            </Select>
          </Field>
          <Field label={`Unit price (${code})`}>
            <Input type="number" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} placeholder="250" />
          </Field>
          <Field label="Supplier">
            <Input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} placeholder="Axis Devices" />
          </Field>
          <Field label="Initial stock">
            <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </Field>
          <Field label="Reorder alert level">
            <Input type="number" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
