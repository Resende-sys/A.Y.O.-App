import { CrudPage } from '../components/CrudPage'
import type { ContractInput, Contract } from '../../../shared/types'

const emptyInput: ContractInput = {
  title: '',
  client_id: null,
  value: 0,
  status: 'ativo',
  start_date: null,
  end_date: null,
  notes: null
}

async function loadClientOptions(): Promise<{ value: number; label: string }[]> {
  const clients = await window.api.clients.list()
  return clients.map((c) => ({ value: c.id, label: c.name }))
}

export function ContractsPage(): React.ReactElement {
  return (
    <CrudPage<Contract, ContractInput>
      title="Contratos"
      api={window.api.contracts}
      emptyInput={emptyInput}
      fields={[
        { key: 'title', label: 'Título', type: 'text', required: true },
        { key: 'client_id', label: 'Cliente', type: 'relation', loadRelationOptions: loadClientOptions },
        { key: 'value', label: 'Valor (R$)', type: 'number' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { value: 'ativo', label: 'Ativo' },
            { value: 'pendente', label: 'Pendente' },
            { value: 'encerrado', label: 'Encerrado' }
          ]
        },
        { key: 'start_date', label: 'Início', type: 'date' },
        { key: 'end_date', label: 'Fim', type: 'date' },
        { key: 'notes', label: 'Observações', type: 'textarea' }
      ]}
      columns={[
        { key: 'title', label: 'Título' },
        { key: 'value', label: 'Valor', render: (r) => `R$ ${r.value.toFixed(2)}` },
        { key: 'status', label: 'Status' },
        { key: 'end_date', label: 'Fim' }
      ]}
    />
  )
}
