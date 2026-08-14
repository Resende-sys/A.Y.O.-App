import { CrudPage } from '../components/CrudPage'
import type { TransactionInput, Transaction } from '../../../shared/types'

const emptyInput: TransactionInput = {
  type: 'receita',
  description: '',
  amount: 0,
  date: new Date().toISOString().slice(0, 10),
  client_id: null,
  contract_id: null
}

async function loadClientOptions(): Promise<{ value: number; label: string }[]> {
  const clients = await window.api.clients.list()
  return clients.map((c) => ({ value: c.id, label: c.name }))
}

async function loadContractOptions(): Promise<{ value: number; label: string }[]> {
  const contracts = await window.api.contracts.list()
  return contracts.map((c) => ({ value: c.id, label: c.title }))
}

export function FinancePage(): React.ReactElement {
  return (
    <CrudPage<Transaction, TransactionInput>
      title="Financeiro"
      api={window.api.transactions}
      emptyInput={emptyInput}
      fields={[
        {
          key: 'type',
          label: 'Tipo',
          type: 'select',
          options: [
            { value: 'receita', label: 'Receita' },
            { value: 'despesa', label: 'Despesa' }
          ]
        },
        { key: 'description', label: 'Descrição', type: 'text', required: true },
        { key: 'amount', label: 'Valor (R$)', type: 'number', required: true },
        { key: 'date', label: 'Data', type: 'date' },
        { key: 'client_id', label: 'Cliente', type: 'relation', loadRelationOptions: loadClientOptions },
        {
          key: 'contract_id',
          label: 'Contrato',
          type: 'relation',
          loadRelationOptions: loadContractOptions
        }
      ]}
      columns={[
        { key: 'type', label: 'Tipo' },
        { key: 'description', label: 'Descrição' },
        { key: 'amount', label: 'Valor', render: (r) => `R$ ${r.amount.toFixed(2)}` },
        { key: 'date', label: 'Data' }
      ]}
    />
  )
}
