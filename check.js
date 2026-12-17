const API = 'https://remotive.com/api/remote-jobs';
const NTFY = 'https://ntfy.sh';
const fs = require('fs');

async function main() {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC');

  const all = (process.env.INCLUDE_ALL || '').toLowerCase() === 'true';
  const companies = (process.env.COMPANIES || '')
    .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

  let seen = [];
  try { seen = JSON.parse(fs.readFileSync('notified.json', 'utf8')); } catch {}
  const seenSet = new Set(seen);

  const res = await fetch(API, { headers: { Accept: 'application/json' } });
  const data = await res.json();
  const jobs = data.jobs || [];

  const matched = jobs.filter(j => {
    if (seenSet.has(j.id)) return false;
    if (all) return true;
    const name = (j.company_name || '').toLowerCase();
    return companies.some(c => name.includes(c));
  });

  if (!matched.length) {
    console.log('No new jobs');
    return;
  }

  const title = matched.length === 1
    ? 'New job: ' + matched[0].title
    : matched.length + ' new jobs found';

  const body = matched.slice(0, 5)
    .map(j => j.title + '\n@ ' + (j.company_name || 'Unknown'))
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
}

main().catch(e => { console.error(e); process.exit(1); });
