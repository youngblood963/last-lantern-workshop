// Supply a game-specific map produced from the verified artwork receipt.
export function resolveArtwork(source, base, migrated) {
 if (!source) return source;
 const original = new URL(source, base);
 if (original.origin !== new URL(base).origin) return source;
 const replacement = migrated[original.pathname];
 if (!Object.hasOwn(migrated, original.pathname) || !replacement) return source;
 const hosted = new URL(replacement);
 hosted.hash = original.hash;
 return hosted.href;
}
