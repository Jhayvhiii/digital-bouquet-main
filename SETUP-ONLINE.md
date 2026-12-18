# Paano Gawing Public Website + Supabase Auth (Protected Admin)

Handa na ang website na ito para sa **online cloud sync** at **secure Supabase Auth** (libre).
- **Public (girlfriend / nililigawan):** pwedeng mag-submit ng sagot nang walang login, pero **hindi** makakabasa ng sagot ng iba (`INSERT` only).
- **Admin (ikaw):** naka-protect ang `#admin` route at database records gamit ang **Supabase Auth + `app_metadata.role = "admin"`** + **Row Level Security (RLS)**. Walang hardcoded password sa public website!

---

## Step 1: Gumawa ng Supabase Project at Tables

1. Pumunta sa [supabase.com](https://supabase.com) at gumawa ng libreng project (hal. `digital-bouquet`, region: `Singapore`).
2. Sa left sidebar, i-click ang **SQL Editor** -> **New query**.
3. Buksan ang `supabase-setup.sql`, i-copy **lahat**, i-paste sa SQL Editor, at i-click ang **Run**.

---

## Step 2: Gumawa ng Admin Account (Supabase Auth)

1. Sa Supabase left sidebar, pumunta sa **Authentication** -> **Users**.
2. I-click ang **Add user** -> **Create new user**.
3. Ilagay ang **Email** at **Password** mo, i-check ang **Auto Confirm User**, tapos i-click ang **Create user**.
4. Bumalik sa **SQL Editor** -> **New query**, palitan ng email mo, at i-run ito para maging `admin` ang account mo:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'your-admin-email@example.com';
   ```
   *(Importante: kung naka-login ka na bago mo ito i-run, mag-logout at mag-login ulit para ma-refresh ang JWT token.)*
5. *(Recommended)* I-off ang public sign-ups para ikaw lang ang may account: **Authentication** -> **Sign In / Providers** -> i-toggle OFF ang **Allow new users to sign up**.

---

## Step 3: Ilagay ang URL at Publishable Key sa `app.js`

1. Sa Supabase left sidebar, pumunta sa **Project Settings** -> **API** (o **API Keys**).
2. I-copy ang:
   - **Project URL** (`https://xxxxxxxxxxxx.supabase.co`)
   - **Publishable key** (`sb_publishable_...`) — *Huwag kailanman ilagay ang `service_role` o `secret` key!*
3. Buksan ang `app.js` at i-paste sa `SUPABASE_CONFIG`:

```js
const SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT-ID.supabase.co',
  publishableKey: 'sb_publishable_...',
};
```

4. I-save ang `app.js`.

---

## Step 4: I-publish ang Website Online (Libre)

Siguraduhing **lahat ng 3 files** ay naka-upload/push: `index.html`, `app.css`, at `app.js`.

### Option A: GitHub Pages
1. Gumawa ng **Public** repo sa [github.com/new](https://github.com/new) (hal. `digital-bouquet`).
2. I-run sa PowerShell sa loob ng folder na ito:
   ```powershell
   git add index.html app.css app.js
   git commit -m "Add Supabase Auth and protected admin dashboard"
   git branch -M main
   git remote add origin https://github.com/USERNAME-MO/digital-bouquet.git
   git push -u origin main
   ```
3. Sa GitHub repo -> **Settings** -> **Pages** -> **Deploy from a branch** -> `main` / `/ (root)` -> **Save**.
4. Ang public link mo: `https://USERNAME-MO.github.io/digital-bouquet/`

### Option B: Vercel / Netlify Drop
- I-connect ang GitHub repo sa [vercel.com](https://vercel.com), o i-drag-and-drop ang folder sa [app.netlify.com/drop](https://app.netlify.com/drop).

---

## Step 5: Paano Gamitin

- **I-send sa kanya:** `https://YOUR-PUBLIC-LINK/`
- **Para makita ang sagot niya:** buksan ang `https://YOUR-PUBLIC-LINK/#admin` (o i-click ang **Admin** lock icon sa top-right) at mag-sign in gamit ang **Supabase Admin email at password** mo.
- Makikita mo ang green badge na **`Supabase Auth & Sync`**. I-click ang **Refresh** anumang oras para sa bagong sagot.
