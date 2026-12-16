import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

// ─── CORS ────────────────────────────────────────────────
const ALLOWED_ORIGINS = [
    'https://brainvare.com',
    'https://www.brainvare.com',
    'https://test.brainvare.com',
    'https://brainvare-site.pages.dev',
    'https://dev.brainvare-site.pages.dev',
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:5174',
];

app.use('*', cors({
    origin: (origin) => ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
}));

// ─── JWT Helpers ─────────────────────────────────────────
function base64url(data) {
    return btoa(String.fromCharCode(...new Uint8Array(data)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlEncode(str) {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlDecode(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    return atob(str);
}

async function signJWT(payload, secret) {
    const header = base64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = base64urlEncode(JSON.stringify(payload));
    const data = `${header}.${body}`;

    const key = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
    return `${data}.${base64url(sig)}`;
}

async function verifyJWT(token, secret) {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');

    const data = `${parts[0]}.${parts[1]}`;
    const signature = Uint8Array.from(base64urlDecode(parts[2]), c => c.charCodeAt(0));

    const key = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']
    );
    const valid = await crypto.subtle.verify('HMAC', key, signature, new TextEncoder().encode(data));
    if (!valid) throw new Error('Invalid signature');

    const payload = JSON.parse(base64urlDecode(parts[1]));
    if (payload.exp && Date.now() / 1000 > payload.exp) throw new Error('Token expired');
    return payload;
}

async function sha256(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── Meta Conversions API ────────────────────────────────
// Server-side copies of pixel events. Each carries the same event_id as the
// browser event so Meta counts it once. Needs secret META_CAPI_TOKEN; without
// it nothing is sent. Optional META_TEST_EVENT_CODE routes events to the
// Test events tab while setting up.
const META_PIXEL_ID = '1500810258860526';
const META_API_VERSION = 'v21.0';

function metaUserData(c, extra = {}) {
    const user = {
        client_ip_address: c.req.header('CF-Connecting-IP') || undefined,
        client_user_agent: c.req.header('User-Agent') || undefined,
        ...extra,
    };
    for (const key of Object.keys(user)) if (!user[key]) delete user[key];
    return user;
}

async function hashForMeta(value) {
    if (!value) return undefined;
    const normalized = String(value).trim().toLowerCase();
    return normalized ? [await sha256(normalized)] : undefined;
}

function sendMetaEvent(c, event) {
    const token = c.env.META_CAPI_TOKEN;
    if (!token) return;
    const payload = {
        data: [{ action_source: 'website', event_time: Math.floor(Date.now() / 1000), ...event }],
    };
    if (c.env.META_TEST_EVENT_CODE) payload.test_event_code = c.env.META_TEST_EVENT_CODE;
    const url = `https://graph.facebook.com/${META_API_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`;
    const send = fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    }).then(async (res) => {
        if (!res.ok) console.error('Meta CAPI error', res.status, await res.text());
    }).catch((err) => console.error('Meta CAPI request failed', err));
    // Don't make the visitor wait for Meta.
    c.executionCtx.waitUntil(send);
}

function cleanMetaField(value, max = 500) {
    return typeof value === 'string' && value ? value.slice(0, max) : undefined;
}

// ─── Email alerts (Resend) ───────────────────────────────
// Emails the team when an enquiry or job application arrives. Needs secret
// RESEND_API_KEY; without it nothing is sent. Optional vars: ALERT_EMAIL
// (comma-separated recipients) and ALERT_FROM (a sender on a domain
// verified in Resend; defaults to Resend's shared test sender).
const DEFAULT_ALERT_EMAIL = 'care@brainvare.com';
const DEFAULT_ALERT_FROM = 'Brainvare Website <onboarding@resend.dev>';

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function alertHtml(heading, rows, footerLink) {
    const body = rows
        .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
        .map(([label, value]) => `
            <tr>
              <td style="padding:8px 12px;color:#666;font-size:13px;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>
              <td style="padding:8px 12px;color:#111;font-size:14px;white-space:pre-wrap">${escapeHtml(value)}</td>
            </tr>`)
        .join('');
    return `
      <div style="font-family:Arial,sans-serif;max-width:600px">
        <div style="background:#c62828;color:#fff;padding:16px 20px;font-size:18px;font-weight:bold">${escapeHtml(heading)}</div>
        <table style="border-collapse:collapse;width:100%;background:#fafafa">${body}</table>
        <p style="font-size:13px;color:#666;padding:12px 4px">
          <a href="${footerLink}" style="color:#c62828">Open in Brainvare admin</a>
        </p>
      </div>`;
}

function sendAlert(c, { subject, html, replyTo }) {
    const key = c.env.RESEND_API_KEY;
    if (!key) return;
    const to = (c.env.ALERT_EMAIL || DEFAULT_ALERT_EMAIL).split(',').map(s => s.trim()).filter(Boolean);
    const payload = { from: c.env.ALERT_FROM || DEFAULT_ALERT_FROM, to, subject, html };
    if (replyTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) payload.reply_to = replyTo;
    const send = fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    }).then(async (res) => {
        if (!res.ok) console.error('Alert email failed', res.status, await res.text());
    }).catch((err) => console.error('Alert email request failed', err));
    // Don't make the visitor wait for the email.
    c.executionCtx.waitUntil(send);
}

