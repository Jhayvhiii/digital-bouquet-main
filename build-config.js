const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'dist');
fs.mkdirSync(outDir, { recursive: true });

// Copy only the public frontend files into dist/
for (const file of ['index.html', 'app.css', 'app.js']) {
  const src = path.join(__dirname, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(outDir, file));
  }
}

// Inject Vercel environment variables into dist/config.js
// Accepts standard public Supabase env var names (NEVER reads service_role/secret keys)
const url = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  ''
).trim();

const publishableKey = (
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

const config = {
  SUPABASE_URL: url,
  SUPABASE_PUBLISHABLE_KEY: publishableKey,
};

fs.writeFileSync(
  path.join(outDir, 'config.js'),
  `window.__ENV__ = ${JSON.stringify(config, null, 2)};\n`,
  'utf8'
);

console.log(
  `Built dist/ | SUPABASE_URL: ${url ? 'OK' : 'MISSING'} | SUPABASE_PUBLISHABLE_KEY: ${publishableKey ? 'OK' : 'MISSING'}`
);
