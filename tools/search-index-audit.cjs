// Mirrors the normalized-text predicate used by catalog.js matching().
// This lets the registry auditor check every exact variant without running a
// full ranked search once per record (quadratic work over the whole library).
const normalize = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '')

function exactVariantIsIndexed(profile) {
  const query = normalize(profile?.variant)
  if (!query) return false
  const text = normalize([
    profile.name,
    profile.variant,
    profile.manufacturer,
    profile.category,
    profile.profileKind,
    profile.sourceName,
    ...(Array.isArray(profile.aliases) ? profile.aliases : []),
    profile.props
  ].join(' '))
  return text.includes(query)
}

module.exports = { exactVariantIsIndexed }
