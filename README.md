# Seraflame — Standalone Website (`seraflame.com`)

Static HTML, CSS, and minimal JavaScript hosted on **GitHub Pages** (same secure, zero-framework setup as `joyful-purpose-coaching`).

## Security Design
- **Zero backend runtime / zero CMS:** Pure static files served over GitHub Pages CDN — no WordPress/Squarespace plugins, no server secrets.
- **Self-hosted assets & fonts:** All 10 photos (WebP) and Cinzel/Cormorant `.woff2` fonts live in `assets/` — zero Squarespace CDN dependency and zero Google Fonts tracking.
- **Strict Content-Security-Policy:** Restricts scripts/styles/fonts/images to `'self'` and allows outbound POSTs only to Astra's insert-only Supabase `contact_messages` endpoint (RLS allows insert-only, never read).
- **Least-privilege GitHub Actions deploy:** Only `contents: read`, `pages: write`, `id-token: write`.
- **Custom-domain takeover protection:** Verify `seraflame.com` in GitHub Settings → Pages before/when attaching DNS, and turn on **Enforce HTTPS**.

## GoDaddy DNS Cutover (`seraflame.com` → GitHub Pages)
In **GoDaddy → My Products → `seraflame.com` → DNS**:

1. **Delete / Turn OFF Domain Forwarding** (currently redirecting `seraflame.com` → `www.joyfulpurposecoaching.com/seraflame`).
2. **Replace existing `@` A records** with GitHub Pages' 4 official IPv4 addresses:
   - `A` · Name `@` · Value `185.199.108.153`
   - `A` · Name `@` · Value `185.199.109.153`
   - `A` · Name `@` · Value `185.199.110.153`
   - `A` · Name `@` · Value `185.199.111.153`
3. *(Recommended)* **Add IPv6 `AAAA` records** for `@`:
   - `AAAA` · Name `@` · Value `2606:50c0:8000::153`
   - `AAAA` · Name `@` · Value `2606:50c0:8001::153`
   - `AAAA` · Name `@` · Value `2606:50c0:8002::153`
   - `AAAA` · Name `@` · Value `2606:50c0:8003::153`
4. **Update `www` CNAME record:**
   - `CNAME` · Name `www` · Value `jcisit.github.io`
5. *(Recommended for max security)* **Enable DNSSEC** in GoDaddy DNS settings, and add the GitHub Pages **domain-verification TXT record** (`_github-pages-challenge-JCisIT`) from GitHub → Settings → Pages → Verified domains so nobody can ever claim `seraflame.com` on another GitHub repo.
6. Tell Deputy/Architect **"DNS is updated"** so we commit `CNAME` (`seraflame.com`), attach the custom domain on `JCisIT/seraflame`, and enable **Enforce HTTPS**.
