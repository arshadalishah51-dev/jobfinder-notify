const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const NTFY = 'https://ntfy.sh';

/* ============================================================
   AUTO-LOAD ALL .xlsx / .xls / .csv FILES IN THE REPO
   ============================================================ */
function loadCompanies() {
  const list = [];
  const seenUrls = new Set();

  function add(name, url) {
    name = String(name || '').trim();
    url = String(url || '').trim();
    if (!name || !url || !/^https?:\/\//i.test(url)) return;
    const key = url.toLowerCase();
    if (seenUrls.has(key)) return;
    seenUrls.add(key);
    list.push({ name, url });
  }

  const files = fs.readdirSync('.').filter(f =>
    /\.(xlsx|xls|csv)$/i.test(f)
  );

  console.log('Data files found: ' + files.join(', '));

  for (const file of files) {
    try {
      if (/\.csv$/i.test(file)) {
        const lines = fs.readFileSync(file, 'utf8')
          .replace(/^\uFEFF/, '')
          .split(/\r?\n/);

        let nameCol = 1;
        let urlCol = 5;

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const parts = line.split(',');

          if (i === 0) {
            parts.forEach((c, idx) => {
              const h = String(c || '').toLowerCase();
              if (h.includes('company')) nameCol = idx;
              if (h.includes('career')) urlCol = idx;
            });
            continue;
          }

          add(parts[nameCol], parts[urlCol]);
        }
      } else {
        const wb = XLSX.readFile(file);
        for (const sheetName of wb.SheetNames) {
          const sheet = wb.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

          let nameCol = 1;
          let urlCol = 5;

          for (let r = 0; r < rows.length; r++) {
            const row = rows[r];
            if (!Array.isArray(row)) continue;

            if (r === 0) {
              row.forEach((cell, idx) => {
                const h = String(cell || '').toLowerCase();
                if (h.includes('company')) nameCol = idx;
                if (h.includes('career')) urlCol = idx;
              });
              continue;
            }

            add(row[nameCol], row[urlCol]);
          }
        }
      }
    } catch (err) {
      console.log('Skipped ' + file + ': ' + err.message);
    }
  }

  return list;
}

/* ============================================================
   FILTER — ONLY THE 5 TARGET ROLES
   ============================================================ */
function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüßéèêàçñ]+/gi, ' ')
    .trim();
}

function matchesTargetRole(title, url) {
  const text = normalize(title + ' ' + url);

  const exclude = [
    'software', 'developer', 'programmer', 'data engineer', 'data scientist',
    'network', 'cloud', 'devops', 'cyber', 'security', 'web ', 'app ',
    'sales', 'marketing', 'finance', 'accounting', 'human resources', ' hr ',
    'legal', 'recruiter', 'talent', 'administrative', 'assistant',
    'customer service', 'supply chain', 'logistics', 'procurement', 'purchasing',
    'electrician', 'electrical engineer', 'civil engineer', 'chemical engineer'
  ];
  if (exclude.some(w => text.includes(w))) return false;

  if (/(roll shop|rollshop|roll grinding|roll grinder|roll maintenance|rolls maintenance|rolls shop)/.test(text)) {
    if (/\b(engineer|technician|technologist|supervisor|manager|operator|specialist|lead|planner|mechanic|grinder|cnc|machinist|incharge|in charge|head)\b/.test(text)) {
      return true;
    }
  }

  if (/\b(rolling mill|rolling mills|hot rolling|cold rolling|roll mill|strip mill|plate mill|rebar rolling|wire rod|section rolling|mill operator|mill operations?|mill engineer|mill supervisor|mill manager|rolling operator|rolling operations|rolling engineer|rolling process)\b/.test(text)) {
    if (/\b(operation|operations|operator|engineer|supervisor|manager|technician|lead|shift|process|production|quality|qc|qa|maintenance)\b/.test(text)) {
      return true;
    }
  }

  if (/\b(process engineer|process engineering|prozessingenieur|ingénieur procédés?|ingenieur procede)\b/.test(text)) {
    return true;
  }

  if (/\b(qc|quality control|quality assurance|qa engineer|quality engineer|inspector|metallurgist|metallurgy)\b/.test(text)) {
    if (/\b(rolling|rolled|roll|mill|strip|coil|alumin|steel|metal|process|plant|production|hot|cold)\b/.test(text)) {
      return true;
    }
  }

  if (/\b(production engineer|production engineering|manufacturing engineer|plant engineer|produktionsingenieur|ingénieur production|ingenieur production)\b/.test(text)) {
    return true;
  }
  if (/\bproduction\b/.test(text) && /\bengineer(ing)?\b/.test(text)) {
    return true;
  }

  if (/\b(walzwerk|walzstrasse|walzstraße|walzen|prozessingenieur|qualitätsingenieur|qualitatsingenieur|walzwerkstechnik)\b/.test(text)) return true;
  if (/\b(laminoir|laminage|ingenieur procede|ingenieur procedes|qualite|controle qualite)\b/.test(text)) return true;

  return false;
}

