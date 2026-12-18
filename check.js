const fs = require('fs');
const XLSX = require('xlsx');

const NTFY = 'https://ntfy.sh';

/* ---------- SMART LOADER: reads ALL Excel/CSV files automatically ---------- */
function loadCompanies() {
  const list = [];
  const seenUrls = new Set();

  function add(name, url) {
    name = String(name || '').trim();
    url = String(url || '').trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      if (/^www\./i.test(url) || /^[a-z0-9.-]+\.[a-z]{2,}/i.test(url)) {
        url = 'https://' + url;
      } else {
        return;
      }
    }
    if (!name) {
      try { name = new URL(url).hostname.replace(/^www\./, ''); } catch { name = 'Company'; }
    }
    const key = url.toLowerCase();
    if (seenUrls.has(key)) return;
    seenUrls.add(key);
    list.push({ name, url });
  }

  function extractFromRows(rows, fileName) {
    let companyCol = -1, careerCol = -1, websiteCol = -1;
    let count = 0;

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!Array.isArray(row)) continue;
      const cells = row.map(c => String(c || '').trim());

      // Detect header row
      if (r === 0) {
        cells.forEach((c, i) => {
          const h = c.toLowerCase();
          if (h.includes('company') || h === 'name') companyCol = i;
          if (h.includes('career') || h.includes('recruit')) careerCol = i;
          if (h.includes('website') || h.includes('site')) websiteCol = i;
        });
        if (companyCol !== -1 || careerCol !== -1) continue;
      }

      // Find all URLs in this row
      const urls = [];
      cells.forEach((c, i) => {
        if (/^https?:\/\//i.test(c) || /^www\./i.test(c)) {
          urls.push({ url: c, col: i });
        }
      });
      if (!urls.length) continue;

      // Pick career URL if possible, otherwise website URL
      let picked = urls.find(u => /(career|job|recruit|vacanc|stellen|karriere)/i.test(u.url))
                || (careerCol !== -1 && urls.find(u => u.col === careerCol))
                || urls[0];

      // Pick company name
      let name = '';
      if (companyCol !== -1 && cells[companyCol]) {
        name = cells[companyCol];
      } else if (picked.col > 0) {
        name = cells[picked.col - 1];
        // If cell before URL is a number ("1"), try the next one before it
        if (/^\d+\.?$/.test(name) && picked.col > 1) name = cells[picked.col - 2];
      }
      if (!name || /^\d+\.?$/.test(name)) {
        name = cells.find(c => c && !/^\d+\.?$/.test(c) && !/^https?:\/\//i.test(c) && !/(canada|france|germany|usa|japan|europe)/i.test(c)) || '';
      }

      add(name, picked.url);
      count++;
    }
    console.log('Loaded ' + count + ' from ' + fileName);
  }

  const files = fs.readdirSync('.').filter(f =>
    /\.(xlsx|xls|csv)$/i.test(f) && !f.startsWith('~$')
  );

  console.log('Data files found: ' + (files.join(', ') || 'none'));

  for (const file of files) {
    try {
      if (/\.csv$/i.test(file)) {
        const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
        const rows = text.split(/\r?\n/).filter(l => l.trim()).map(line => {
          // Simple CSV split (handles basic commas)
          const out = [];
          let cur = '', inQ = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') inQ = !inQ;
            else if (ch === ',' && !inQ) { out.push(cur); cur = ''; }
            else cur += ch;
          }
          out.push(cur);
          return out;
        });
        extractFromRows(rows, file);
      } else {
        const wb = XLSX.readFile(file);
        for (const sheetName of wb.SheetNames) {
          const sheet = wb.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
          extractFromRows(rows, file + ' [' + sheetName + ']');
        }
      }
    } catch (err) {
      console.log('Skipped ' + file + ': ' + err.message);
    }
  }

  return list;
}

/* ---------- Role filter: only your 5 target roles ---------- */
function normalize(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9äöüßéèêàçñ]+/gi, ' ').trim();
}

