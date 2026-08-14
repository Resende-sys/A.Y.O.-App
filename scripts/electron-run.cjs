// Some environments (e.g. terminals spawned from inside an Electron-based
// host like VS Code) inherit ELECTRON_RUN_AS_NODE=1. Electron's native
// launcher checks whether that variable is *present* in the environment
// (not whether it's a truthy string), so setting it to '' isn't enough —
// it has to be actually removed before spawning electron-vite, otherwise
// the Electron binary starts in plain-Node mode instead of opening a GUI.
delete process.env.ELECTRON_RUN_AS_NODE

const { spawn } = require('node:child_process')

const mode = process.argv[2]
const bin = process.platform === 'win32' ? 'electron-vite.cmd' : 'electron-vite'

const child =
  process.platform === 'win32'
    ? spawn(`${bin} ${mode}`, { stdio: 'inherit', env: process.env, shell: true })
    : spawn(bin, [mode], { stdio: 'inherit', env: process.env })

child.on('exit', (code) => process.exit(code ?? 0))
