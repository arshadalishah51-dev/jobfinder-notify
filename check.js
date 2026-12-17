const fs = require('fs');
const XLSX = require('xlsx');

const NTFY = 'https://ntfy.sh';

function loadCompanies() {
  const file = ['companies.xlsx', 'companies.xls'].find(f => fs.existsSync(f));
  if (!file) return [];

  const wb = XLSX.readFile(file);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  let nameCol = 1; // Column B: Company
  let urlCol = 5;  // Column F: Careers link
  let kwCol = 6;   // Column G: Relevant job keywords

  const list = [];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;

    if (r === 0) {
      row.forEach((cell, i) => {
        const h = String(cell || '').toLowerCase();
        if (h.includes('company')) nameCol = i;
        if (h.includes('career')) urlCol = i;
        if (h.includes('keyword')) kwCol = i;
      });
      continue;
    }

    const name = String(row[nameCol] || '').trim();
    const url = String(row[urlCol] || '').trim();
    const kwRaw = String(row[kwCol] || '').trim();
    if (!name || !url || !/^https?:\/\//i.test(url)) continue;

    const keywords = kwRaw
      .split(/[;,]/)
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    list.push({ name, url, keywords });
  }
  return list;
}

async function fetchPage(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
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

function extractJobLinks(html, baseUrl, keywords) {
  const links = [];
  const regex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;

  const jobWords = ['job', 'career', 'vacanc', 'position', 'opening', 'requisition', 'apply', 'stellen', 'karriere', 'emploi'];

  while ((m = regex.exec(html)) !== null) {
    const href = m[1].trim();
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const combined = (href + ' ' + text).toLowerCase();

    const isJobLink = jobWords.some(w => combined.includes(w)) &&
                      keywords.some(k => combined.includes(k));

    if (isJobLink && text.length > 3 && text.length < 160) {
      let fullUrl;
      try { fullUrl = new URL(href, baseUrl).href; } catch { continue; }
      if (!/^https?:\/\//i.test(fullUrl)) continue;
      links.push({ title: text, url: fullUrl });
    }
  }
  return links;
}

async function main() {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC secret');

  const companies = loadCompanies();
  console.log('Loaded companies: ' + companies.length);

  let state = { seenUrls: [] };
  try { state = JSON.parse(fs.readFileSync('notified.json', 'utf8')); } catch {}
  const seen = new Set(state.seenUrls || []);

  const newJobs = [];

  for (const company of companies) {
    console.log('Checking ' + company.name + ' ...');
    const html = await fetchPage(company.url);
    if (!html) continue;

    const found = extractJobLinks(html, company.url, company.keywords.length ? company.keywords : ['engineer', 'rolling', 'process', 'production']);
    for (const job of found) {
      if (!seen.has(job.url)) {
        seen.add(job.url);
        newJobs.push({ company: company.name, ...job });
      }
    }
  }

  console.log('New matching job links: ' + newJobs.length);

  if (!newJobs.length) {
    console.log('No new jobs found on careers pages.');
    fs.writeFileSync('notified.json', JSON.stringify({ seenUrls: [...seen] }, null, 2));
    return;
  }

  const title = newJobs.length === 1
    ? 'New job: ' + newJobs[0].title + ' (' + newJobs[0].company + ')'
    : newJobs.length + ' new jobs from your companies';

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

main().catch(e => { console.error(e); process.exit(1); });
