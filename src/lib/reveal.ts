/** Marks [data-reveal] elements with data-in when they enter the viewport. CSS does the rest. */
export function initReveals() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-in', '')
        io.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  const scan = (root: ParentNode) =>
    root.querySelectorAll('[data-reveal]:not([data-in])').forEach((el) => io.observe(el))
  scan(document)
  const mo = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes)
        if (node instanceof Element) {
          if (node.matches('[data-reveal]:not([data-in])')) io.observe(node)
          scan(node)
        }
  })
  mo.observe(document.body, { childList: true, subtree: true })
  return () => {
    io.disconnect()
    mo.disconnect()
  }
}
