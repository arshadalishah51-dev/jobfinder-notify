const fs = require('fs');
const XLSX = require('xlsx');

const API = 'https://remotive.com/api/remote-jobs';
const NTFY = 'https://ntfy.sh';

function loadCompanies() {
  // 1. Try Excel file
  for (const file of ['companies.xlsx', 'companies.xls']) {
    if (!fs.existsSync(file)) continue;

    const wb = XLSX.readFile(file);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

    let nameCol = 1; // Column B = Company
    let urlCol = 5;  // Column F = Careers link

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!Array.isArray(row)) continue;

      // Detect header row
      if (r === 0) {
        row.forEach((cell, i) => {
          const h = String(cell || '').toLowerCase();
          if (h.includes('company')) nameCol = i;
          if (h.includes('career')) urlCol = i;
        });
        continue;
      }

      const name = String(row[nameCol] || '').trim();
      const url = String(row[urlCol] || '').trim();
      if (!name || /^no\.?$/i.test(name)) continue;

      companies.push({ name: name.toLowerCase(), url });
    }
    return companies;
  }

  // 2. Fallback to CSV
  if (fs.existsSync('companies.csv')) {
    const lines = fs.readFileSync('companies.csv', 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      if (i === 0 && /^company/i.test(line)) continue;

      const parts = line.split(',');
      const name = (parts[0] || '').trim().toLowerCase();
      const url = (parts[1] || '').trim();
      if (name) companies.push({ name, url });
    }
  }

  return companies;
}

let companies = [];

async function main() {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC secret');

  companies = loadCompanies();
  console.log('Loaded companies: ' + companies.length);

  if (!companies.length) {
    console.log('No companies found. Upload companies.xlsx or companies.csv');
    return;
  }

  let seen = [];
  try { seen = JSON.parse(fs.readFileSync('notified.json', 'utf8')); } catch {}
  const seenSet = new Set(seen);

  const res = await fetch(API, { headers: { Accept: 'application/json' } });
  const data = await res.json();
  const jobs = data.jobs || [];

  const matched = jobs.filter(j => {
    if (seenSet.has(j.id)) return false;
    const jobCompany = (j.company_name || '').toLowerCase();
    return companies.some(c => jobCompany.includes(c.name) || c.name.includes(jobCompany));
  });

  console.log('Matched jobs: ' + matched.length);

  if (!matched.length) {
    console.log('No new jobs from these companies in Remotive feed.');
    return;
  }

  const title = matched.length === 1
    ? 'New job: ' + matched[0].title
    : matched.length + ' new jobs from your companies';

  const body = matched.slice(0, 5)
    .map(j => j.title + '\n@ ' + (j.company_name || 'Unknown') + '\n' + (j.url || ''))
    .join('\n\n');

  await fetch(NTFY + '/' + encodeURIComponent(topic), {
    method: 'POST',
    headers: {
      'Title': title,
      'Tags': 'briefcase',
      'Click': matched[0].url || ''
    },
    body: body
  });

  matched.forEach(j => seenSet.add(j.id));
  fs.writeFileSync('notified.json', JSON.stringify([...seenSet], null, 2));
  console.log('Sent notification for ' + matched.length + ' job(s).');
}

main().catch(e => { console.error(e); process.exit(1); });
