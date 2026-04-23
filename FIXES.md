# ✅ FIXES FOR ALL CRITICAL & HIGH BUGS

---

## FIX #1: Proper JWT Authentication (Replace Demo Cookie)

### File: `middleware.ts`

**BEFORE (Vulnerable):**
```typescript
// ── Demo Session Check ──
// Since Supabase is removed, we rely on our local demo-session cookie.
const isAuthenticated = request.cookies.get("demo-session")?.value === "true";
```

**AFTER (Fixed):**
```typescript
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "change-this-in-production"
);

async function verifyAuth(request: NextRequest): Promise<{ userId: string } | null> {
  try {
    const token = request.cookies.get("authToken")?.value;
    if (!token) return null;
    
    const verified = await jwtVerify(token, JWT_SECRET);
    return { userId: verified.payload.sub as string };
  } catch (error) {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const needsAuth = isProtected(pathname) || isPublicOnly(pathname);
  if (!needsAuth) {
    return NextResponse.next();
  }

  // ✅ PROPER JWT VERIFICATION
  const auth = await verifyAuth(request);
  const isAuthenticated = !!auth;

  if (isProtected(pathname) && !isAuthenticated) {
    const loginUrl = new URL(ROUTES.LOGIN, request.url);
    loginUrl.searchParams.set(REDIRECT_PARAM, pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isPublicOnly(pathname) && isAuthenticated) {
    const from = request.nextUrl.searchParams.get(REDIRECT_PARAM);
    const dest = from && isProtected(from) ? from : DEFAULT_AUTH_REDIRECT;
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return NextResponse.next();
}
```

---

## FIX #2: Fix Encryption Key Handling

### File: `lib/keys.ts`

**BEFORE (Vulnerable):**
```typescript
export function getEncryptionKey(): string {
  return process.env.ENCRYPTION_KEY || "00000000000000000000000000000000";
}
```

**AFTER (Fixed):**
```typescript
export function getEncryptionKey(): string {
  const key = process.env.ENCRYPTION_KEY;
  
  if (!key) {
    throw new Error(
      "ENCRYPTION_KEY must be set in environment variables. " +
      "Generate with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }
  
  // Validate it's a valid 64-character hex string (32 bytes)
  if (!/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error(
      `ENCRYPTION_KEY must be a 64-character hexadecimal string (32 bytes), got ${key.length} chars`
    );
  }
  
  return key;
}
```

---

## FIX #3: Fix Encryption Key Parsing

### File: `core/modules/06-security/encryption.ts`

**BEFORE (Vulnerable):**
```typescript
const KEY = Buffer.from(getEncryptionKey(), "utf8") as unknown as Uint8Array;
```

**AFTER (Fixed):**
```typescript
const KEY = Buffer.from(getEncryptionKey(), "hex") as unknown as Uint8Array;

// Validate key length
if (KEY.length !== 32) {
  throw new Error(`Encryption key must be 32 bytes, got ${KEY.length}`);
}
```

---

## FIX #4: Add Authentication Helper Function

### New File: `lib/auth.ts`

```typescript
import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "change-this-in-production"
);

export async function getAuthUser(request: NextRequest): Promise<string | null> {
  try {
    const token = request.cookies.get("authToken")?.value;
    if (!token) return null;
    
    const verified = await jwtVerify(token, JWT_SECRET);
    return verified.payload.sub as string;
  } catch (error) {
    return null;
  }
}

export async function requireAuth(request: NextRequest): Promise<string> {
  const userId = await getAuthUser(request);
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}
```

---

## FIX #5: Fix Chat API — Add Authentication & Validation

### File: `app/api/chat/route.ts`

**BEFORE (Vulnerable):**
```typescript
export async function POST(req: Request) {
  try {
    const {
      messages,
      userId = "anonymous",
      sessionId = "default",
      googleApiKey: userGoogleKey,
      groqApiKey: userGroqKey,
    } = await req.json();
```

