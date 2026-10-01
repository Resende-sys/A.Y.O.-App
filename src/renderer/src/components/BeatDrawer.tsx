import { useEffect, useRef, useState } from 'react'
import type { Beat, BeatInput } from '../../../shared/types'
import {
  beatToInput,
  CHANNEL_OPTIONS,
  RECURRING_OPTIONS,
  BEAT_STATUS_OPTIONS,
  SALE_TYPE_OPTIONS
} from '../pages/beatMeta'

interface BeatDrawerProps {
  beat: Beat
  onClose: () => void
  onUpdated: (beat: Beat) => void
  onDeleted: (id: number) => void
}

const DEBOUNCE_MS = 600

export function BeatDrawer({
  beat,
  onClose,
  onUpdated,
  onDeleted
}: BeatDrawerProps): React.ReactElement {
  const [form, setForm] = useState<BeatInput>(() => beatToInput(beat))
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  async function save(next: BeatInput): Promise<void> {
    const updated = await window.api.beats.update(beat.id, next)
    onUpdated(updated)
  }

  function updateNow(patch: Partial<BeatInput>): void {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const next = { ...form, ...patch }
    setForm(next)
    save(next)
  }

  function updateDebounced(patch: Partial<BeatInput>): void {
    const next = { ...form, ...patch }
    setForm(next)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => save(next), DEBOUNCE_MS)
  }

  async function handleDelete(): Promise<void> {
    if (!confirm('Tem certeza que deseja excluir este registro?')) return
    await window.api.beats.remove(beat.id)
    onDeleted(beat.id)
  }

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <aside className="task-drawer">
        <button type="button" className="drawer-close" onClick={onClose}>
          ✕
        </button>

        <input
          className="drawer-title"
          value={form.name}
          placeholder="Sem título"
          onChange={(e) => updateDebounced({ name: e.target.value })}
        />

        <div className="drawer-props">
          <div className="drawer-prop">
            <span className="drawer-prop-label">Cliente</span>
            <input
              type="text"
              value={form.client ?? ''}
              onChange={(e) => updateDebounced({ client: e.target.value || null })}
            />
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Canal</span>
            <select
              value={form.channel}
              onChange={(e) => updateNow({ channel: e.target.value as BeatInput['channel'] })}
            >
              {CHANNEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Tipo</span>
            <select
              value={form.sale_type}
              onChange={(e) =>
                updateNow({ sale_type: e.target.value as BeatInput['sale_type'] })
              }
            >
              {SALE_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Status</span>
            <select
              value={form.status}
              onChange={(e) => updateNow({ status: e.target.value as BeatInput['status'] })}
            >
              {BEAT_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Recorrente?</span>
            <select
              value={form.recurring}
              onChange={(e) =>
                updateNow({ recurring: e.target.value as BeatInput['recurring'] })
              }
            >
              {RECURRING_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Valor (R$)</span>
            <input
              type="number"
              step="0.01"
              value={form.value}
              onChange={(e) => updateNow({ value: Number(e.target.value) })}
            />
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Data</span>
            <input
              type="date"
              value={form.sale_date ?? ''}
              onChange={(e) => updateNow({ sale_date: e.target.value || null })}
            />
          </div>
        </div>

        <div className="drawer-notes">
          <span className="drawer-prop-label">Notas</span>
          <textarea
            value={form.notes ?? ''}
            placeholder="Escreva mais detalhes sobre essa venda..."
            onChange={(e) => updateDebounced({ notes: e.target.value || null })}
          />
        </div>

        <button type="button" className="drawer-delete" onClick={handleDelete}>
          Excluir registro
        </button>
      </aside>
    </>
  )
}
