import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, GripVertical, Plus, Search, TrendingUp, Trophy, Wallet } from 'lucide-react'
import { useStore } from '../store.jsx'
import {
  Avatar,
  Badge,
  Button,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  StatCard,
} from '../components/ui.jsx'
import { DEAL_STAGE_COLUMNS, DEAL_STAGES } from '../data.js'
import { cn, compactCurrency, currency, formatDate } from '../lib/utils.js'

export default function Deals() {
  const { db, addDeal, moveDeal } = useStore()
  const { deals, clients, members, settings } = db
  const code = settings.currency || 'USD'

  const [q, setQ] = useState('')
  const [ownerFilter, setOwnerFilter] = useState('all')
  const [dragOver, setDragOver] = useState(null)
  const [open, setOpen] = useState(false)

  const clientById = Object.fromEntries(clients.map((c) => [c.id, c]))
  const memberById = Object.fromEntries(members.map((m) => [m.id, m]))

  const visible = useMemo(() => {
    const s = q.trim().toLowerCase()
    return deals.filter((d) => {
      const clientName = clientById[d.clientId]?.name?.toLowerCase() || ''
      const matchesQ = !s || d.title.toLowerCase().includes(s) || clientName.includes(s)
      const matchesOwner = ownerFilter === 'all' || d.ownerId === ownerFilter
      return matchesQ && matchesOwner
    })
  }, [deals, q, ownerFilter, clientById])

  const openDeals = deals.filter((d) => d.stage !== 'won' && d.stage !== 'lost')
  const openPipeline = openDeals.reduce((sum, d) => sum + Number(d.value || 0), 0)
  const weightedForecast = openDeals.reduce(
    (sum, d) => sum + Number(d.value || 0) * ((DEAL_STAGES[d.stage]?.probability ?? 0) / 100),
    0,
  )
  const wonValue = deals.filter((d) => d.stage === 'won').reduce((sum, d) => sum + Number(d.value || 0), 0)
  const closedCount = deals.filter((d) => d.stage === 'won' || d.stage === 'lost').length
  const winRate = closedCount ? Math.round((deals.filter((d) => d.stage === 'won').length / closedCount) * 100) : 0

  const [form, setForm] = useState({
    title: '',
    clientId: clients[0]?.id ?? '',
    ownerId: members[0]?.id ?? '',
    value: '',
    stage: 'lead',
    expectedClose: '',
  })

  const submit = () => {
    if (!form.title.trim() || !form.clientId) return
    addDeal({
      title: form.title.trim(),
      clientId: form.clientId,
      ownerId: form.ownerId,
      value: Number(form.value) || 0,
      stage: form.stage,
      expectedClose: form.expectedClose || null,
    })
    setForm({
      title: '',
      clientId: clients[0]?.id ?? '',
      ownerId: members[0]?.id ?? '',
      value: '',
      stage: 'lead',
      expectedClose: '',
    })
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deals Pipeline"
        subtitle={`${openDeals.length} active deals · drag cards across stages`}
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> New deal
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open pipeline" value={compactCurrency(openPipeline, code)} icon={Briefcase} />
        <StatCard label="Weighted forecast" value={compactCurrency(Math.round(weightedForecast), code)} icon={TrendingUp} />
        <StatCard label="Won revenue" value={compactCurrency(wonValue, code)} icon={Wallet} />
        <StatCard label="Win rate" value={`${winRate}%`} icon={Trophy} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search deals or clients…" className="pl-9" />
        </div>
        <Select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className="w-auto">
          <option value="all">All owners</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {DEAL_STAGE_COLUMNS.map((stageKey, idx) => {
          const stageDeals = visible.filter((d) => d.stage === stageKey)
          const stageMeta = DEAL_STAGES[stageKey]
          const stageTotal = stageDeals.reduce((sum, d) => sum + Number(d.value || 0), 0)

          return (
            <div
              key={stageKey}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(stageKey)
              }}
              onDragLeave={() => setDragOver((c) => (c === stageKey ? null : c))}
              onDrop={(e) => {
                e.preventDefault()
                const dealId = e.dataTransfer.getData('text/plain')
                if (dealId) moveDeal(dealId, stageKey)
                setDragOver(null)
              }}
              className={cn(
                'flex flex-col rounded-2xl border bg-surface-2/60 p-3 transition-colors',
                dragOver === stageKey ? 'border-accent bg-accent-soft' : 'border-line',
              )}
            >
              <div className="mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: `var(--chart-${(idx % 5) + 1})` }} />
                  <span className="text-sm font-semibold text-fg">{stageMeta.label}</span>
                  <span className="tabular ml-auto rounded-md bg-surface-3 px-2 py-0.5 text-[11px] font-medium text-muted">
                    {stageDeals.length}
                  </span>
                </div>
                <p className="tabular mt-1 text-[11px] text-faint">{compactCurrency(stageTotal, code)}</p>
              </div>

              <div className="flex-1 space-y-2.5">
                {stageDeals.map((d) => {
                  const client = clientById[d.clientId]
                  const owner = memberById[d.ownerId]
                  return (
                    <div
                      key={d.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', d.id)}
                      className="group cursor-grab rounded-xl border border-line bg-surface p-3 shadow-card active:cursor-grabbing"
                    >
                      <div className="flex items-start gap-2">
                        <GripVertical size={14} className="mt-0.5 shrink-0 text-faint opacity-0 group-hover:opacity-100" />
                        <p className="min-w-0 flex-1 text-sm font-medium text-fg">{d.title}</p>
                      </div>
                      <Link to={`/clients/${client?.id}`} className="mt-1 block truncate pl-5 text-[11px] text-faint hover:text-accent">
                        {client?.name ?? 'Unknown client'}
                      </Link>
                      <div className="mt-2.5 flex items-center justify-between pl-5">
                        <span className="tabular text-xs font-semibold text-fg">{currency(d.value, code)}</span>
                        <Avatar name={owner?.name ?? '—'} accent={owner?.accent} size={22} />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2 pl-5">
                        <Badge tone={stageMeta.tone}>{stageMeta.probability}%</Badge>
                        <select
                          aria-label={`Change stage for ${d.title}`}
                          value={d.stage}
                          onChange={(e) => moveDeal(d.id, e.target.value)}
                          className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted focus:border-accent focus:outline-none"
                        >
                          {DEAL_STAGE_COLUMNS.map((k) => (
                            <option key={k} value={k}>
                              {DEAL_STAGES[k].label}
                            </option>
                          ))}
                        </select>
                      </div>
                      {d.expectedClose && (
                        <p className="mt-2 pl-5 text-[11px] text-faint">Close {formatDate(d.expectedClose)}</p>
                      )}
                    </div>
                  )
                })}

                {stageDeals.length === 0 && (
                  <div className="flex items-center justify-center rounded-xl border border-dashed border-line py-8 text-xs text-faint">
                    Drop deals here
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New sales deal"
        description="Track an opportunity from lead to won."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit}>
              Create deal
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Deal title" className="sm:col-span-2">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Annual Enterprise License" />
          </Field>
          <Field label="Client">
            <Select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Owner">
            <Select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={`Deal value (${code})`}>
            <Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="15000" />
          </Field>
          <Field label="Stage">
            <Select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
              {DEAL_STAGE_COLUMNS.map((k) => (
                <option key={k} value={k}>
                  {DEAL_STAGES[k].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Expected close date" className="sm:col-span-2">
            <Input type="date" value={form.expectedClose} onChange={(e) => setForm({ ...form, expectedClose: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