/* ============================================================
   FETCH + EXTRACT
   ============================================================ */
async function fetchPage(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) return '';
    return await res.text();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function extractJobLinks(html, baseUrl) {
  const links = [];
  const regex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;

  while ((m = regex.exec(html)) !== null) {
    const href = m[1].trim();
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    if (text.length < 4 || text.length > 160) continue;
    if (!matchesTargetRole(text, href)) continue;

    let fullUrl;
    try {
      fullUrl = new URL(href, baseUrl).href;
    } catch {
      continue;
    }
    if (!/^https?:\/\//i.test(fullUrl)) continue;

    links.push({ title: text, url: fullUrl });
  }

  return links;
}

/* ============================================================
   MAIN
   ============================================================ */
async function main() {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC secret');

  const companies = loadCompanies();
  console.log('Total companies loaded: ' + companies.length);
  if (!companies.length) return;

  let seen = new Set();
  try {
    const raw = JSON.parse(fs.readFileSync('notified.json', 'utf8'));
    if (Array.isArray(raw)) raw.forEach(u => seen.add(String(u)));
    else if (raw && Array.isArray(raw.seenUrls)) raw.seenUrls.forEach(u => seen.add(String(u)));
  } catch {}

  const newJobs = [];
  const CONCURRENCY = 10;

  for (let i = 0; i < companies.length; i += CONCURRENCY) {
    const batch = companies.slice(i, i + CONCURRENCY);

    await Promise.all(batch.map(async (company) => {
      console.log('Checking ' + company.name + ' ...');
      const html = await fetchPage(company.url);
      if (!html) return;

      const found = extractJobLinks(html, company.url);
      for (const job of found) {
        if (!seen.has(job.url)) {
          seen.add(job.url);
          newJobs.push({ company: company.name, ...job });
        }
      }
    }));
  }

  console.log('New matching jobs found: ' + newJobs.length);

  if (!newJobs.length) {
    console.log('No new matching jobs found right now.');
    fs.writeFileSync('notified.json', JSON.stringify({ seenUrls: [...seen] }, null, 2));
    return;
  }

  const title = newJobs.length === 1
    ? 'New job: ' + newJobs[0].title + ' (' + newJobs[0].company + ')'
    : newJobs.length + ' new target jobs found';

  const body = newJobs.slice(0, 5)
    .map(j => j.company + '\n' + j.title + '\n' + j.url)
    .join('\n\n');

  await fetch(NTFY + '/' + encodeURIComponent(topic), {
    method: 'POST',
    headers: {
      'Title': title,
      'Tags': 'briefcase',
      'Click': newJobs[0].url,
    },
    body,
  });

  fs.writeFileSync('notified.json', JSON.stringify({ seenUrls: [...seen] }, null, 2));
  console.log('Sent notification for ' + newJobs.length + ' job(s).');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
