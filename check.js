const fs = require('fs');
const XLSX = require('xlsx');

const API = 'https://remotive.com/api/remote-jobs';
const NTFY = 'https://ntfy.sh';

function loadCompaniesFromFile() {
  const files = ['companies.xlsx', 'companies.xls', 'companies.csv'];
  for (const file of files) {
    if (!fs.existsSync(file)) continue;

    const wb = XLSX.readFile(file);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    const terms = [];

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!Array.isArray(row)) continue;

      if (r === 0 && /^(company|company name|name|organization|org|employer)$/i.test(String(row[0] || '').trim())) {
        continue;
      }

      for (let c = 0; c < row.length; c++) {
        const cell = String(row[c] || '').trim();
        if (!cell) continue;

        if (/^(url|career|careers|link|website|homepage|site|terms|aliases)$/i.test(cell)) continue;
        if (/^https?:\/\//i.test(cell) || /^www\./i.test(cell)) continue;

        cell.split(/[,;]/).map(s => s.trim()).filter(Boolean)
          .forEach(t => terms.push(t.toLowerCase()));
      }
    }
    return [...new Set(terms)];
  }
  return [];
}

async function main() {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC secret');

  const companies = loadCompaniesFromFile();
  if (!companies.length) {
    console.log('No companies.xlsx / .csv file found or it is empty.');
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
    const name = (j.company_name || '').toLowerCase();
    return companies.some(c => name.includes(c));
  });

  if (!matched.length) {
    console.log('No new jobs from your companies.');
    return;
  }

  const title = matched.length === 1
    ? 'New job: ' + matched[0].title
    : matched.length + ' new jobs from your companies';

  const body = matched.slice(0, 5)
    .map(j => j.title + '\n@ ' + (j.company_name || 'Unknown') + ' — ' + (j.candidate_required_location || 'Remote'))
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
  console.log('Notified about ' + matched.length + ' job(s).');
}

main().catch(e => { console.error(e); process.exit(1); });
