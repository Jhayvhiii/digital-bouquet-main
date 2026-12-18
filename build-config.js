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
const config = {
  SUPABASE_URL: (process.env.SUPABASE_URL || '').trim(),
  SUPABASE_PUBLISHABLE_KEY: (process.env.SUPABASE_PUBLISHABLE_KEY || '').trim(),
};

fs.writeFileSync(
  path.join(outDir, 'config.js'),
  `window.__ENV__ = ${JSON.stringify(config, null, 2)};\n`,
  'utf8'
);

const configured = Boolean(config.SUPABASE_URL && config.SUPABASE_PUBLISHABLE_KEY);
console.log(`Built dist/ (Supabase env configured: ${configured})`);
