// O navegador da bancada numa janela à parte (Fase 123): as páginas (as WebContentsView de cada
// aba) saem da janela do painel e vão para uma janela só delas, que se move, cresce e vai para
// outro monitor; os botões (o endereço, voltar, as abas) continuam na bancada. Fechar a janela
// devolve as páginas à bancada, como estavam. Aqui ficam a janela e o lugar da página nela.

import { BrowserWindow } from 'electron'
import type { ViewBounds } from '../shared/ipc'

/** O tamanho de começo da janela, ou o da página na bancada se for maior. */
const INITIAL = { width: 1100, height: 760 }

/**
 * A janela vazia que recebe as páginas: nada carrega nela (a página é a vista por cima), sem
 * preload e no sandbox. `size`: o último tamanho que a página teve na bancada. O ícone é o do
 * programa (o .desktop no Linux, o .exe no Windows): o PNG do electron-vite não chega aos testes.
 */
export function detachedWindow(size: ViewBounds | null): BrowserWindow {
  const win = new BrowserWindow({
    width: Math.max(INITIAL.width, Math.round(size?.width ?? 0)),
    height: Math.max(INITIAL.height, Math.round(size?.height ?? 0)),
    minWidth: 360,
    minHeight: 260,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
  })
  win.setMenuBarVisibility(false)
  win.once('ready-to-show', () => win.show())
  // Sem nada para mostrar, o ready-to-show pode não vir: aparece logo.
  setTimeout(() => {
    if (!win.isDestroyed() && !win.isVisible()) win.show()
  }, 300)
  return win
}

/** O lugar da página na janela à parte: a janela toda (em pixels da janela, sem zoom). */
export function fillRect(win: BrowserWindow): ViewBounds {
  const [width, height] = win.getContentSize()
  return { x: 0, y: 0, width, height }
}

/** O título da janela: o da página, e de quem ela é. */
export function detachedTitle(page: string): string {
  return page ? `${page} · Wisp` : 'Wisp'
}