function matchesTargetRole(title, url) {
  const text = normalize(title + ' ' + url);

  const exclude = [
    'software', 'developer', 'programmer', 'data engineer', 'data scientist',
    'network', 'cloud', 'devops', 'cyber', 'security',
    'sales', 'marketing', 'finance', 'accounting', 'human resources', ' hr ',
    'legal', 'recruiter', 'talent', 'administrative', 'assistant',
    'customer service', 'supply chain', 'logistics', 'procurement', 'purchasing',
    'electrician', 'electrical engineer', 'civil engineer', 'chemical engineer'
  ];
  if (exclude.some(w => text.includes(w))) return false;

  // 1. Roll shop engineer
  if (/(roll shop|rollshop|roll grinding|roll grinder|roll maintenance|rolls maintenance|rolls shop)/.test(text)) {
    if (/\b(engineer|technician|technologist|supervisor|manager|operator|specialist|lead|planner|mechanic|grinder|cnc|machinist|incharge|in charge|head)\b/.test(text)) return true;
  }

  // 2. Rolling mill operations
  if (/\b(rolling mill|rolling mills|hot rolling|cold rolling|roll mill|strip mill|plate mill|rebar rolling|wire rod|section rolling|mill operator|mill operations?|mill engineer|mill supervisor|mill manager|rolling operator|rolling operations|rolling engineer|rolling process)\b/.test(text)) {
    if (/\b(operation|operations|operator|engineer|supervisor|manager|technician|lead|shift|process|production|quality|qc|qa|maintenance)\b/.test(text)) return true;
  }

  // 3. Process engineer
  if (/\b(process engineer|process engineering|prozessingenieur|ingénieur procédés?|ingenieur procede)\b/.test(text)) return true;

  // 4. Rolling mill QC engineer
  if (/\b(qc|quality control|quality assurance|qa engineer|quality engineer|inspector|metallurgist|metallurgy)\b/.test(text)) {
    if (/\b(rolling|rolled|roll|mill|strip|coil|alumin|steel|metal|process|plant|production|hot|cold)\b/.test(text)) return true;
  }

  // 5. Production engineer
  if (/\b(production engineer|production engineering|manufacturing engineer|plant engineer|produktionsingenieur|ingénieur production|ingenieur production)\b/.test(text)) return true;
  if (/\bproduction\b/.test(text) && /\bengineer(ing)?\b/.test(text)) return true;

  // German/French equivalents
  if (/\b(walzwerk|walzstrasse|walzstraße|walzen|prozessingenieur|qualitätsingenieur|qualitatsingenieur|walzwerktechnik)\b/.test(text)) return true;
  if (/\b(laminoir|laminage|ingenieur procede|ingenieur procedes|qualite|controle qualite)\b/.test(text)) return true;

  return false;
}

/* ---------- Fetch page ---------- */
async function fetchPage(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/122.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) {
      console.log('  HTTP ' + res.status + ' -> ' + url);
      return '';
    }
    return await res.text();
  } catch (err) {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- Extract matching job links ---------- */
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
    try { fullUrl = new URL(href, baseUrl).href; } catch { continue; }
    if (!/^https?:\/\//i.test(fullUrl)) continue;

    links.push({ title: text, url: fullUrl });
  }
  return links;
}

function findDeeperCareerLinks(html, baseUrl) {
  const links = [];
  const regex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  const careerWords = /(career|jobs?|vacanc|openings?|opportunit|search.?jobs?|stellen|karriere|emploi|recrutement)/i;

  while ((m = regex.exec(html)) !== null) {
    const href = m[1].trim();
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!careerWords.test(text + ' ' + href)) continue;
    if (text.length > 100) continue;

    let fullUrl;
    try { fullUrl = new URL(href, baseUrl).href; } catch { continue; }
    if (!/^https?:\/\//i.test(fullUrl)) continue;
    if (fullUrl.toLowerCase() === baseUrl.toLowerCase()) continue;
    links.push({ title: text || 'Careers', url: fullUrl });
  }
  const seen = new Set();
  return links.filter(l => !seen.has(l.url) && seen.add(l.url)).slice(0, 3);
}

/* ---------- Main ---------- */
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
  const CONCURRENCY = 8;

  for (let i = 0; i < companies.length; i += CONCURRENCY) {
    const batch = companies.slice(i, i + CONCURRENCY);
    await Promise.all(batch.map(async (company) => {
      console.log('Checking ' + company.name + ' ...');
      const html = await fetchPage(company.url);
      if (!html) return;

      let found = extractJobLinks(html, company.url);

      if (!found.length) {
        const deeper = findDeeperCareerLinks(html, company.url);
        for (const sub of deeper) {
          const subHtml = await fetchPage(sub.url);
          if (!subHtml) continue;
          found = found.concat(extractJobLinks(subHtml, sub.url));
          if (found.length) break;
        }
      }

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
