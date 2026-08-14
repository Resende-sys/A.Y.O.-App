import { useState } from 'react'
import { ClientsPage } from './pages/ClientsPage'
import { TasksPage } from './pages/TasksPage'
import { ContractsPage } from './pages/ContractsPage'
import { FinancePage } from './pages/FinancePage'

const TABS = [
  { key: 'tasks', label: 'Tarefas' },
  { key: 'clients', label: 'Clientes' },
  { key: 'contracts', label: 'Contratos' },
  { key: 'finance', label: 'Financeiro' }
] as const

type TabKey = (typeof TABS)[number]['key']

function App(): React.ReactElement {
  const [tab, setTab] = useState<TabKey>('tasks')

  return (
    <div className="app">
      <nav className="sidebar">
        <h2 className="brand">A.Y.O.</h2>
        <ul>
          {TABS.map((t) => (
            <li key={t.key}>
              <button
                className={t.key === tab ? 'active' : ''}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main className="content">
        {tab === 'tasks' && <TasksPage />}
        {tab === 'clients' && <ClientsPage />}
        {tab === 'contracts' && <ContractsPage />}
        {tab === 'finance' && <FinancePage />}
      </main>
    </div>
  )
}

export default App
