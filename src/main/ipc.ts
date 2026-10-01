import { ipcMain } from 'electron'
import { db } from './db'
import type {
  Client,
  ClientInput,
  Task,
  TaskInput,
  Contract,
  ContractInput,
  Transaction,
  TransactionInput,
  Beat,
  BeatInput
} from '../shared/types'

function registerCrud<TRow, TInput extends Record<string, unknown>>(
  entity: string,
  table: string,
  columns: (keyof TInput & string)[]
): void {
  const cols = columns.join(', ')
  const placeholders = columns.map((c) => `:${c}`).join(', ')
  const setClause = columns.map((c) => `${c} = :${c}`).join(', ')

  ipcMain.handle(`${entity}:list`, () => {
    return db.prepare(`SELECT * FROM ${table} ORDER BY id DESC`).all() as TRow[]
  })

  ipcMain.handle(`${entity}:create`, (_e, input: TInput) => {
    const stmt = db.prepare(`INSERT INTO ${table} (${cols}) VALUES (${placeholders})`)
    const info = stmt.run(input)
    return db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(info.lastInsertRowid) as TRow
  })

  ipcMain.handle(`${entity}:update`, (_e, id: number, input: TInput) => {
    db.prepare(`UPDATE ${table} SET ${setClause} WHERE id = :id`).run({ ...input, id })
    return db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as TRow
  })

  ipcMain.handle(`${entity}:remove`, (_e, id: number) => {
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id)
    return true
  })
}

export function registerIpcHandlers(): void {
  registerCrud<Client, ClientInput>('clients', 'clients', [
    'name',
    'company',
    'email',
    'phone',
    'notes'
  ])

  registerCrud<Task, TaskInput>('tasks', 'tasks', [
    'title',
    'description',
    'status',
    'priority',
    'due_date',
    'client_id'
  ])

  registerCrud<Contract, ContractInput>('contracts', 'contracts', [
    'title',
    'client_id',
    'value',
    'status',
    'start_date',
    'end_date',
    'notes'
  ])

  registerCrud<Transaction, TransactionInput>('transactions', 'transactions', [
    'type',
    'description',
    'amount',
    'date',
    'client_id',
    'contract_id'
  ])

  registerCrud<Beat, BeatInput>('beats', 'beats', [
    'name',
    'client',
    'channel',
    'sale_type',
    'status',
    'recurring',
    'value',
    'sale_date',
    'notes'
  ])
}