**AFTER (Fixed):**
```typescript
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";

const MAX_MESSAGE_LENGTH = 4000;
const MAX_MESSAGES_PER_REQUEST = 50;

export async function POST(req: NextRequest) {
  try {
    // ✅ REQUIRE AUTHENTICATION
    const authenticatedUserId = await requireAuth(req);

    const {
      messages,
      sessionId = "default",
      googleApiKey: userGoogleKey,
      groqApiKey: userGroqKey,
    } = await req.json();

    // ✅ VALIDATE INPUT
    if (!Array.isArray(messages)) {
      return NextResponse.json(
        { error: "messages must be an array" },
        { status: 400 }
      );
    }

    if (messages.length > MAX_MESSAGES_PER_REQUEST) {
      return NextResponse.json(
        { error: `Maximum ${MAX_MESSAGES_PER_REQUEST} messages per request` },
        { status: 400 }
      );
    }

    // ✅ VALIDATE MESSAGE CONTENT
    for (const msg of messages) {
      const text = typeof msg.content === "string" ? msg.content : "";
      if (text.length > MAX_MESSAGE_LENGTH) {
        return NextResponse.json(
          { error: `Message exceeds ${MAX_MESSAGE_LENGTH} character limit` },
          { status: 400 }
        );
      }
    }

    // ✅ VALIDATE SESSION ID FORMAT
    if (!/^[a-f0-9\-]{36}$/i.test(sessionId) && sessionId !== "default") {
      return NextResponse.json(
        { error: "Invalid sessionId format" },
        { status: 400 }
      );
    }

    // ✅ RATE LIMIT WITH ACTUAL USERID (server-verified)
    await rateLimit(authenticatedUserId, 1500);

    const latestUser = [...messages].reverse().find((m: { role: string }) => m.role === "user");
    const userText = latestUser?.content || "";

    // ... rest of implementation uses authenticatedUserId instead of userId ...
    
    const analysis = await SessionOrchestrator.processTurn({
      userId: authenticatedUserId,  // ✅ Use verified userId
      sessionId,
      userText,
    });

    // ... rest unchanged ...
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("Chat API Critical error:", error);
    return new Response(
      JSON.stringify({ error: "Our systems are momentarily resting. Please try again in a few moments." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
```

---

## FIX #6: Fix Letter API — Add Authentication & HTML Escaping

### File: `app/api/letter/route.ts`

**BEFORE (Vulnerable):**
```typescript
export async function POST(req: Request) {
  try {
    const { 
      userName, 
      userEmail,
      historyText,
      googleApiKey: userGoogleKey
    } = await req.json();

    await rateLimit(userName || "anonymous-letter", 3000);
    
    // ... later ...
    
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background: #060814; color: #ffffff; border-radius: 20px;">
        <h1 style="color: #A78BFA;">ArogyaMind</h1>
        <p style="color: #9ca3af; font-size: 14px; margin-bottom: 30px;">A quiet moment of reflection just for you.</p>
        <div style="background: rgba(255,255,255,0.05); padding: 30px; border-radius: 15px; border: 1px solid rgba(255,255,255,0.1); line-height: 1.6;">
          ${letterText.replace(/\n/g, "<br/>")}
        </div>
      </div>
    `,
```

**AFTER (Fixed):**
```typescript
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";

const MAX_HISTORY_LENGTH = 20000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

