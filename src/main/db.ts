import { app } from 'electron'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const dbPath = path.join(app.getPath('userData'), 'ayo.sqlite')

export const db = new DatabaseSync(dbPath, { enableForeignKeyConstraints: true })
db.exec('PRAGMA journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    company TEXT,
    email TEXT,
    phone TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pendente',
    priority TEXT NOT NULL DEFAULT 'media',
    due_date TEXT,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
    value REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'ativo',
    start_date TEXT,
    end_date TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL DEFAULT (datetime('now')),
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    contract_id INTEGER REFERENCES contracts(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS beats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    client TEXT,
    channel TEXT NOT NULL DEFAULT 'outro',
    sale_type TEXT NOT NULL DEFAULT 'outro',
    status TEXT NOT NULL DEFAULT 'a_receber',
    recurring TEXT NOT NULL DEFAULT 'nao',
    value REAL NOT NULL DEFAULT 0,
    sale_date TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

// CREATE TABLE IF NOT EXISTS não altera uma tabela que já existe num banco
// local antigo, então mudanças de coluna precisam ser aplicadas manualmente
// aqui para bancos criados por versões anteriores do app.
const taskColumns = (db.prepare('PRAGMA table_info(tasks)').all() as { name: string }[]).map(
  (c) => c.name
)
if (!taskColumns.includes('priority')) {
  db.exec("ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'media'")
}
if (taskColumns.includes('obs')) {
  db.exec('ALTER TABLE tasks DROP COLUMN obs')
}
