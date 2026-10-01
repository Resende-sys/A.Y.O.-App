import type { Task, TaskInput } from '../../../shared/types'

interface Meta {
  label: string
  className: string
}

export const STATUS_META: Record<Task['status'], Meta> = {
  pendente: { label: 'To-Do', className: 'badge-gray' },
  em_andamento: { label: 'Em Andamento', className: 'badge-blue' },
  concluida: { label: 'Concluído', className: 'badge-green' }
}

export const STATUS_OPTIONS = (
  Object.keys(STATUS_META) as Task['status'][]
).map((value) => ({ value, label: STATUS_META[value].label }))

export const PRIORITY_META: Record<Task['priority'], Meta> = {
  urgente: { label: 'Urgente', className: 'badge-red' },
  alta: { label: 'Alta', className: 'badge-pink' },
  media: { label: 'Média', className: 'badge-yellow' },
  baixa: { label: 'Baixa', className: 'badge-teal' },
  minima: { label: 'Mínima', className: 'badge-blue' }
}

export const PRIORITY_OPTIONS = (
  Object.keys(PRIORITY_META) as Task['priority'][]
).map((value) => ({ value, label: PRIORITY_META[value].label }))

export function taskToInput(task: Task): TaskInput {
  return {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    due_date: task.due_date,
    client_id: task.client_id
  }
}
