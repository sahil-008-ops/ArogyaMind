# 🔧 COMPREHENSIVE FIX PROMPT FOR ALL VULNERABILITIES

Copy this entire prompt into Claude (or your AI assistant) to fix all 17 bugs in the ArogyaMind application.

---

## CONTEXT

I have a Next.js/React mental health application (ArogyaMind) with critical security vulnerabilities. A professional security audit identified **17 bugs** across authentication, encryption, API protection, and input validation. I need all of them fixed.

**Audit Documents Available:**
- `DEBUG_REPORT.md` - Detailed analysis of all 17 bugs with root causes
- `FIXES.md` - Before/after code samples showing how to fix each bug
- `COMPREHENSIVE_TESTS.ts` - Test suite with 40+ test cases
- `AUDIT_SUMMARY.md` - Executive summary with timeline

All files are in the project root directory.

---

## YOUR TASK

Fix **ALL 17 bugs** in the ArogyaMind application, implementing proper authentication, encryption, input validation, and rate limiting.

### Success Criteria
1. ✅ All CRITICAL bugs (5) are fixed - authentication, encryption, SSRF
2. ✅ All HIGH bugs (6) are fixed - rate limiting, validation, PII handling
3. ✅ All MEDIUM bugs (4) are fixed - error handling, configuration
4. ✅ All LOW bugs (2) are fixed - randomness, information disclosure
5. ✅ Code compiles without errors
6. ✅ TypeScript type checking passes
7. ✅ No new vulnerabilities introduced
8. ✅ Test cases pass

---

## PHASE 1: CRITICAL FIXES (Do These First)

### Priority 1A: Implement JWT Authentication (Bug #1, #2, #3)

**What to fix:**
- Replace hardcoded `demo-session=true` cookie with proper JWT authentication
- Add authentication checks to ALL API endpoints
- Replace client-side userId with server-verified authentication

**Requirements:**
- [ ] Create `lib/auth.ts` with `getAuthUser()` and `requireAuth()` functions
- [ ] Update `middleware.ts` to verify JWT tokens instead of demo cookie
- [ ] Add `requireAuth()` check to ALL POST/GET endpoints in `/app/api/`
- [ ] Use `jose` library for JWT verification
- [ ] Generate JWT_SECRET from environment variable (with validation)
- [ ] All API endpoints must validate authentication and return 401 if not authenticated

**Reference:** See `FIXES.md` sections "FIX #1", "FIX #4", and "FIX #5"

**Files to modify:**
- `middleware.ts`
- `app/api/chat/route.ts`
- `app/api/letter/route.ts`
- `app/api/avatar/stream/create/route.ts`
- `app/api/avatar/stream/sdp/route.ts`
- `app/api/avatar/stream/speak/route.ts`
- `app/api/avatar/stream/ice/route.ts`
- `app/api/avatar/stream/delete/route.ts`
- `app/api/avatar/create/route.ts`
- `app/api/avatar/status/[taskId]/route.ts`
- (Create new) `lib/auth.ts`

---

### Priority 1B: Fix Encryption (Bug #5)

**What to fix:**
- Remove all-zeros default encryption key
- Fix key parsing from UTF-8 to hex
- Validate encryption key length (32 bytes)

**Requirements:**
- [ ] Update `lib/keys.ts` getEncryptionKey() to require environment variable and validate hex format
- [ ] Update `core/modules/06-security/encryption.ts` to parse key as hex, not UTF-8
- [ ] Add validation that KEY.length === 32
- [ ] Throw error if ENCRYPTION_KEY not set or invalid format
- [ ] Update environment variables to require ENCRYPTION_KEY setup
- [ ] Provide helper script to generate valid encryption key

**Reference:** See `FIXES.md` sections "FIX #2" and "FIX #3"

**Files to modify:**
- `lib/keys.ts`
- `core/modules/06-security/encryption.ts`

---

### Priority 1C: Add URL Validation (Bug #4)

