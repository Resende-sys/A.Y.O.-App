import { useEffect, useRef, useState } from 'react'
import type { Task, TaskInput } from '../../../shared/types'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../pages/taskMeta'

interface ClientOption {
  id: number
  name: string
}

interface TaskDrawerProps {
  task: Task
  clients: ClientOption[]
  onClose: () => void
  onUpdated: (task: Task) => void
  onDeleted: (id: number) => void
}

function toInput(task: Task): TaskInput {
  return {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    due_date: task.due_date,
    client_id: task.client_id,
    obs: task.obs
  }
}

const DEBOUNCE_MS = 600

export function TaskDrawer({
  task,
  clients,
  onClose,
  onUpdated,
  onDeleted
}: TaskDrawerProps): React.ReactElement {
  const [form, setForm] = useState<TaskInput>(() => toInput(task))
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  async function save(next: TaskInput): Promise<void> {
    const updated = await window.api.tasks.update(task.id, next)
    onUpdated(updated)
  }

  function updateNow(patch: Partial<TaskInput>): void {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const next = { ...form, ...patch }
    setForm(next)
    save(next)
  }

  function updateDebounced(patch: Partial<TaskInput>): void {
    const next = { ...form, ...patch }
    setForm(next)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => save(next), DEBOUNCE_MS)
  }

  async function handleDelete(): Promise<void> {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return
    await window.api.tasks.remove(task.id)
    onDeleted(task.id)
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
          value={form.title}
          placeholder="Sem título"
          onChange={(e) => updateDebounced({ title: e.target.value })}
        />

        <div className="drawer-props">
          <div className="drawer-prop">
            <span className="drawer-prop-label">Data</span>
            <input
              type="date"
              value={form.due_date ?? ''}
              onChange={(e) => updateNow({ due_date: e.target.value || null })}
            />
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Prioridade</span>
            <select
              value={form.priority}
              onChange={(e) =>
                updateNow({ priority: e.target.value as TaskInput['priority'] })
              }
            >
              {PRIORITY_OPTIONS.map((o) => (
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
              onChange={(e) => updateNow({ status: e.target.value as TaskInput['status'] })}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Cliente</span>
            <select
              value={form.client_id ?? ''}
              onChange={(e) =>
                updateNow({ client_id: e.target.value ? Number(e.target.value) : null })
              }
            >
              <option value="">Nenhum</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="drawer-prop">
            <span className="drawer-prop-label">Obs</span>
            <input
              type="text"
              value={form.obs ?? ''}
              onChange={(e) => updateDebounced({ obs: e.target.value || null })}
            />
          </div>
        </div>

        <div className="drawer-notes">
          <span className="drawer-prop-label">Notas</span>
          <textarea
            value={form.description ?? ''}
            placeholder="Escreva mais detalhes sobre a tarefa..."
            onChange={(e) => updateDebounced({ description: e.target.value || null })}
          />
        </div>

        <button type="button" className="drawer-delete" onClick={handleDelete}>
          Excluir tarefa
        </button>
      </aside>
    </>
  )
}