// ─── Auth Middleware ─────────────────────────────────────
async function requireAuth(c, next) {
    const authHeader = c.req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
        return c.json({ error: 'Unauthorized' }, 401);
    }
    try {
        const payload = await verifyJWT(authHeader.slice(7), c.env.JWT_SECRET);
        c.set('user', payload);
        return next();
    } catch {
        return c.json({ error: 'Invalid or expired token' }, 401);
    }
}

// ─── Login protection ────────────────────────────────────
// 1. Attempt limits: 5 failed logins per IP address in 15 minutes, then
//    that address is blocked until the window passes (stored in KV).
// 2. Password storage: salted PBKDF2-SHA256 (100,000 rounds) instead of a
//    single unsalted SHA-256. ADMIN_PASSWORD_HASH may hold either format; an
//    old SHA-256 value still works and is upgraded to PBKDF2 (kept in KV) on
//    the next successful login. Setting a new ADMIN_PASSWORD_HASH secret
//    always takes over from the upgraded copy.
const LOGIN_MAX_FAILS_PER_IP = 5;
const LOGIN_WINDOW_SECONDS = 15 * 60;
const PBKDF2_ITERATIONS = 100000; // the maximum Cloudflare Workers allows
const UPGRADED_HASH_KEY = 'auth:admin_password_hash';

function timingSafeEqual(a, b) {
    a = String(a ?? ''); b = String(b ?? '');
    let diff = a.length ^ b.length;
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return diff === 0;
}

const toHex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex) => new Uint8Array(hex.match(/.{2}/g).map(h => parseInt(h, 16)));

async function pbkdf2Hex(password, saltHex, iterations) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations },
        key, 256,
    );
    return toHex(bits);
}

async function makePasswordHash(password) {
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    return `pbkdf2$${PBKDF2_ITERATIONS}$${salt}$${await pbkdf2Hex(password, salt, PBKDF2_ITERATIONS)}`;
}

async function verifyPassword(password, stored) {
    if (!stored) return false;
    if (stored.startsWith('pbkdf2$')) {
        const [, iter, salt, hash] = stored.split('$');
        return timingSafeEqual(await pbkdf2Hex(password, salt, parseInt(iter, 10)), hash);
    }
    return timingSafeEqual(await sha256(password), stored); // legacy SHA-256
}

// The hash to check against: the upgraded PBKDF2 copy if it was made from the
// current secret, otherwise the secret itself.
async function currentPasswordHash(env) {
    const secret = env.ADMIN_PASSWORD_HASH || '';
    const upgraded = await env.KV.get(UPGRADED_HASH_KEY, 'json');
    if (upgraded?.hash && upgraded.source === await sha256(secret)) return { hash: upgraded.hash, secret };
    return { hash: secret, secret };
}

async function failedLogins(env, ip) {
    return parseInt(await env.KV.get(`auth:fail:${ip}`) || '0', 10);
}

// ═══════════════════════════════════════════════════════════
// AUTH ROUTES
// ═══════════════════════════════════════════════════════════

