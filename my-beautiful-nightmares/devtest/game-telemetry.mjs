// Anonymous, best-effort event counts. No IDs, cookies, save data or referrers are sent.
const events = new Set(['new-game', 'continue', 'completed']);
export function recordGameEvent(event, scope = globalThis) {
  try {
    if (!events.has(event) || !scope.location || !scope.navigator ||
        scope.navigator.doNotTrack === '1' || scope.navigator.globalPrivacyControl ||
        scope.location.hostname !== 'lastlanternworkshop.com' ||
        !/^\/my-beautiful-nightmares\/devtest\/(?:index\.html)?$/.test(scope.location.pathname)) return;
    const url = new URL('./telemetry/' + event + '.txt', scope.location.href);
    const request = scope.fetch(url.href, {
      method: 'GET', credentials: 'omit', cache: 'no-store',
      keepalive: true, referrerPolicy: 'no-referrer'
    });
    Promise.resolve(request).catch(() => {});
  } catch { /* Telemetry must never interrupt play. */ }
}
