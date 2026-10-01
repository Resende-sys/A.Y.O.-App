import { useEffect, useState } from 'react'
import type { Task, TaskInput } from '../../../shared/types'
import { TaskDrawer } from '../components/TaskDrawer'
import { PRIORITY_META, PRIORITY_OPTIONS, STATUS_META, STATUS_OPTIONS, taskToInput } from './taskMeta'

interface ClientOption {
  id: number
  name: string
}

export function TasksPage(): React.ReactElement {
  const [tasks, setTasks] = useState<Task[]>([])
  const [clients, setClients] = useState<ClientOption[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([window.api.tasks.list(), window.api.clients.list()]).then(([t, c]) => {
      setTasks(t)
      setClients(c)
      setLoading(false)
    })
  }, [])

  async function handleNewTask(): Promise<void> {
    const created = await window.api.tasks.create({
      title: '',
      description: null,
      status: 'pendente',
      priority: 'media',
      due_date: null,
      client_id: null
    })
    setTasks((prev) => [created, ...prev])
    setSelectedId(created.id)
  }

  function handleUpdated(updated: Task): void {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
  }

  function handleDeleted(id: number): void {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setSelectedId(null)
  }

  function patchTask(id: number, patch: Partial<TaskInput>): void {
    let input: TaskInput | null = null
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const next = { ...t, ...patch }
        input = taskToInput(next)
        return next
      })
    )
    if (input) {
      window.api.tasks.update(id, input).then(handleUpdated)
    }
  }

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null

  return (
    <section className="page">
      <div className="page-header">
        <h1>Tarefas</h1>
        <button type="button" className="primary-button" onClick={handleNewTask}>
          Nova tarefa
        </button>
      </div>

      {loading ? (
        <p>Carregando...</p>
      ) : tasks.length === 0 ? (
        <p className="empty">Nenhuma tarefa ainda.</p>
      ) : (
        <table className="crud-table task-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Prioridade</th>
              <th>Data</th>
              <th>Cliente</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td>
                  <input
                    className="task-title-input"
                    defaultValue={t.title}
                    placeholder="Sem título"
                    onBlur={(e) => {
                      if (e.target.value !== t.title) patchTask(t.id, { title: e.target.value })
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur()
                    }}
                  />
                </td>
                <td>
                  <select
                    className={`task-select task-badge ${STATUS_META[t.status].className}`}
                    value={t.status}
                    onChange={(e) =>
                      patchTask(t.id, { status: e.target.value as TaskInput['status'] })
                    }
                  >
                    {STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className={`task-select task-badge ${PRIORITY_META[t.priority].className}`}
                    value={t.priority}
                    onChange={(e) =>
                      patchTask(t.id, { priority: e.target.value as TaskInput['priority'] })
                    }
                  >
                    {PRIORITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="date"
                    className="task-date-input"
                    value={t.due_date ?? ''}
                    onChange={(e) => patchTask(t.id, { due_date: e.target.value || null })}
                  />
                </td>
                <td>
                  <select
                    className="task-select"
                    value={t.client_id ?? ''}
                    onChange={(e) =>
                      patchTask(t.id, {
                        client_id: e.target.value ? Number(e.target.value) : null
                      })
                    }
                  >
                    <option value="">Nenhum</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    className="open-button"
                    onClick={() => setSelectedId(t.id)}
                  >
                    Abrir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedTask && (
        <TaskDrawer
          key={selectedTask.id}
          task={selectedTask}
          clients={clients}
          onClose={() => setSelectedId(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </section>
  )
}