app.post('/auth/login', async (c) => {
    const ip = c.req.header('CF-Connecting-IP') || 'unknown';
    const fails = await failedLogins(c.env, ip);
    if (fails >= LOGIN_MAX_FAILS_PER_IP) {
        return c.json({ error: 'Too many failed attempts. Please wait 15 minutes and try again.' }, 429);
    }

    let body;
    try {
        body = await c.req.json();
    } catch {
        return c.json({ error: 'Email and password required' }, 400);
    }
    const { email, password } = body || {};
    if (!email || !password) {
        return c.json({ error: 'Email and password required' }, 400);
    }

    // Check both email and password every time, so timing doesn't reveal which was wrong.
    const { hash, secret } = await currentPasswordHash(c.env);
    const emailOk = timingSafeEqual(String(email).trim().toLowerCase(), String(c.env.ADMIN_EMAIL || '').trim().toLowerCase());
    const passwordOk = await verifyPassword(String(password), hash);

    if (!emailOk || !passwordOk) {
        await c.env.KV.put(`auth:fail:${ip}`, String(fails + 1), { expirationTtl: LOGIN_WINDOW_SECONDS });
        const left = LOGIN_MAX_FAILS_PER_IP - fails - 1;
        return c.json({
            error: left > 0
                ? `Invalid credentials. ${left} attempt${left === 1 ? '' : 's'} left before a 15-minute lock.`
                : 'Too many failed attempts. Please wait 15 minutes and try again.',
        }, left > 0 ? 401 : 429);
    }

    if (fails > 0) await c.env.KV.delete(`auth:fail:${ip}`);

    // Upgrade an old SHA-256 password hash to salted PBKDF2.
    if (!hash.startsWith('pbkdf2$')) {
        await c.env.KV.put(UPGRADED_HASH_KEY, JSON.stringify({
            hash: await makePasswordHash(String(password)),
            source: await sha256(secret),
        }));
    }

    // Issue JWT (valid 24 hours)
    const token = await signJWT({
        email,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60),
    }, c.env.JWT_SECRET);

    return c.json({ token, email });
});

app.get('/auth/verify', requireAuth, async (c) => {
    return c.json({ valid: true, user: c.get('user') });
});

// ═══════════════════════════════════════════════════════════
// CONTENT ROUTES (KV)
// ═══════════════════════════════════════════════════════════

app.get('/content', async (c) => {
    const data = await c.env.KV.get('content', 'json');
    return c.json(data || {});
});

app.put('/content', requireAuth, async (c) => {
    const body = await c.req.json();
    await c.env.KV.put('content', JSON.stringify(body));
    return c.json({ success: true });
});

// ═══════════════════════════════════════════════════════════
// PAGES ROUTES (KV)
// ═══════════════════════════════════════════════════════════

app.get('/pages', async (c) => {
    const data = await c.env.KV.get('pages', 'json');
    return c.json(data || {});
});

app.put('/pages', requireAuth, async (c) => {
    const body = await c.req.json();
    await c.env.KV.put('pages', JSON.stringify(body));
    return c.json({ success: true });
});

// ═══════════════════════════════════════════════════════════
// ENQUIRIES ROUTES (D1)
// ═══════════════════════════════════════════════════════════

app.get('/enquiries', requireAuth, async (c) => {
    const { results } = await c.env.DB.prepare(
        'SELECT * FROM enquiries ORDER BY created_at DESC'
    ).all();
    return c.json(results || []);
});

app.post('/enquiries', async (c) => {
    const { name, email, subject, message, meta } = await c.req.json();

    if (!name || !email || !message) {
        return c.json({ error: 'Name, email, and message are required' }, 400);
    }

    const id = crypto.randomUUID();
    const created_at = new Date().toISOString();

    await c.env.DB.prepare(
        'INSERT INTO enquiries (id, name, email, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(id, name, email, subject || '', message, 'new', created_at).run();

    sendAlert(c, {
        subject: `New enquiry: ${String(subject || 'No subject').slice(0, 80)} (${String(name).slice(0, 60)})`,
        replyTo: email,
        html: alertHtml('New website enquiry', [
            ['Name', name],
            ['Email', email],
            ['Subject', subject],
            ['Message', message],
            ['Received', new Date(created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })],
        ], 'https://www.brainvare.com/admin/enquiries'),
    });

    // Lead event for Meta, with hashed contact details for matching.
    // Only when the visitor allowed marketing cookies (the site sends meta.consent).
    const [firstName, ...rest] = String(name).trim().split(/\s+/);
    if (meta?.consent === true) sendMetaEvent(c, {
        event_name: 'Lead',
        event_id: cleanMetaField(meta?.eventId, 100) || `lead-${id}`,
        event_source_url: cleanMetaField(meta?.sourceUrl),
        user_data: metaUserData(c, {
            em: await hashForMeta(email),
            fn: await hashForMeta(firstName),
            ln: await hashForMeta(rest.join(' ')),
            fbp: cleanMetaField(meta?.fbp, 200),
            fbc: cleanMetaField(meta?.fbc, 300),
        }),
    });

    return c.json({ success: true, id });
});