export async function POST(req: NextRequest) {
  try {
    // ✅ REQUIRE AUTHENTICATION
    const authenticatedUserId = await requireAuth(req);

    const { 
      userName, 
      userEmail,
      historyText,
      googleApiKey: userGoogleKey
    } = await req.json();

    // ✅ VALIDATE INPUT
    if (!userName || typeof userName !== "string" || userName.length > 100) {
      return NextResponse.json(
        { error: "Invalid userName" },
        { status: 400 }
      );
    }

    if (userEmail && !EMAIL_REGEX.test(userEmail)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    if (!historyText || typeof historyText !== "string" || historyText.length > MAX_HISTORY_LENGTH) {
      return NextResponse.json(
        { error: `historyText must be under ${MAX_HISTORY_LENGTH} characters` },
        { status: 400 }
      );
    }

    await rateLimit(authenticatedUserId, 3000);

    // ... generate letterText ...

    if (resend && userEmail) {
      try {
        console.log(`[Email] Sending wellness letter to ${userEmail}...`);
        await resend.emails.send({
          from: "ArogyaMind <onboarding@resend.dev>",
          to: userEmail,
          subject: "Your Weekly Wellness Reflection 🌌",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background: #060814; color: #ffffff; border-radius: 20px;">
              <h1 style="color: #A78BFA;">ArogyaMind</h1>
              <p style="color: #9ca3af; font-size: 14px; margin-bottom: 30px;">A quiet moment of reflection just for you.</p>
              <div style="background: rgba(255,255,255,0.05); padding: 30px; border-radius: 15px; border: 1px solid rgba(255,255,255,0.1); line-height: 1.6;">
                ${escapeHtml(letterText).replace(/\n/g, "<br/>")}
              </div>
              <p style="color: #6b7280; font-size: 11px; margin-top: 40px; text-align: center;">
                Generated by your AI Companion. This is not medical advice.<br/>
                © 2026 ArogyaMind
              </p>
            </div>
          `,
        });
      } catch (emailErr: any) {
        console.error("[Email] Failed to send:", emailErr.message);
      }
    }

    return Response.json({ status: "success", text: letterText });

  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("Letter API Critical error:", error);
    return new Response(
      JSON.stringify({ status: "failed", error: "Unable to generate your letter right now." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
```

---

## FIX #7: Fix Avatar Stream Create — Add URL Validation

### File: `app/api/avatar/stream/create/route.ts`

**BEFORE (Vulnerable):**
```typescript
const { source_url } = await req.json();

const response = await axios.post(
  "https://api.d-id.com/talks/streams",
  {
    source_url: source_url || "https://d-id-public-bucket.s3.us-west-2.amazonaws.com/alice.jpg",
  },
);
```

**AFTER (Fixed):**
```typescript
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";

// Whitelist of allowed image sources
const ALLOWED_SOURCES = [
  "https://d-id-public-bucket.s3.us-west-2.amazonaws.com/",
  "https://your-cdn.example.com/avatars/",
  // Add your own S3 bucket or CDN here
];

function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    
    // ✅ Must be HTTPS
    if (parsed.protocol !== "https:") return false;
    
    // ✅ Must be in whitelist
    const isWhitelisted = ALLOWED_SOURCES.some(allowed => url.startsWith(allowed));
    if (!isWhitelisted) return false;
    
    return true;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    // ✅ REQUIRE AUTHENTICATION
    const authenticatedUserId = await requireAuth(req);

    const { source_url } = await req.json();

    // ✅ VALIDATE URL
    const imageUrl = source_url || "https://d-id-public-bucket.s3.us-west-2.amazonaws.com/alice.jpg";
    
    if (!isValidImageUrl(imageUrl)) {
      return NextResponse.json(
        { error: "Invalid image URL. Must be HTTPS and from approved sources." },
        { status: 400 }
      );
    }

    const response = await axios.post(
      "https://api.d-id.com/talks/streams",
      {
        source_url: imageUrl,
      },
      {
        headers: {
          Authorization: `Basic ${DID_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return NextResponse.json(response.data);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("D-ID Stream Create Error:", error.response?.data || error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

---

## FIX #8: Fix Avatar Stream Speak — Add Text Validation

### File: `app/api/avatar/stream/speak/route.ts`

**BEFORE (Vulnerable):**
```typescript
const { streamId, text, session_id } = await req.json();
```

**AFTER (Fixed):**
```typescript
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";

const MAX_TEXT_LENGTH = 1000;
const STREAM_ID_REGEX = /^[a-zA-Z0-9\-_]+$/;

function isValidStreamId(id: string): boolean {
  return typeof id === "string" && id.length > 0 && id.length < 100 && STREAM_ID_REGEX.test(id);
}

export async function POST(req: NextRequest) {
  try {
    // ✅ REQUIRE AUTHENTICATION
    const authenticatedUserId = await requireAuth(req);

    const { streamId, text, session_id } = await req.json();

    // ✅ VALIDATE streamId
    if (!isValidStreamId(streamId)) {
      return NextResponse.json(
        { error: "Invalid streamId format" },
        { status: 400 }
      );
    }

    // ✅ VALIDATE text
    if (typeof text !== "string" || text.length === 0) {
      return NextResponse.json(
        { error: "text must be a non-empty string" },
        { status: 400 }
      );
    }

    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { error: `Text exceeds ${MAX_TEXT_LENGTH} character limit` },
        { status: 400 }
      );
    }

    const response = await axios.post(
      `https://api.d-id.com/talks/streams/${streamId}`,
      {
        script: {
          type: "text",
          input: text,
          provider: {
            type: "microsoft",
            voice_id: "en-US-AndrewNeural",
          },
        },
        session_id,
      },
      {
        headers: {
          Authorization: `Basic ${DID_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return NextResponse.json(response.data);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("D-ID Speak Error:", error.response?.data || error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

---

## FIX #9: Fix Rate Limiting — Use Redis

### File: `lib/rate-limit.ts`

**BEFORE (Vulnerable):**
```typescript
const lastCallMap = new Map<string, number>();

export async function rateLimit(identifier: string, minIntervalMs: number = 1000) {
  const now = Date.now();
  const lastCall = lastCallMap.get(identifier) || 0;
  const elapsed = now - lastCall;
  
  if (elapsed < minIntervalMs) {
    const waitTime = minIntervalMs - elapsed;
    console.warn(`[RATE LIMIT] Throttling ${identifier} for ${waitTime}ms`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  
  lastCallMap.set(identifier, Date.now());
}
```

**AFTER (Fixed):**
```typescript
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

const ratelimitMap = new Map<string, Ratelimit>();

function getRatelimit(namespace: string): Ratelimit {
  if (!ratelimitMap.has(namespace)) {
    ratelimitMap.set(
      namespace,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, "1 m"), // 10 requests per minute
        analytics: true,
      })
    );
  }
  return ratelimitMap.get(namespace)!;
}

export async function rateLimit(
  identifier: string,
  minIntervalMs: number = 1000
): Promise<void> {
  const ratelimit = getRatelimit("global");
  const { success } = await ratelimit.limit(identifier);

  if (!success) {
    throw new Error("Rate limit exceeded");
  }
}
```

**Alternative (if Redis not available):**
```typescript
import LRU from "lru-cache";

const cache = new LRU<string, number>({
  max: 10000,
  ttl: 1000 * 60 * 60, // 1 hour TTL
  updateAgeOnGet: true,
});

export async function rateLimit(identifier: string, minIntervalMs: number = 1000): Promise<void> {
  const now = Date.now();
  const lastCall = cache.get(identifier) || 0;
  const elapsed = now - lastCall;

  if (elapsed < minIntervalMs) {
    throw new Error("Rate limit exceeded");
  }

  cache.set(identifier, now);
}
```

---

## FIX #10: Fix Routes Configuration

### File: `lib/routes.ts`

**BEFORE (Vulnerable):**
```typescript
export const PUBLIC_ONLY_ROUTES: readonly string[] = [
  ROUTES.LOGIN,
  ROUTES.SIGNUP,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
  ROUTES.VERIFY_EMAIL,
];
```

**AFTER (Fixed):**
```typescript
export const PUBLIC_ONLY_ROUTES: readonly string[] = [
  ROUTES.LOGIN,
  ROUTES.SIGNUP,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
  ROUTES.VERIFY_EMAIL,
  ROUTES.VERIFY_OTP,  // ✅ ADDED
];
```

---

## FIX #11: Fix PII Handling

### File: `core/modules/01-input-processing/text/textInputHandler.ts`

**BEFORE (Vulnerable):**
```typescript
const matches = sanitized.match(pattern);
if (matches) {
  strippedPII.push(...matches.map((m) => `${name}:${m}`));
  sanitized = sanitized.replace(pattern, replacement);
}
```

**AFTER (Fixed):**
```typescript
const matches = sanitized.match(pattern);
if (matches) {
  // ✅ Only log the type, not the actual value
  strippedPII.push(...matches.map(() => name));
  sanitized = sanitized.replace(pattern, replacement);
}
```

Or better yet:

```typescript
const matches = sanitized.match(pattern);
if (matches) {
  // ✅ Hash the PII instead of storing it plaintext
  const crypto = require("crypto");
  strippedPII.push(
    ...matches.map((m) => {
      const hash = crypto.createHash("sha256").update(m).digest("hex");
      return `${name}:${hash}`;
    })
  );
  sanitized = sanitized.replace(pattern, replacement);
}
```

---

## 🧪 TEST CASES FOR ALL FIXES

See `COMPREHENSIVE_TESTS.ts` (file to be created next)

