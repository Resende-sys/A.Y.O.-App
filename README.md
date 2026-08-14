# A.Y.O. — Hub de Produtividade

Aplicativo desktop local (Windows/Mac/Linux) para organizar tarefas, clientes,
contratos e finanças em um só lugar. Roda 100% na sua máquina — os dados
ficam salvos num arquivo SQLite local, nada vai para a nuvem.

## Stack

- **Electron** — empacota a interface web como um app desktop de verdade.
- **React + TypeScript** — interface (pasta `src/renderer`).
- **node:sqlite** — banco de dados SQLite embutido no próprio Node.js/Electron
  (não precisa instalar nada extra, nem compilador C++).
- **electron-vite** — ferramenta de build/dev com hot-reload.

## Como rodar

Pré-requisito: [Node.js LTS](https://nodejs.org) instalado (já está, se você
seguiu a configuração inicial).

```bash
npm install     # instala as dependências (só precisa rodar 1x, ou quando mudar algo no package.json)
npm run dev     # abre o app com hot-reload (editar o código atualiza a tela na hora)
```

Outros comandos úteis:

```bash
npm run build   # gera a versão de produção em out/
npm run start   # roda a versão de produção (out/) sem hot-reload
npm run lint    # checa erros de estilo/qualidade de código
npm run format  # formata o código automaticamente (Prettier)
```

## Onde ficam os dados

O banco SQLite (`ayo.sqlite`) é criado automaticamente na pasta de dados do
usuário do Electron, algo como:

```
C:\Users\<seu-usuário>\AppData\Roaming\ayo-app\ayo.sqlite
```

Esse arquivo **não** é versionado no Git (está no `.gitignore`) — é só seu,
local, e fica fora do repositório.

## Estrutura do projeto

```
src/
  main/            processo principal do Electron (roda em Node.js puro)
    index.ts        cria a janela do app
    db.ts            abre o banco SQLite e cria as tabelas
    ipc.ts            expõe as operações de banco (list/create/update/remove) via IPC
  preload/          ponte seguindo entre o processo principal e a interface
    index.ts          expõe `window.api.*` para o React usar
  shared/
    types.ts          tipos TypeScript compartilhados (Tarefa, Cliente, Contrato, Transação)
  renderer/         a interface (React)
    src/
      App.tsx          menu lateral com as 4 seções
      components/
        CrudPage.tsx   componente genérico de tabela + formulário (usado pelas 4 telas)
      pages/
        TasksPage.tsx, ClientsPage.tsx, ContractsPage.tsx, FinancePage.tsx
      styles/global.css
```

## Como adicionar um campo novo (ex: "prioridade" em Tarefas)

1. **Banco de dados** (`src/main/db.ts`): adicione a coluna na tabela, ex.
   `priority TEXT` dentro do `CREATE TABLE tasks (...)`.
   > Como o `CREATE TABLE IF NOT EXISTS` só roda na primeira vez, se o banco
   > já existir você precisa apagar o arquivo `.sqlite` (pasta acima) para
   > recriar as tabelas do zero durante o desenvolvimento, ou adicionar uma
   > migração manual (`ALTER TABLE tasks ADD COLUMN priority TEXT`).
2. **Tipos** (`src/shared/types.ts`): adicione o campo na interface `Task`.
3. **Registrar a coluna** (`src/main/ipc.ts`): adicione `'priority'` na lista
   de colunas passada para `registerCrud` da entidade `tasks`.
4. **Tela** (`src/renderer/src/pages/TasksPage.tsx`): adicione um item em
   `fields` (o formulário) e, se quiser mostrar na tabela, em `columns`.

## Como adicionar um módulo novo (ex: "Notas")

Siga o mesmo padrão de `ClientsPage.tsx`: crie a tabela em `db.ts`, o tipo em
`types.ts`, registre com `registerCrud` em `ipc.ts`, exponha em
`src/preload/index.ts`, crie a página em `src/renderer/src/pages/` usando
`<CrudPage />`, e adicione uma aba em `App.tsx`.