app.put('/enquiries/:id', requireAuth, async (c) => {
    const id = c.req.param('id');
    const { status } = await c.req.json();

    if (!['new', 'read', 'replied'].includes(status)) {
        return c.json({ error: 'Invalid status' }, 400);
    }

    await c.env.DB.prepare(
        'UPDATE enquiries SET status = ? WHERE id = ?'
    ).bind(status, id).run();

    return c.json({ success: true });
});

app.delete('/enquiries/:id', requireAuth, async (c) => {
    const id = c.req.param('id');
    await c.env.DB.prepare('DELETE FROM enquiries WHERE id = ?').bind(id).run();
    return c.json({ success: true });
});

app.delete('/enquiries', requireAuth, async (c) => {
    await c.env.DB.prepare('DELETE FROM enquiries').run();
    return c.json({ success: true });
});

// ═══════════════════════════════════════════════════════════
// REELS ROUTES (R2)
// ═══════════════════════════════════════════════════════════

const REELS_METADATA_KEY = 'data/reels.json';

app.get('/reels', async (c) => {
    const obj = await c.env.BUCKET.get(REELS_METADATA_KEY);
    if (!obj) return c.json({ items: [] });
    const data = await obj.text();
    return c.json(JSON.parse(data));
});

app.put('/reels', requireAuth, async (c) => {
    const body = await c.req.text();
    JSON.parse(body); // validate JSON
    await c.env.BUCKET.put(REELS_METADATA_KEY, body, {
        httpMetadata: { contentType: 'application/json' },
    });
    return c.json({ success: true });
});

app.post('/upload', requireAuth, async (c) => {
    const formData = await c.req.formData();
    const file = formData.get('video');

    if (!file) return c.json({ error: 'No video file provided' }, 400);
    if (!file.type.startsWith('video/')) return c.json({ error: 'File must be a video' }, 400);

    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop() || 'mp4';
    const key = `reels/${timestamp}-${randomId}.${extension}`;

    await c.env.BUCKET.put(key, file.stream(), {
        httpMetadata: { contentType: file.type },
    });

    const cdnUrl = `https://pub-7d4c3d28f22346aabe910818aa5a7001.r2.dev/${key}`;
    return c.json({ success: true, url: cdnUrl, key });
});

app.delete('/delete', requireAuth, async (c) => {
    const key = c.req.query('key');
    if (!key || !key.startsWith('reels/')) {
        return c.json({ error: 'Invalid key' }, 400);
    }
    await c.env.BUCKET.delete(key);
    return c.json({ success: true });
});

// ═══════════════════════════════════════════════════════════
// CAREERS & APPLICATIONS (R2 JSON storage)
// ═══════════════════════════════════════════════════════════

const CAREERS_KEY = 'data/careers.json';
const APPLICATIONS_KEY = 'data/applications.json';

app.get('/careers', async (c) => {
    const obj = await c.env.BUCKET.get(CAREERS_KEY);
    if (!obj) return c.json({ items: [] });
    const data = await obj.text();
    return c.json(JSON.parse(data));
});

app.put('/careers', requireAuth, async (c) => {
    const body = await c.req.text();
    JSON.parse(body);
    await c.env.BUCKET.put(CAREERS_KEY, body, {
        httpMetadata: { contentType: 'application/json' },
    });
    return c.json({ success: true });
});

async function readApplications(env) {
    const obj = await env.BUCKET.get(APPLICATIONS_KEY);
    if (!obj) return { items: [] };
    const data = JSON.parse(await obj.text());
    return { items: Array.isArray(data.items) ? data.items : [] };
}