**What to fix:**
- Validate URLs in avatar/stream endpoints to prevent SSRF
- Only allow HTTPS URLs from whitelisted sources
- Reject file://, http://, and other dangerous schemes

**Requirements:**
- [ ] Create whitelist of allowed image sources (S3, CDN)
- [ ] Add `isValidImageUrl()` function to validate URLs
- [ ] Implement in `/app/api/avatar/stream/create/route.ts`
- [ ] Implement in `lib/kling.ts` createAvatarTask()
- [ ] Reject non-HTTPS URLs with 400 Bad Request
- [ ] Return meaningful error messages

**Reference:** See `FIXES.md` section "FIX #7"

**Files to modify:**
- `app/api/avatar/stream/create/route.ts`
- `lib/kling.ts`

---

### Priority 1D: Add Input Validation (Bug #10, #12)

**What to fix:**
- Add text length limits on avatar/speak endpoint
- Validate stream IDs and task IDs format
- Add maximum message validation

**Requirements:**
- [ ] Define constants: MAX_TEXT_LENGTH = 1000, MAX_MESSAGES_PER_REQUEST = 50, MAX_MESSAGE_LENGTH = 4000
- [ ] Add text length check in `/app/api/avatar/stream/speak/route.ts`
- [ ] Add streamId format validation (regex: `^[a-zA-Z0-9\-_]+$`)
- [ ] Add taskId format validation
- [ ] Add message array validation in chat endpoint
- [ ] Return 400 Bad Request for invalid input

**Reference:** See `FIXES.md` sections "FIX #8" and "FIX #5"

**Files to modify:**
- `app/api/avatar/stream/speak/route.ts`
- `app/api/avatar/stream/sdp/route.ts`
- `app/api/chat/route.ts`

---

## PHASE 2: HIGH PRIORITY FIXES

### Priority 2A: Fix Rate Limiting (Bug #6)

**What to fix:**
- Replace in-memory rate limiter with Redis-based solution
- Make it actually reject requests instead of just delaying
- Fix memory leak from unbounded Map

**Requirements:**
- [ ] Install `@upstash/ratelimit` and `@upstash/redis`
- [ ] Rewrite `lib/rate-limit.ts` to use Redis Ratelimit
- [ ] Throw error instead of using setTimeout
- [ ] Test with multiple concurrent requests
- [ ] Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN to .env

**Alternative (if Redis not available):**
- [ ] Use `lru-cache` package for bounded in-memory cache with TTL
- [ ] Set `max: 10000` entries, `ttl: 1 hour`
- [ ] Actually throw errors when limit exceeded

**Reference:** See `FIXES.md` section "FIX #9"

**Files to modify:**
- `lib/rate-limit.ts`

---

### Priority 2B: Fix PII Handling (Bug #7)

**What to fix:**
- Remove actual PII values from `strippedPII` array
- Only log PII type, not actual values
- Or hash PII values instead of storing plaintext

**Requirements:**
- [ ] Update `core/modules/01-input-processing/text/textInputHandler.ts`
- [ ] Option A: Only push PII type (e.g., "email" not "victim@gmail.com")
- [ ] Option B: Hash PII values with SHA-256
- [ ] Remove actual PII from strippedPII array
- [ ] Don't pass unredacted PII to logs

**Reference:** See `FIXES.md` section "FIX #11"

**Files to modify:**
- `core/modules/01-input-processing/text/textInputHandler.ts`

---

### Priority 2C: Add ID Validation (Bug #8)

**What to fix:**
- Validate stream IDs belong to authenticated user
- Validate task IDs belong to authenticated user
- Prevent accessing other users' data

**Requirements:**
- [ ] Add owner/userId field to stream tracking
- [ ] Add owner/userId field to task tracking
- [ ] In `app/api/avatar/stream/sdp/route.ts`: verify streamId belongs to user
- [ ] In `app/api/avatar/stream/ice/route.ts`: verify streamId belongs to user
- [ ] In `app/api/avatar/status/[taskId]/route.ts`: verify taskId belongs to user
- [ ] Return 403 Forbidden if user doesn't own resource

