/*
 * Send a form to Web3Forms (email) in the background.
 *
 * Forms call this and move on straight away (thank-you page / success message) instead of
 * waiting 2–10 s for Web3Forms — that wait made people click Submit again and again,
 * which created duplicate entries. `keepalive` lets the request finish even if the page
 * changes. Errors are only logged: the lead is also stored in Admin → Lead Inbox.
 */
export const WEB3FORMS_ACCESS_KEY = "75064bc8-0384-4b3b-9da8-d29f46f65e7b";

export function sendForm(fields) {
  const body = JSON.stringify({ access_key: WEB3FORMS_ACCESS_KEY, ...fields });
  return fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body,
    keepalive: body.length < 60000, // browsers cap keepalive bodies at 64 KB
  })
    .then((r) => r.json())
    .then((d) => {
      if (!d.success) console.error("Web3Forms:", d.message || d);
      return d;
    })
    .catch((err) => {
      console.error("Web3Forms network error:", err);
      return { success: false };
    });
}

/* Simple spam signals for public forms (bots fill instantly / paste many links) */
export const MIN_FILL_MS = 3000;
export const tooFast = (startedAt) => Date.now() - startedAt < MIN_FILL_MS;
export const tooManyLinks = (text = "", max = 2) => (String(text).match(/https?:\/\/|www\./gi) || []).length > max;
