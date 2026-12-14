export function assetPath(source) {
  return globalThis.LastLanternArtwork?.resolve(source) ?? source;
}
