// Safe, reusable physical-asset manifest and SVG import adapter.
// Imported SVG is treated as untrusted data and is never executed.
(function () {
  const ALLOWED = new Set(['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp'])
  const hash = value => {
    let h = 2166136261
    for (const ch of String(value)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8)
  }
  function sanitizeSvg(source, limit = 2 * 1024 * 1024) {
    if (typeof source !== 'string' || source.length > limit || !/<svg[\s>]/i.test(source)) throw new TypeError('Only bounded SVG assets are accepted.')
    const clean = source
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:(['"]).*?\1|[^\s>]+)/gi, '')
      .replace(/\s(?:href|xlink:href)\s*=\s*(['"])(?!data:image\/(?:png|jpeg|webp);)(.*?)\1/gi, '')
    if (/<script|javascript:|data:text\/html|data:image\/svg|foreignObject/i.test(clean)) throw new TypeError('Unsafe SVG content.')
    return { content: clean, hash: hash(clean), bytes: clean.length, mimeType: 'image/svg+xml' }
  }
  function assetRecord(path, options = {}) {
    const mimeType = options.mimeType || (path.endsWith('.svg') ? 'image/svg+xml' : 'application/octet-stream')
    if (!ALLOWED.has(mimeType)) throw new TypeError('Unsupported physical asset type.')
    return Object.freeze({ path, mimeType, hash: options.hash || null, license: options.license || null, attribution: options.attribution || null, status: options.status || 'unknown' })
  }
  const manifest = Object.freeze([
    assetRecord('/assets/components/esp32-s3-generated.png', { mimeType: 'image/png', status: 'illustrative-generated' }),
    assetRecord('/assets/components/ds3231-breakout.svg', { license: 'CC0-equivalent project-authored vector', status: 'provisional-asset' }),
    assetRecord('/assets/components/drv8833-breakout.svg', { license: 'CC0-equivalent project-authored vector', status: 'provisional-asset' }),
    assetRecord('/assets/components/resistor-axial.svg', { license: 'CC0-equivalent project-authored vector', status: 'provisional-asset' }),
    assetRecord('/assets/components/liion-2s-pack.svg', { license: 'CC0-equivalent project-authored vector', status: 'provisional-asset' }),
    assetRecord('/assets/components/hc-sr04-module.svg', { license: 'CC0-equivalent project-authored vector', status: 'provisional-asset' })
  ])
  const api = { manifest, sanitizeSvg, assetRecord }
  if (typeof module !== 'undefined') module.exports = api
  if (typeof window !== 'undefined') window.CircuitMindAssets = api
}())