**Note:** This may require database schema changes to track stream/task ownership

**Files to modify:**
- `app/api/avatar/stream/sdp/route.ts`
- `app/api/avatar/stream/ice/route.ts`
- `app/api/avatar/status/[taskId]/route.ts`

---

### Priority 2D: Fix HTML Injection (Bug #9)

**What to fix:**
- Escape HTML characters in email templates
- Prevent malicious HTML from executing in emails

**Requirements:**
- [ ] Create `escapeHtml()` function that escapes: & < > " '
- [ ] Apply escaping to `letterText` before inserting in email HTML
- [ ] Update `app/api/letter/route.ts`
- [ ] Test with HTML content from AI response

**Reference:** See `FIXES.md` section "FIX #6"

**Files to modify:**
- `app/api/letter/route.ts`

---

### Priority 2E: Fix Route Configuration (Bug #11)

**What to fix:**
- Add VERIFY_OTP to PUBLIC_ONLY_ROUTES

**Requirements:**
- [ ] Update `lib/routes.ts`
- [ ] Add `ROUTES.VERIFY_OTP` to `PUBLIC_ONLY_ROUTES` array
- [ ] Test that authenticated users can still access /verify-otp

**Reference:** See `FIXES.md` section "FIX #10"

**Files to modify:**
- `lib/routes.ts`

---

## PHASE 3: MEDIUM PRIORITY FIXES

### Priority 3A: Fix Async Error Handling (Bug #12)

**What to fix:**
- Add error handling for `SessionOrchestrator.processTurn()`
- Validate analysis result is not null before using

**Requirements:**
- [ ] In `app/api/chat/route.ts`, add try-catch around processTurn()
- [ ] Check that analysis is not null before accessing properties
- [ ] Return meaningful error if processing fails
- [ ] Log error details

**Files to modify:**
- `app/api/chat/route.ts`

---

### Priority 3B: Consolidate Crisis Resources (Bug #13)

**What to fix:**
- Make crisis resources consistent across modules
- Use Indian numbers throughout app

**Requirements:**
- [ ] Update `core/modules/04-counseling-engine/crisis.ts`
- [ ] Replace hardcoded "988" with proper Indian crisis resources
- [ ] Use same resources as defined in `lib/counsellor.ts` CRISIS_RESOURCES
- [ ] Ensure all crisis messages use correct phone numbers

**Files to modify:**
- `core/modules/04-counseling-engine/crisis.ts`
- `core/modules/04-counseling-engine/index.ts`

---

### Priority 3C: Fix Key Format Documentation (Bug #14)

**What to fix:**
- Update comments about key format (hex vs UTF-8)
- Ensure consistency between documentation and code

**Requirements:**
- [ ] Update comments in `lib/keys.ts` to clarify "64-character hex string"
- [ ] Update comments in `core/modules/06-security/encryption.ts`
- [ ] Add example: how to generate valid key
- [ ] Document in .env.example

**Files to modify:**
- `lib/keys.ts`
- `core/modules/06-security/encryption.ts`

---

### Priority 3D: Add Image Validation (Bug #15)

**What to fix:**
- Validate base64 image data before sending
- Check image size limits
- Validate image format

**Requirements:**
- [ ] In `app/chat/page.tsx`, add image validation before sending
- [ ] Check base64 string is valid
- [ ] Check file size < 5MB
- [ ] Validate image format (PNG, JPEG, WebP only)
- [ ] Return error to user if invalid

**Files to modify:**
- `app/chat/page.tsx`
- (Create utility) `lib/image-validation.ts`

---

## PHASE 4: LOW PRIORITY FIXES

### Priority 4A: Use Cryptographic Randomness (Bug #16)

**What to fix:**
- Replace Math.random() with proper crypto randomness
- Use it for processing IDs and other security-sensitive values

**Requirements:**
- [ ] In `core/orchestrator.ts` processingId: use `crypto.randomUUID()` or `crypto.randomBytes()`
- [ ] Update any other uses of Math.random() for security purposes
- [ ] Test IDs are properly random

