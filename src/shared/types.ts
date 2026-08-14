export interface Client {
  id: number
  name: string
  company: string | null
  email: string | null
  phone: string | null
  notes: string | null
  created_at: string
}
export type ClientInput = Omit<Client, 'id' | 'created_at'>

export interface Task {
  id: number
  title: string
  description: string | null
  status: 'pendente' | 'em_andamento' | 'concluida'
  priority: 'urgente' | 'alta' | 'media' | 'baixa' | 'minima'
  due_date: string | null
  client_id: number | null
  obs: string | null
  created_at: string
}
export type TaskInput = Omit<Task, 'id' | 'created_at'>

export interface Contract {
  id: number
  title: string
  client_id: number | null
  value: number
  status: 'ativo' | 'encerrado' | 'pendente'
  start_date: string | null
  end_date: string | null
  notes: string | null
  created_at: string
}
export type ContractInput = Omit<Contract, 'id' | 'created_at'>

export interface Transaction {
  id: number
  type: 'receita' | 'despesa'
  description: string
  amount: number
  date: string
  client_id: number | null
  contract_id: number | null
  created_at: string
}
export type TransactionInput = Omit<Transaction, 'id' | 'created_at'>
