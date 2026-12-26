/**
 * Privacy-friendly event hook stub.
 * Wire to Plausible / Umami / GA4 later without editing section modules.
 */
export function trackEvent(name, detail = {}) {
  window.dispatchEvent(new CustomEvent("noxframe:event", { detail: { name, ...detail } }));
}
