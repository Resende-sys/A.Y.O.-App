import { useEffect, useState } from 'react'
import type { Task } from '../../../shared/types'
import { TaskDrawer } from '../components/TaskDrawer'
import { PRIORITY_META, STATUS_META } from './taskMeta'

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

  function clientName(id: number | null): string {
    if (id == null) return '—'
    return clients.find((c) => c.id === id)?.name ?? '—'
  }

  async function handleNewTask(): Promise<void> {
    const created = await window.api.tasks.create({
      title: '',
      description: null,
      status: 'pendente',
      priority: 'media',
      due_date: null,
      client_id: null,
      obs: null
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
              <th>Obs</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} onClick={() => setSelectedId(t.id)}>
                <td>{t.title || 'Sem título'}</td>
                <td>
                  <span className={`task-badge ${STATUS_META[t.status].className}`}>
                    {STATUS_META[t.status].label}
                  </span>
                </td>
                <td>
                  <span className={`task-badge ${PRIORITY_META[t.priority].className}`}>
                    {PRIORITY_META[t.priority].label}
                  </span>
                </td>
                <td>{t.due_date ?? '—'}</td>
                <td>{clientName(t.client_id)}</td>
                <td className="task-obs">{t.obs ?? '—'}</td>
                <td>
                  <button
                    type="button"
                    className="open-button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedId(t.id)
                    }}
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