// Admin only: applications contain applicants' personal details.
app.get('/applications', requireAuth, async (c) => {
    return c.json(await readApplications(c.env));
});

// Public: a candidate submits one application. Only known fields are kept.
const APPLICATION_FIELDS = [
    'fullName', 'email', 'phone', 'currentRole', 'experience', 'portfolio',
    'linkedin', 'coverLetter', 'resumeLink', 'availability', 'expectedSalary',
    'howDidYouHear', 'jobId', 'jobTitle',
];

app.post('/applications', async (c) => {
    let body;
    try {
        body = await c.req.json();
    } catch {
        return c.json({ error: 'Invalid JSON' }, 400);
    }

    const application = {};
    for (const field of APPLICATION_FIELDS) {
        const value = body?.[field];
        if (value === undefined || value === null) continue;
        const limit = field === 'coverLetter' ? 5000 : 500;
        application[field] = String(value).slice(0, limit);
    }

    if (!application.fullName || !application.email || !application.jobId) {
        return c.json({ error: 'Full name, email, and job are required' }, 400);
    }

    application.id = `app${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
    application.appliedDate = new Date().toISOString();
    application.status = 'new';

    const data = await readApplications(c.env);
    data.items.unshift(application);
    await c.env.BUCKET.put(APPLICATIONS_KEY, JSON.stringify(data), {
        httpMetadata: { contentType: 'application/json' },
    });

    sendAlert(c, {
        subject: `New job application: ${String(application.jobTitle || 'Unknown role').slice(0, 60)} (${application.fullName.slice(0, 60)})`,
        replyTo: application.email,
        html: alertHtml('New job application', [
            ['Role', application.jobTitle],
            ['Name', application.fullName],
            ['Email', application.email],
            ['Phone', application.phone],
            ['Current role', application.currentRole],
            ['Experience (years)', application.experience],
            ['Availability', application.availability],
            ['Expected salary', application.expectedSalary],
            ['Portfolio', application.portfolio],
            ['Résumé', application.resumeLink],
            ['LinkedIn', application.linkedin],
            ['How they heard', application.howDidYouHear],
            ['Cover letter', application.coverLetter],
            ['Received', new Date(application.appliedDate).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })],
        ], 'https://www.brainvare.com/admin/careers'),
    });

    return c.json({ success: true, id: application.id });
});

// Admin only: save status changes and deletions.
app.put('/applications', requireAuth, async (c) => {
    const body = await c.req.text();
    JSON.parse(body);
    await c.env.BUCKET.put(APPLICATIONS_KEY, body, {
        httpMetadata: { contentType: 'application/json' },
    });
    return c.json({ success: true });
});

// ═══════════════════════════════════════════════════════════
// META CONVERSIONS API (browser → server copies of pixel events)
// ═══════════════════════════════════════════════════════════

const META_PUBLIC_EVENTS = new Set(['PageView']);

app.post('/meta/event', async (c) => {
    let body;
    try {
        body = await c.req.json();
    } catch {
        return c.json({ error: 'Invalid JSON' }, 400);
    }
    const eventName = body?.eventName;
    const eventId = cleanMetaField(body?.eventId, 100);
    if (!META_PUBLIC_EVENTS.has(eventName) || !eventId) {
        return c.json({ error: 'Unsupported event' }, 400);
    }
    // No marketing consent: accept the request but forward nothing to Meta.
    if (body.consent !== true) return c.body(null, 204);
    sendMetaEvent(c, {
        event_name: eventName,
        event_id: eventId,
        event_source_url: cleanMetaField(body.sourceUrl),
        user_data: metaUserData(c, {
            fbp: cleanMetaField(body.fbp, 200),
            fbc: cleanMetaField(body.fbc, 300),
        }),
    });
    return c.body(null, 204);
});

// ═══════════════════════════════════════════════════════════
// HEALTH CHECK
// ═══════════════════════════════════════════════════════════

app.get('/', (c) => c.json({
    service: 'brainvare-api',
    status: 'ok',
    timestamp: new Date().toISOString(),
}));

// ─── 404 fallback ────────────────────────────────────────
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// ─── Error handler ───────────────────────────────────────
app.onError((err, c) => {
    console.error('API Error:', err);
    return c.json({ error: 'Internal server error' }, 500);
});

export default app;
