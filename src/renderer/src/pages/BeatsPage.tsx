import { useEffect, useState } from 'react'
import type { Beat, BeatInput } from '../../../shared/types'
import { BeatDrawer } from '../components/BeatDrawer'
import {
  beatToInput,
  CHANNEL_META,
  CHANNEL_OPTIONS,
  RECURRING_META,
  RECURRING_OPTIONS,
  BEAT_STATUS_META,
  BEAT_STATUS_OPTIONS,
  SALE_TYPE_META,
  SALE_TYPE_OPTIONS
} from './beatMeta'

export function BeatsPage(): React.ReactElement {
  const [beats, setBeats] = useState<Beat[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.api.beats.list().then((data) => {
      setBeats(data)
      setLoading(false)
    })
  }, [])

  async function handleNewBeat(): Promise<void> {
    const created = await window.api.beats.create({
      name: '',
      client: null,
      channel: 'outro',
      sale_type: 'outro',
      status: 'a_receber',
      recurring: 'nao',
      value: 0,
      sale_date: null,
      notes: null
    })
    setBeats((prev) => [created, ...prev])
    setSelectedId(created.id)
  }

  function handleUpdated(updated: Beat): void {
    setBeats((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
  }

  function handleDeleted(id: number): void {
    setBeats((prev) => prev.filter((b) => b.id !== id))
    setSelectedId(null)
  }

  function patchBeat(id: number, patch: Partial<BeatInput>): void {
    let input: BeatInput | null = null
    setBeats((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b
        const next = { ...b, ...patch }
        input = beatToInput(next)
        return next
      })
    )
    if (input) {
      window.api.beats.update(id, input).then(handleUpdated)
    }
  }

  const selectedBeat = beats.find((b) => b.id === selectedId) ?? null

  return (
    <section className="page">
      <div className="page-header">
        <h1>Registro de beats</h1>
        <button type="button" className="primary-button" onClick={handleNewBeat}>
          Nova venda
        </button>
      </div>

      {loading ? (
        <p>Carregando...</p>
      ) : beats.length === 0 ? (
        <p className="empty">Nenhuma venda registrada ainda.</p>
      ) : (
        <table className="crud-table task-table">
          <thead>
            <tr>
              <th>Beat</th>
              <th>Cliente</th>
              <th>Canal</th>
              <th>Tipo de venda</th>
              <th>Status</th>
              <th>Recorrente?</th>
              <th>Valor</th>
              <th>Data</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {beats.map((b) => (
              <tr key={b.id}>
                <td>
                  <input
                    className="task-title-input"
                    defaultValue={b.name}
                    placeholder="Sem título"
                    onBlur={(e) => {
                      if (e.target.value !== b.name) patchBeat(b.id, { name: e.target.value })
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur()
                    }}
                  />
                </td>
                <td>
                  <input
                    className="task-title-input"
                    defaultValue={b.client ?? ''}
                    placeholder="—"
                    onBlur={(e) => {
                      if (e.target.value !== (b.client ?? '')) {
                        patchBeat(b.id, { client: e.target.value || null })
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur()
                    }}
                  />
                </td>
                <td>
                  <select
                    className={`task-select task-badge ${CHANNEL_META[b.channel].className}`}
                    value={b.channel}
                    onChange={(e) =>
                      patchBeat(b.id, { channel: e.target.value as BeatInput['channel'] })
                    }
                  >
                    {CHANNEL_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className={`task-select task-badge ${SALE_TYPE_META[b.sale_type].className}`}
                    value={b.sale_type}
                    onChange={(e) =>
                      patchBeat(b.id, { sale_type: e.target.value as BeatInput['sale_type'] })
                    }
                  >
                    {SALE_TYPE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className={`task-select task-badge ${BEAT_STATUS_META[b.status].className}`}
                    value={b.status}
                    onChange={(e) =>
                      patchBeat(b.id, { status: e.target.value as BeatInput['status'] })
                    }
                  >
                    {BEAT_STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className={`task-select task-badge ${RECURRING_META[b.recurring].className}`}
                    value={b.recurring}
                    onChange={(e) =>
                      patchBeat(b.id, { recurring: e.target.value as BeatInput['recurring'] })
                    }
                  >
                    {RECURRING_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className="task-date-input"
                    defaultValue={b.value}
                    onBlur={(e) => {
                      const num = Number(e.target.value)
                      if (num !== b.value) patchBeat(b.id, { value: num })
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur()
                    }}
                  />
                </td>
                <td>
                  <input
                    type="date"
                    className="task-date-input"
                    value={b.sale_date ?? ''}
                    onChange={(e) => patchBeat(b.id, { sale_date: e.target.value || null })}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="open-button"
                    onClick={() => setSelectedId(b.id)}
                  >
                    Abrir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedBeat && (
        <BeatDrawer
          key={selectedBeat.id}
          beat={selectedBeat}
          onClose={() => setSelectedId(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </section>
  )
}
