import { useEffect, useState } from 'react'
import { ClientsPage } from './pages/ClientsPage'
import { TasksPage } from './pages/TasksPage'
import { ContractsPage } from './pages/ContractsPage'
import { FinancePage } from './pages/FinancePage'
import { BeatsPage } from './pages/BeatsPage'

const TABS = [
  { key: 'tasks', label: 'Tarefas' },
  { key: 'clients', label: 'Clientes' },
  { key: 'contracts', label: 'Contratos' },
  { key: 'finance', label: 'Financeiro' },
  { key: 'beats', label: 'Registro de beats' }
] as const

type TabKey = (typeof TABS)[number]['key']
type Theme = 'dark' | 'light'

function App(): React.ReactElement {
  const [tab, setTab] = useState<TabKey>('tasks')
  const [sidebarOpen, setSidebarOpen] = useState(
    () => localStorage.getItem('ayo-sidebar-open') !== 'false'
  )
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('ayo-theme') as Theme | null) ?? 'dark'
  )

  useEffect(() => {
    localStorage.setItem('ayo-sidebar-open', String(sidebarOpen))
  }, [sidebarOpen])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('ayo-theme', theme)
  }, [theme])

  return (
    <div className="app">
      <button
        type="button"
        className={`sidebar-toggle ${sidebarOpen ? 'open' : 'closed'}`}
        onClick={() => setSidebarOpen((v) => !v)}
        title={sidebarOpen ? 'Ocultar menu' : 'Mostrar menu'}
      >
        {sidebarOpen ? '‹' : '›'}
      </button>

      <nav className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-inner">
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
          <div className="sidebar-footer">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title="Alternar tema"
            >
              {theme === 'dark' ? '☀' : '🌙'}
            </button>
          </div>
        </div>
      </nav>

      <main className="content">
        {tab === 'tasks' && <TasksPage />}
        {tab === 'clients' && <ClientsPage />}
        {tab === 'contracts' && <ContractsPage />}
        {tab === 'finance' && <FinancePage />}
        {tab === 'beats' && <BeatsPage />}
      </main>
    </div>
  )
}

export default App
