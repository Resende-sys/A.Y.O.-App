import { useEffect, useMemo, useState } from 'react'

export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'select' | 'relation'

export interface RelationOption {
  value: number
  label: string
}

export interface FieldConfig<TInput> {
  key: keyof TInput & string
  label: string
  type: FieldType
  required?: boolean
  options?: { value: string; label: string }[]
  loadRelationOptions?: () => Promise<RelationOption[]>
}

export interface ColumnConfig<TRow> {
  key: keyof TRow & string
  label: string
  render?: (row: TRow) => string
}

interface CrudApi<TRow, TInput> {
  list: () => Promise<TRow[]>
  create: (input: TInput) => Promise<TRow>
  update: (id: number, input: TInput) => Promise<TRow>
  remove: (id: number) => Promise<boolean>
}

interface CrudPageProps<TRow extends { id: number }, TInput extends Record<string, unknown>> {
  title: string
  api: CrudApi<TRow, TInput>
  fields: FieldConfig<TInput>[]
  columns: ColumnConfig<TRow>[]
  emptyInput: TInput
}

export function CrudPage<TRow extends { id: number }, TInput extends Record<string, unknown>>({
  title,
  api,
  fields,
  columns,
  emptyInput
}: CrudPageProps<TRow, TInput>): React.ReactElement {
  const [rows, setRows] = useState<TRow[]>([])
  const [form, setForm] = useState<TInput>(emptyInput)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [relationOptions, setRelationOptions] = useState<Record<string, RelationOption[]>>({})
  const [loading, setLoading] = useState(true)

  const relationFields = useMemo(() => fields.filter((f) => f.type === 'relation'), [fields])

  async function refresh(): Promise<void> {
    setLoading(true)
    const data = await api.list()
    setRows(data)
    setLoading(false)
  }

  useEffect(() => {
    refresh()
    relationFields.forEach(async (f) => {
      if (!f.loadRelationOptions) return
      const options = await f.loadRelationOptions()
      setRelationOptions((prev) => ({ ...prev, [f.key]: options }))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateField(key: keyof TInput & string, value: unknown): void {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (editingId != null) {
      await api.update(editingId, form)
    } else {
      await api.create(form)
    }
    setForm(emptyInput)
    setEditingId(null)
    await refresh()
  }

  function startEdit(row: TRow): void {
    const next = { ...emptyInput }
    for (const f of fields) {
      ;(next as Record<string, unknown>)[f.key] = (row as unknown as Record<string, unknown>)[
        f.key
      ]
    }
    setForm(next)
    setEditingId(row.id)
  }

  async function handleDelete(id: number): Promise<void> {
    if (!confirm('Tem certeza que deseja excluir este registro?')) return
    await api.remove(id)
    if (editingId === id) {
      setEditingId(null)
      setForm(emptyInput)
    }
    await refresh()
  }

  function cancelEdit(): void {
    setEditingId(null)
    setForm(emptyInput)
  }

  return (
    <section className="page">
      <h1>{title}</h1>

      <form className="crud-form" onSubmit={handleSubmit}>
        {fields.map((f) => (
          <label key={f.key} className="field">
            <span>{f.label}</span>
            {f.type === 'textarea' ? (
              <textarea
                value={(form[f.key] as string) ?? ''}
                required={f.required}
                onChange={(e) => updateField(f.key, e.target.value)}
              />
            ) : f.type === 'select' ? (
              <select
                value={(form[f.key] as string) ?? ''}
                required={f.required}
                onChange={(e) => updateField(f.key, e.target.value)}
              >
                <option value="">Selecione...</option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : f.type === 'relation' ? (
              <select
                value={(form[f.key] as number | null) ?? ''}
                onChange={(e) =>
                  updateField(f.key, e.target.value ? Number(e.target.value) : null)
                }
              >
                <option value="">Nenhum</option>
                {(relationOptions[f.key] ?? []).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                value={(form[f.key] as string | number) ?? ''}
                required={f.required}
                step={f.type === 'number' ? '0.01' : undefined}
                onChange={(e) =>
                  updateField(
                    f.key,
                    f.type === 'number' ? Number(e.target.value) : e.target.value
                  )
                }
              />
            )}
          </label>
        ))}
        <div className="form-actions">
          <button type="submit">{editingId != null ? 'Salvar' : 'Adicionar'}</button>
          {editingId != null && (
            <button type="button" className="secondary" onClick={cancelEdit}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p>Carregando...</p>
      ) : rows.length === 0 ? (
        <p className="empty">Nenhum registro ainda.</p>
      ) : (
        <table className="crud-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => (
                  <td key={c.key}>
                    {c.render ? c.render(row) : String(row[c.key] ?? '')}
                  </td>
                ))}
                <td className="row-actions">
                  <button type="button" onClick={() => startEdit(row)}>
                    Editar
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(row.id)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
