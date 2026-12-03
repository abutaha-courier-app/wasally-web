// وصلي: إشعار العميل بتغيّر حالة أوردره فقط (ومفيش أي إشعار عن أوردر حد تاني)
import { createClient } from "npm:@supabase/supabase-js@2";

const SECRET = "9dac1ef8ea00db4c7e8105c7a2f49cf6f79f93a078da787e";
const SA = JSON.parse(Deno.env.get("FCM_SERVICE_ACCOUNT") || "{}");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const KEYPICK = (() => {
  try {
    const arr = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "[]");
    const list = Array.isArray(arr) ? arr : [];
    const pick = list.find((x: any) => String(x?.name || "").toLowerCase() === "wasally_rotated")
      || list.find((x: any) => x?.api_key || x?.key);
    const v = pick && (pick.api_key || pick.key);
    if (v) return { key: String(v), src: "secret:" + String(pick.name || "?") };
  } catch (_) { /* fall through */ }
  const envKey = Deno.env.get("WASALLY_SERVICE_KEY");
  if (envKey) return { key: envKey, src: "env:WASALLY_SERVICE_KEY" };
  return { key: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, src: "legacy" };
})();
const SERVICE_KEY = KEYPICK.key;

function b64u(b: Uint8Array) {
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function enc(s: string) { return new TextEncoder().encode(s); }

let cached: { token: string; exp: number } | null = null;
async function accessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 60 > now) return cached.token;
  const header = b64u(enc(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = b64u(enc(JSON.stringify({
    iss: SA.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600,
  })));
  const pem = String(SA.private_key || "").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc(`${header}.${claim}`)));
  const assertion = `${header}.${claim}.${b64u(sig)}`;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const j = await r.json();
  cached = { token: j.access_token, exp: now + (j.expires_in || 3600) };
  return j.access_token;
}

const MSG: Record<string, string> = {
  new: "تم استلام طلبك",
  assigned: "جاري تجهيز طلبك",
  onway: "طلبك مع المندوب في الطريق",
  done: "تم تسليم طلبك",
  late: "طلبك اتأخر شوية، بنتابعه",
  rej: "تم رفض طلبك",
  cancel: "تم إلغاء طلبك",
};

async function push(token: string, title: string, body: string, orderId: string) {
  const at = await accessToken();
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${SA.project_id}/messages:send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${at}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        token,
        notification: { title, body },
        android: { priority: "HIGH", notification: { channel_id: "orders_marimba", sound: "default" } },
        data: { order_id: orderId, kind: "status" },
      },
    }),
  });
  return res.status;
}

Deno.serve(async (req) => {
  try {
    if (req.headers.get("x-webhook-secret") !== SECRET) return new Response("no", { status: 401 });
    const payload = await req.json();
    const rec = payload.record || payload;
    const status = String(rec.status || "");
    const title = MSG[status] || "تحديث على طلبك";
    const body = `أوردر ${rec.id} · ${rec.amount || 0} ج.م`;
    const supa = createClient(SUPABASE_URL, SERVICE_KEY);
    // صاحب الأوردر فقط: بمطابقة رقم الحساب (user_id) أو رقم الموبايل
    let owners: string[] = [];
    if (rec.user_id) {
      const { data: u } = await supa.auth.admin.getUserById(rec.user_id);
      if (u?.user?.email) owners.push(u.user.email);
    }
    if (rec.phone) owners.push(`${rec.phone}@wasally.app`);
    let q = supa.from("device_tokens").select("token,owner,role");
    q = owners.length ? q.in("owner", owners) : q.eq("owner", "__none__");
    const { data: rows } = await q;
    let sent = 0;
    for (const t of rows || []) {
      if (t.role !== "customer") continue;
      try { const s = await push(t.token, title, body, String(rec.id)); if (s < 300) sent++; } catch (_) {}
    }
    return new Response(JSON.stringify({ ok: true, sent, status, keySrc: KEYPICK.src }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
