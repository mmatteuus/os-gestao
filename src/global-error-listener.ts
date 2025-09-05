function showOverlay(msg: string) {
  try {
    let el = document.getElementById('__app_error_overlay__') as HTMLDivElement | null
    if (!el) {
      el = document.createElement('div')
      el.id = '__app_error_overlay__'
      el.style.position = 'fixed'
      el.style.inset = '0'
      el.style.background = 'rgba(0,0,0,0.85)'
      el.style.color = '#fff'
      el.style.zIndex = '999999'
      el.style.padding = '16px'
      el.style.overflow = 'auto'
      el.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
      document.body.appendChild(el)
    }
    const now = new Date().toISOString()
    el.innerText = `[${now}] Runtime error:\n\n${msg}`
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('error overlay failed', err)
    }
  }
}

window.addEventListener('error', (e) => {
  const detail = e?.error?.stack || e?.message || String(e)
  showOverlay(detail)
})

window.addEventListener('unhandledrejection', (e) => {
  const reason = (e as PromiseRejectionEvent).reason
  const detail = (reason && (reason.stack || reason.message)) || String(reason)
  showOverlay(detail)
})
