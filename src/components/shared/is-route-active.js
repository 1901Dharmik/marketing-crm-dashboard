/** True when pathname is the item's url or a page beneath it, without matching sibling prefixes. */
export function isRouteActive(pathname, url) {
  if (!url) return false
  const base = url.split('?')[0].replace(/\/$/, '')
  // "/" reduces to "" above, and every pathname starts with "/" — match the root exactly instead.
  if (!base) return pathname === '/'
  return pathname === base || pathname.startsWith(`${base}/`)
}
