import { contextBridge, ipcRenderer } from 'electron'

function crudApi<TInput, TRow>(entity: string) {
  return {
    list: (): Promise<TRow[]> => ipcRenderer.invoke(`${entity}:list`),
    create: (input: TInput): Promise<TRow> => ipcRenderer.invoke(`${entity}:create`, input),
    update: (id: number, input: TInput): Promise<TRow> =>
      ipcRenderer.invoke(`${entity}:update`, id, input),
    remove: (id: number): Promise<boolean> => ipcRenderer.invoke(`${entity}:remove`, id)
  }
}

const api = {
  clients: crudApi<
    import('../shared/types').ClientInput,
    import('../shared/types').Client
  >('clients'),
  tasks: crudApi<import('../shared/types').TaskInput, import('../shared/types').Task>('tasks'),
  contracts: crudApi<
    import('../shared/types').ContractInput,
    import('../shared/types').Contract
  >('contracts'),
  transactions: crudApi<
    import('../shared/types').TransactionInput,
    import('../shared/types').Transaction
  >('transactions'),
  beats: crudApi<import('../shared/types').BeatInput, import('../shared/types').Beat>('beats')
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