**Files to modify:**
- `core/orchestrator.ts`

---

### Priority 4B: Add Letter Email Validation (Bug #9 - Extended)

**What to fix:**
- Validate email format before sending
- Prevent sending to invalid addresses

**Requirements:**
- [ ] Add email format validation (regex)
- [ ] Reject invalid email addresses with 400 Bad Request
- [ ] Add to `app/api/letter/route.ts`

**Files to modify:**
- `app/api/letter/route.ts`

---

## TESTING REQUIREMENTS

### 1. Run Existing Test Suite
```bash
npm test -- COMPREHENSIVE_TESTS.ts
```

Expected: All 40+ tests should pass after fixes

### 2. Manual Testing

**Authentication Flow:**
- [ ] Unauthenticated user cannot access /chat (redirects to /login)
- [ ] Can only access protected routes with valid JWT
- [ ] Forging demo-session cookie doesn't work
- [ ] JWT token expiration works

**Encryption:**
- [ ] Encryption key required in .env
- [ ] Invalid key format throws error
- [ ] Data can be encrypted and decrypted correctly
- [ ] All-zeros key doesn't work

**API Protection:**
- [ ] GET /api/chat without auth returns 401
- [ ] POST /api/letter without auth returns 401
- [ ] All avatar endpoints require auth

**Input Validation:**
- [ ] Text > 1000 chars rejected with 400
- [ ] Invalid streamId rejected with 400
- [ ] Messages > 4000 chars rejected with 400
- [ ] Non-HTTPS URLs rejected with 400

**Rate Limiting:**
- [ ] Excessive requests rejected (not just delayed)
- [ ] Works across multiple server instances (with Redis)
- [ ] Proper TTL prevents memory leak

**PII:**
- [ ] PII not in logs or responses
- [ ] User email/phone redacted from messages
- [ ] Only redaction type logged, not actual values

### 3. Security Testing

**Try these attacks (should all fail):**

```bash
# Attack 1: Auth bypass
curl -X GET http://localhost:3000/chat \
  -H "Cookie: demo-session=true"
# Expected: 307 redirect to /login (not 200)

# Attack 2: No auth API
curl -X POST http://localhost:3000/api/chat \
  -d '{"userId":"victim","messages":[]}'
# Expected: 401 Unauthorized (not 200)

# Attack 3: SSRF
curl -X POST http://localhost:3000/api/avatar/stream/create \
  -d '{"source_url":"http://localhost:8080"}'
# Expected: 400 Bad Request (not 200)

# Attack 4: Large text
curl -X POST http://localhost:3000/api/avatar/stream/speak \
  -d '{"streamId":"x","text":"'$(python3 -c "print('x'*10000)")'","session_id":"x"}'
# Expected: 400 Bad Request (not 200)
```

### 4. Compilation & Type Checking

```bash
npm run build
npx tsc --noEmit
npm run lint
```

Expected: No errors or warnings

---

## IMPLEMENTATION STRATEGY

### Option A: Sequential (Recommended for First Time)
1. Fix Phase 1A (JWT Auth) - foundational
2. Fix Phase 1B (Encryption) - data protection
3. Fix Phase 1C (URL Validation) - SSRF prevention
4. Fix Phase 1D (Input Validation) - immediate protection
5. Fix Phase 2 (Rate limiting, PII, etc.)
6. Fix Phase 3 (Error handling, configuration)
7. Fix Phase 4 (Low priority)

### Option B: Parallel (Faster, Requires Coordination)
- One developer: Phase 1A + 1B (Auth + Encryption)
- One developer: Phase 1C + 1D (Validation)
- One developer: Phase 2 (Rate limit + PII)
- One developer: Phase 3 + 4 (Medium + Low)
- Merge changes carefully with git

---

## ENVIRONMENT VARIABLES TO ADD

