// Os links do terminal (Ctrl+clique): um endereço local (o servidor que o projeto acabou de
// subir) abre no navegador da bancada; o resto, no navegador do sistema. Só http e https.

const LOCAL_HOSTS = /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1?\])$/i

/** Para onde vai um link clicado no terminal, ou `null` se não é um endereço web. */
export function linkTarget(uri: string): 'bancada' | 'sistema' | null {
  let url: URL
  try {
    url = new URL(uri)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  return LOCAL_HOSTS.test(url.hostname) ? 'bancada' : 'sistema'
}

/** O clique abre o link? Só com Ctrl (Cmd no Mac): o clique sozinho continua selecionando. */
export function opensLink(event: { ctrlKey: boolean; metaKey: boolean }): boolean {
  return event.ctrlKey || event.metaKey
}
