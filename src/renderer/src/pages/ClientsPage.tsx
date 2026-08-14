import { CrudPage } from '../components/CrudPage'
import type { ClientInput, Client } from '../../../shared/types'

const emptyInput: ClientInput = { name: '', company: null, email: null, phone: null, notes: null }

export function ClientsPage(): React.ReactElement {
  return (
    <CrudPage<Client, ClientInput>
      title="Clientes"
      api={window.api.clients}
      emptyInput={emptyInput}
      fields={[
        { key: 'name', label: 'Nome', type: 'text', required: true },
        { key: 'company', label: 'Empresa', type: 'text' },
        { key: 'email', label: 'E-mail', type: 'text' },
        { key: 'phone', label: 'Telefone', type: 'text' },
        { key: 'notes', label: 'Observações', type: 'textarea' }
      ]}
      columns={[
        { key: 'name', label: 'Nome' },
        { key: 'company', label: 'Empresa' },
        { key: 'email', label: 'E-mail' },
        { key: 'phone', label: 'Telefone' }
      ]}
    />
  )
}