```bash
# Authentication
JWT_SECRET=generate-with-openssl-rand-hex-64  # Required, must be 64+ chars
JWT_EXPIRY=24h

# Encryption
ENCRYPTION_KEY=<generate-with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">

# Rate Limiting (if using Redis)
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# Existing (keep as is)
GOOGLE_GENERATIVE_AI_API_KEY=...
DID_API_KEY=...
RESEND_API_KEY=...
KLING_ACCESS_KEY=...
KLING_SECRET_KEY=...
```

---

## GIT WORKFLOW

```bash
# Create feature branch
git checkout -b fix/critical-security-audit

# Commit by phase
git commit -m "Fix auth system - implement JWT authentication"
git commit -m "Fix encryption - proper key derivation and parsing"
git commit -m "Fix SSRF - add URL validation"
# etc.

# Before merging
npm test
npm run build
npm run lint

# Create PR for review
git push origin fix/critical-security-audit
```

---

## SUCCESS CHECKLIST

- [ ] All 17 bugs documented in code comments
- [ ] All 17 bugs fixed with proper code
- [ ] COMPREHENSIVE_TESTS.ts passes completely
- [ ] No compilation errors
- [ ] No TypeScript errors
- [ ] No linting errors
- [ ] All security attacks blocked
- [ ] Encryption working end-to-end
- [ ] Rate limiting properly rejecting
- [ ] Authentication on all endpoints
- [ ] Input validation on all inputs
- [ ] PII not logged
- [ ] HTML properly escaped
- [ ] Tests document the fixes
- [ ] Code reviewed by security person
- [ ] Ready for production deployment

---

## HELPFUL REFERENCES

**Within Your Project:**
- `DEBUG_REPORT.md` - Full vulnerability details
- `FIXES.md` - Code examples for each fix
- `COMPREHENSIVE_TESTS.ts` - Test suite to verify fixes
- `AUDIT_SUMMARY.md` - Timeline and effort estimates

**External Resources:**
- JWT Auth: https://nextjs.org/docs/authentication
- Input Validation: https://github.com/colinhacks/zod (or yup)
- Rate Limiting: https://github.com/upstash/ratelimit-js
- Crypto: Node.js `crypto` module docs
- OWASP Top 10: https://owasp.org/Top10/

---

## QUESTIONS TO ASK IF STUCK

1. **"How do I get the JWT_SECRET?"**
   - Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - Must be 64+ characters
   - Store in `.env.local` (never commit)

2. **"What should the JWT contain?"**
   - `sub` (subject) - the userId
   - `exp` (expiration) - current time + 24 hours
   - `iat` (issued at) - current time
   - Use `jose` library for signing

3. **"How do I know if auth is working?"**
   - Access /chat without auth → redirects to /login
   - Forging cookies doesn't work
   - All API endpoints return 401 without valid JWT

4. **"What's a valid encryption key?"**
   - 64 hexadecimal characters (32 bytes)
   - Example: `a1b2c3d4e5f6...` (64 chars)
   - Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

5. **"How do I test rate limiting?"**
   - Send 11 requests in quick succession
   - 11th should fail with 429 Too Many Requests
   - Wait 1 minute, should work again

---

## ESTIMATED EFFORT (Per Developer)

- Phase 1 (Critical): 17 hours
- Phase 2 (High): 11 hours
- Phase 3 (Medium): 6 hours
- Phase 4 (Low): 2 hours
- Testing & Validation: 8 hours
- **Total: 44 hours**

**With 2 Developers:** ~22-30 hours
**With 3 Developers:** ~15-20 hours
**With Full Team (4):** ~2-3 weeks calendar time

---

## FINAL NOTES

This is a complete, actionable prompt. Everything you need to fix is documented:
- Where the bugs are (file + line number)
- Why they're bugs (root cause)
- How to fix them (code examples)
- How to verify fixes (test cases)

**Do NOT skip authentication fixes.** These are critical and foundational for everything else.

**Do NOT deploy without Phase 1 complete.** The app is currently vulnerable to complete compromise.

**Do test thoroughly.** Use COMPREHENSIVE_TESTS.ts to verify each fix.

Good luck! This is fixable and achievable. Focus on one phase at a time.

