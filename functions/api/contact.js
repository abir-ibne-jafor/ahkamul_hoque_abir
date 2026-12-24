// Cloudflare Pages Function: POST /api/contact
//
// Contact form endpoint for the Cloudflare Pages deployment (the static
// export has no Next.js server, so app/api/contact/route.ts cannot run
// there). Validates input, drops honeypot spam silently, rate-limits per
// IP, and sends via the Resend API using the RESEND_API_KEY secret.
//
// One-time setup: Cloudflare dashboard > Workers & Pages > the Pages
// project > Settings > Environment variables > add RESEND_API_KEY
// (Production, as a secret), then redeploy. The key stays server-side;
// it is never sent to the browser.
//
// Without the key this returns an honest 503 (delivered: false) so the
// UI falls back to opening the visitor's email app — it never fakes
// success. Note: Resend's onboarding@resend.dev sender can only deliver
// to the email address that owns the Resend account until a domain is
// verified in Resend, which is exactly the recipient used here.

const TO = "ahkamulhoqueabir@gmail.com";
const FROM = "Portfolio <onboarding@resend.dev>";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// --- Validation (mirrors lib/contact.ts; duplicated because a Pages
// Function cannot import the Next.js TypeScript source) ---
function validateContact(raw) {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Invalid request body." };
  const { name, email, message, website } = raw;
  // Honeypot: bots fill the hidden "website" field; pretend success upstream.
  if (typeof website === "string" && website.trim() !== "") return { ok: false, error: "spam" };
  const n = typeof name === "string" ? name.trim() : "";
  const e = typeof email === "string" ? email.trim() : "";
  const m = typeof message === "string" ? message.trim() : "";
  if (n.length < 1 || n.length > 80) return { ok: false, error: "Name must be 1–80 characters." };
  if (e.length > 120 || !EMAIL_RE.test(e)) return { ok: false, error: "Enter a valid email address." };
  if (m.length < 10 || m.length > 1500) return { ok: false, error: "Message must be 10–1500 characters." };
  return { ok: true, value: { name: n, email: e, message: m } };
}

// --- Simple per-IP rate limit (in-memory per isolate; resets when the
// isolate recycles — enough to stop casual form spam) ---
const LIMIT = 5;
const WINDOW_MS = 10 * 60_000;
const buckets = new Map();

function rateLimit(ip, now = Date.now()) {
  if (buckets.size > 1000) {
    for (const [key, b] of buckets) if (now >= b.resetAt) buckets.delete(key);
  }
  const b = buckets.get(ip);
  if (!b || now >= b.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, remaining: LIMIT - 1, retryAfterSec: 0 };
  }
  if (b.count >= LIMIT) {
    return { ok: false, remaining: 0, retryAfterSec: Math.ceil((b.resetAt - now) / 1000) };
  }
  b.count += 1;
  return { ok: true, remaining: LIMIT - b.count, retryAfterSec: 0 };
}

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

export async function onRequestPost({ request, env }) {
  const ip =
    request.headers.get("cf-connecting-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";
  const rl = rateLimit(ip);
  if (!rl.ok) {
    return json(
      { ok: false, delivered: false, error: "Too many messages. Please try again later." },
      429,
      { "Retry-After": String(rl.retryAfterSec) },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, delivered: false, error: "Invalid JSON." }, 400);
  }

  const v = validateContact(body);
  if (!v.ok) {
    // Honeypot hit: silently drop, but look successful to the bot.
    if (v.error === "spam") return json({ ok: true, delivered: true });
    return json({ ok: false, delivered: false, error: v.error }, 400);
  }
  const { name, email, message } = v.value;

  const apiKey = env && typeof env.RESEND_API_KEY === "string" ? env.RESEND_API_KEY.trim() : "";
  if (!apiKey) {
    return json(
      {
        ok: false,
        delivered: false,
        error: "Email delivery is not configured on the server yet. Please use the email button instead.",
      },
      503,
    );
  }

  let res;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `Website enquiry from ${name}`,
        text: `${message}\n\n— ${name} (${email})`,
      }),
    });
  } catch {
    return json({ ok: false, delivered: false, error: "Sending failed. Please email me directly." }, 502);
  }
  if (!res.ok) {
    return json({ ok: false, delivered: false, error: "Sending failed. Please email me directly." }, 502);
  }
  const data = await res.json().catch(() => ({}));
  return json({ ok: true, delivered: true, ...(data && data.id ? { id: data.id } : {}) });
}

export async function onRequestGet() {
  return json({ error: "Use POST with a JSON body: { \"name\": \"...\", \"email\": \"...\", \"message\": \"...\" }" }, 405, { Allow: "POST" });
}
