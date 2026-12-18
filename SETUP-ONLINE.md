# Paano Gawing Public Website (Para Makita ang Sagot Kahit sa Ibang Device)

Handa na ang website na ito para sa **online cloud sync** gamit ang **Supabase** (libre) at **GitHub Pages / Vercel** (libre). Sundan lang ang 3 steps na ito (~5 minutes lang).

---

## Step 1: Gumawa ng Libreng Database sa Supabase

1. Pumunta sa [supabase.com](https://supabase.com) at mag-sign up / log in (pwedeng gamit ang GitHub o Google).
2. I-click ang **New project**, lagyan ng pangalan (hal. `digital-bouquet`), mag-set ng kahit anong database password, piliin ang pinakamalapit na region (hal. `Singapore`), tapos i-click ang **Create new project**.
3. Hintayin matapos ang setup (~1 minute).
4. Sa left sidebar, i-click ang **SQL Editor** -> **New query**.
5. Buksan ang file na `supabase-setup.sql` sa folder na ito, i-copy **lahat**, i-paste sa SQL Editor, at i-click ang **Run**.

---

## Step 2: Ilagay ang URL at API Key sa `app.js`

1. Sa Supabase left sidebar, pumunta sa **Project Settings** (gear icon) -> **API** (o **API Keys**).
2. I-copy ang dalawang ito:
   - **Project URL** (hal. `https://abcdefghijkl.supabase.co`)
   - **anon public** key (yung mahabang string na nagsisimula sa `eyJ...` o `sb_publishable_...`)
3. Buksan ang `app.js` at i-paste sa pinakataas (`SUPABASE_CONFIG`):

```js
const SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT-ID.supabase.co',
  anonKey: 'YOUR-ANON-PUBLIC-KEY',
};
```

4. *(Optional pero recommended)* Palitan mo na rin ang `username` at `password` sa `ADMIN_CONFIG` sa pinakataas ng `app.js`.
5. I-save ang `app.js`.

---

## Step 3: I-publish ang Website Online (Libre)

Siguraduhing **lahat ng 3 files** ay naka-upload/push: `index.html`, `app.css`, at `app.js`.

### Option A: GitHub Pages (Pinakamadali)
1. Gumawa ng **Public** repository sa [github.com/new](https://github.com/new) (hal. `digital-bouquet`).
2. I-push ang files mula sa folder na ito (PowerShell):
   ```powershell
   git add index.html app.css app.js
   git commit -m "Publish digital bouquet with online sync"
   git branch -M main
   git remote add origin https://github.com/USERNAME-MO/digital-bouquet.git
   git push -u origin main
   ```
3. Sa GitHub repo mo, pumunta sa **Settings** -> **Pages**.
4. Sa ilalim ng **Build and deployment** -> **Source**, piliin ang **Deploy from a branch**, piliin ang `main` / `/ (root)`, tapos i-click ang **Save**.
5. Pagkalipas ng 1–2 minutes, makukuha mo na ang public link mo:
   `https://USERNAME-MO.github.io/digital-bouquet/`

### Option B: Vercel / Netlify Drop
- Pwede mong i-connect ang GitHub repo mo sa [vercel.com](https://vercel.com) (libre, automatic re-deploy kapag nag-push ka), o i-drag-and-drop ang buong folder sa [app.netlify.com/drop](https://app.netlify.com/drop).

---

## Step 4: Paano Gamitin & I-check ang Sagot Niya

- **I-send sa kanya:** `https://YOUR-PUBLIC-LINK/`
- **Para makita mo ang sagot niya** (kahit nasa sarili mong phone/laptop ka):
  1. Buksan ang `https://YOUR-PUBLIC-LINK/#admin` (o i-click ang **Admin** lock button sa top-right).
  2. Mag-log in gamit ang username at password mo sa `ADMIN_CONFIG`.
  3. Makikita mo ang green badge na **`Online Sync Active`**. I-click ang **Refresh** anumang oras para makita ang mga bagong sagot.
  4. Kapag nag-edit ka ng **Questions** o **Dedication Message** sa Admin, automatic na rin itong magbabago sa phone niya!
