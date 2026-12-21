/*
 * Copies a form submission into the admin Lead Inbox (Admin → Lead Inbox).
 * Fire-and-forget: never throws and never blocks the form — the normal email
 * (Web3Forms) and thank-you flow work exactly as before even if this fails.
 *
 *   saveLead("contact", { Name: "…", Email: "…", Message: "…" })
 */
export function saveLead(source, fields) {
  try {
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, fields, page: window.location.pathname + window.location.search }),
      keepalive: true, // still sent if the page navigates to the thank-you page
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
