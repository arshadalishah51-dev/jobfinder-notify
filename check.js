const fs = require('fs');
const NTFY = 'https://ntfy.sh';

// 163 Companies built-in (no Excel needed)
const COMPANIES = [
  ["Novelis","https://novelis.com/careers/"],
  ["Constellium","https://www.constellium.com/careers"],
  ["UACJ","https://www.uacj.co.jp/english/recruit/"],
  ["AMAG Austria Metall","https://www.amag.at/karriere/"],
  ["Hydro Aluminium","https://www.hydro.com/en/careers/"],
  ["Gränges","https://www.granges.com/career/"],
  ["ElvalHalcor","https://www.elval.com/"],
  ["GARMCO","https://www.garmco.com/"],
  ["Oman Aluminium Rolling (OARC)","https://www.oarc.om/"],
  ["Hulamin","https://www.hulamin.com/"],
  ["Ma'aden Aluminium","https://www.maaden.com.sa/"],
  ["Emirates Global Aluminium","https://www.ega.ae/en/careers"],
  ["Aludium","https://www.aludium.com/"],
  ["RUSAL","https://rusal.ru/en/career/"],
  ["Kobe Steel","https://www.kobelco.co.jp/english/careers/"],
  ["Aluminium Duffel","https://www.aluminiumduffel.com/"],
  ["ArcelorMittal","https://corporate.arcelormittal.com/careers"],
  ["Tata Steel","https://www.tatasteel.com/careers/"],
  ["POSCO","https://recruit.posco.com/"],
  ["Nippon Steel","https://www.nipponsteel.com/en/recruit/"],
  ["JFE Steel","https://www.jfe-steel.co.jp/en/recruit/"],
  ["SSAB","https://www.ssab.com/en/careers"],
  ["thyssenkrupp Steel","https://www.thyssenkrupp.com/en/career"],
  ["voestalpine","https://www.voestalpine.com/group/en/jobs/"],
  ["Ternium","https://www.ternium.com/en/careers"],
  ["BlueScope Steel","https://www.bluescope.com/careers/"],
  ["Usiminas","https://www.usiminas.com/"],
  ["Sahaviriya Steel (SSI)","https://www.ssi-steel.com/"],
  ["Aperam","https://www.aperam.com/careers/"],
  ["Emirates Steel Arkan","https://www.emsteel.com/careers/"],
  ["Qatar Steel","https://www.qatarsteel.com.qa/"],
  ["Hadeed","https://www.hadeed.com.sa/"],
  ["Rajhi Steel","https://www.rajhisteel.com/"],
  ["Al Yamamah Steel","https://www.alyamamahsteel.com/"],
  ["Jindal Shadeed","https://www.jindalshadeed.com/"],
  ["SULB","https://www.sulb.com/"],
  ["Gerdau","https://careers.gerdau.com/"],
  ["CMC","https://www.cmc.com/en/careers"],
  ["CELSA Group","https://www.celsagroup.com/"],
  ["Riva Group","https://www.rivagroup.com/"],
  ["Feralpi Group","https://www.feralpigroup.com/"],
  ["Sidenor","https://www.sidenor.com/"],
  ["Kardemir","https://www.kardemir.com/"],
  ["Erdemir","https://www.erdemir.com.tr/"],
  ["Tosyali Holding","https://www.tosyaliholding.com.tr/"],
  ["Kaptan Demir Çelik","https://www.kaptandc.com.tr/"],
  ["Saarstahl","https://www.saarstahl.com/"],
  ["Siam Yamato Steel","https://www.siamsyamato.com/"],
  ["SMS group","https://www.sms-group.com/careers"],
  ["Primetals Technologies","https://www.primetals.com/careers/"],
  ["Danieli","https://www.danieli.com/en/careers_14.htm"],
  ["Fives Group","https://www.fivesgroup.com/careers"],
  ["ANDRITZ","https://www.andritz.com/careers-en"],
  ["Tenova","https://tenova.com/careers"],
  ["Herkules","https://www.herkules-machinetools.com/"],
  ["Achenbach","https://www.achenbach.de/"],
  ["Speira GmbH","https://www.speira.com/careers/"],
  ["Alro","https://www.alro.ro/en/careers"],
  ["Assan Alüminyum","https://www.assanaluminyum.com/en/careers"],
  ["Alcoa Europe","https://www.alcoa.com/global/en/careers"],
  ["Rio Tinto Aluminium","https://www.riotinto.com/en/careers"],
  ["Aluar","https://www.aluar.com.ar/trabaja-con-nosotros"],
  ["Nippon Light Metal","https://www.nikkel.co.jp/english/recruit/"],
  ["Arconic Howmet","https://www.arconic.com/careers"],
  ["Commonwealth Rolled Products","https://www.crp.com.au/careers"],
  ["Aluminium Bahrain","https://www.albasmelter.com/careers"],
  ["Sohar Aluminium","https://www.sohar-aluminium.com/careers"],
  ["Qatalum","https://www.qatalum.qa/careers"],
  ["Century Aluminum","https://www.centuryaluminum.com/careers"],
  ["Aluminerie Alouette","https://www.alouette.com/en/careers"],
  ["Egyptalum","https://www.egyptalum.com.eg/"],
  ["Metlen Aluminium Greece","https://www.metlen.com/en/careers"],
  ["Hyundai Steel","https://www.hyundai-steel.com/en/careers"],
  ["Dongkuk Steel","https://www.dongkuk.com/eng/careers"],
  ["Tokyo Steel","https://www.tokyosteel.co.jp/english/careers/"],
  ["Nakayama Steel","https://www.nakayama-steel.co.jp/english/"],
  ["China Steel (CSC)","https://www.csc.com.tw/careers"],
  ["Dragon Steel","https://www.dragonsteel.com.tw/eng/careers"],
  ["Formosa Ha Tinh","https://www.fhs.com.vn/en/careers"],
  ["Hoa Phat Group","https://www.hoaphat.com.vn/en/careers"],
  ["Krakatau Steel","https://www.krakatausteel.com/en/careers"],
  ["Krakatau Posco","https://www.krakatauposco.co.id/careers"],
  ["Gunung Raja Paksi","https://www.gunungrajapaksi.com/careers"],
  ["G J Steel","https://www.gjsteel.com/careers"],
  ["NLMK Group","https://www.nlmk.com/en/careers/"],
  ["MMK","https://www.mmk.ru/eng/careers/"],
  ["Severstal","https://www.severstal.com/eng/careers/"],
  ["Qarmet","https://www.qarmet.kz/en/careers"],
  ["Metinvest","https://www.metinvestholding.com/en/careers"],
  ["Salzgitter Flachstahl","https://www.salzgitter-ag.com/en/careers"],
  ["HKM","https://www.hkm.de/en/careers"],
  ["Dillinger Hüttenwerke","https://www.dillinger.de/careers"],
  ["Acciaierie d'Italia","https://www.acciaierieditalia.com/careers"],
  ["Liberty Steel","https://www.libertysteelgroup.com/careers"],
  ["British Steel","https://www.britishsteel.co.uk/careers"],
  ["U.S. Steel Košice","https://www.ussteelkosice.sk/en/careers"],
  ["Třinecké železárny","https://www.trz.cz/en/careers"],
  ["Vítkovice Steel","https://www.vitkovicesteel.com/careers"],
  ["Acerinox Europa","https://www.acerinox.com/en/careers"],
  ["Outokumpu","https://www.outokumpu.com/careers"],
  ["Columbus Stainless","https://www.columbusstainless.co.za/careers"],
  ["CSN Brazil","https://www.csn.com.br/careers"],
  ["CSP Brazil","https://www.csp.com.br/careers"],
  ["AHMSA","https://www.ahmsa.com/careers"],
  ["CAP Acero","https://www.cap.cl/careers"],
  ["Sidor","https://www.sidor.com.ve/"],
  ["Stelco","https://www.stelco.com/careers"],
  ["Algoma Steel","https://www.algoma.com/careers"],
  ["Kyoei Steel","https://www.kyoeisteel.co.jp/english/"],
  ["Tung Ho Steel","https://www.tunghosteel.com/en/careers"],
  ["Feng Hsin Steel","https://www.fenghsin.com.tw/en/careers"],
  ["Pomina Steel","https://www.pominasteel.com.vn/careers"],
  ["VNSteel","https://www.vnsteel.com.vn/careers"],
  ["SteelAsia","https://steelasia.com/careers"],
  ["InfraBuild","https://www.infrabuild.com/careers"],
  ["Pacific Steel","https://www.pacificsteel.co.nz/careers"],
  ["ArcelorMittal South Africa","https://www.arcelormittalsa.com/careers"],
  ["Scaw Metals","https://www.scaw.co.za/careers"],
  ["EZZ Steel","https://www.ezzsteel.com/careers"],
  ["Beshay Steel","https://www.beshaysteel.com/careers"],
  ["Suez Steel","https://www.suezsteel.com/careers"],
  ["Egyptian Steel","https://www.egyptiansteel.com/careers"],
  ["El Marakby Steel","https://elmarakbysteel.com/careers"],
  ["Al Ittefaq Steel","https://www.alittefaqsteel.com/careers"],
  ["Hamriyah Steel","https://www.hamriyahsteel.com/careers"],
  ["Conares Steel","https://www.conares.ae/careers"],
  ["Kuwait Steel","https://www.kuwaitsteel.com.kw/careers"],
  ["Mobarakeh Steel","https://www.msc.ir/en/careers"],
  ["Khouzestan Steel","https://www.ksc.ir/en/careers"],
  ["Isfahan Steel","https://www.esco.ir/en/careers"],
  ["Golgohar","https://www.golgohar.com/en/careers"],
  ["Çolakoğlu","https://www.colakoglu.com.tr/en/careers"],
  ["İsdemir","https://www.isdemir.com.tr/en/careers"],
  ["Habaş","https://www.habas.com.tr/en/careers"],
  ["MMK Metalurji","https://www.mmk-metalurji.com.tr/careers"],
  ["Diler Holding","https://www.diler.com.tr/en/careers"],
  ["Kocaer Çelik","https://www.kocaer.com.tr/en/careers"],
  ["İDÇ","https://www.idc.com.tr/en/careers"],
  ["Ekinciler","https://www.ekinciler.com.tr/en/careers"],
  ["Somasteel","https://www.somasteel.ma/careers"],
  ["Sonasid","https://www.sonasid.ma/careers"],
  ["Maghreb Steel","https://www.maghrebsteel.ma/careers"],
  ["Univers Acier","https://www.universacier.ma/"],
  ["Sider El Hadjar","https://www.sider.dz/careers"],
  ["Uzmetkombinat","https://www.uzmetkombinat.uz/careers"],
  ["Baku Steel","https://www.bakusteel.com/careers"],
  ["Mechel","https://www.mechel.com/careers"],
  ["Badische Stahlwerke","https://www.bsw-badische-stahlwerke.de/careers"],
  ["Lech-Stahlwerke","https://www.lech-stahlwerke.de/careers"],
  ["Peiner Träger","https://www.peinertraeger.de/careers"],
  ["Swiss Steel","https://www.swisssteel-group.com/careers"],
  ["Ovako","https://www.ovako.com/careers"],
  ["Deacero","https://www.deacero.com/careers"],
  ["Grupo Simec","https://www.gsimec.com.mx/careers"],
  ["Aceros Arequipa","https://www.acerosarequipa.com/careers"],
  ["Siderperú","https://www.siderperu.com.pe/careers"],
  ["Paz del Río","https://www.pazdelrio.com.co/careers"],
  ["Adelca","https://www.adelca.com/careers"],
  ["Beltrame","https://www.beltrame.it/careers"],
  ["Alfa Acciai","https://www.alfaacciai.it/careers"],
  ["Pittini","https://www.pittini.it/careers"],
  ["Acciaierie Venete","https://www.acciaierievenete.it/careers"],
  ["Ferriera Valsabbia","https://www.valsabbia.it/careers"],
  ["Lucchini RS","https://www.lucchinirs.com/careers"],
  ["KOCKS","https://www.kocks.de/careers"],
  ["Pomini Long Rolling","https://www.pominilrm.com/careers"],
  ["Glama","https://www.glama.de/careers"],
  ["WaldrichSiegen","https://www.waldrichsiegen.com/careers"],
  ["Georg","https://www.georg.com/careers"],
  ["EJP Maschinen","https://www.ejp-maschinen.de/careers"]
];

function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(); }

function isTargetRole(title, url) {
  const t = norm(title + ' ' + url);
  const bad = ['software','developer','sales','marketing','finance','hr ','legal','recruiter','electrician','civil engineer','chemical engineer'];
  if (bad.some(w => t.includes(w))) return false;

  if (/(roll shop|rollshop|roll grinding|roll grinder|roll maintenance)/.test(t)) return true;
  if (/(rolling mill|hot rolling|cold rolling|strip mill|plate mill|rebar rolling|wire rod|rolling operator|rolling engineer|mill operator|mill engineer|mill supervisor|mill manager)/.test(t)) return true;
  if (/(process engineer|process engineering|prozessingenieur|ingenieur procede)/.test(t)) return true;
  if (/(qc|quality control|quality assurance|quality engineer|inspector|metallurgist)/.test(t) && /(rolling|mill|steel|alumin|metal|strip|coil)/.test(t)) return true;
  if (/(production engineer|production engineering|manufacturing engineer|plant engineer|produktionsingenieur|ingenieur production)/.test(t)) return true;
  if (/production/.test(t) && /engineer/.test(t)) return true;
  return false;
}

async function fetchPage(url){
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 Chrome/122.0' } });
    if (!res.ok) return '';
    return await res.text();
  } catch { return ''; } finally { clearTimeout(timer); }
}

function extract(html, base){
  const out = [];
  const re = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    const href = m[1].trim();
    const text = m[2].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if (text.length < 4 || text.length > 140) continue;
    if (!isTargetRole(text, href)) continue;
    try {
      const full = new URL(href, base).href;
      out.push({ title: text, url: full });
    } catch {}
  }
  return out;
}

async function main(){
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC secret');

  console.log('Checking companies: ' + COMPANIES.length);
  let seen = new Set();
  try {
    const raw = JSON.parse(fs.readFileSync('notified.json','utf8'));
    if (Array.isArray(raw)) raw.forEach(u=>seen.add(String(u)));
  } catch {}

  const foundJobs = [];
  const BATCH = 8;

  for (let i = 0; i < COMPANIES.length; i += BATCH) {
    const batch = COMPANIES.slice(i, i + BATCH);
    await Promise.all(batch.map(async ([name, url]) => {
      const html = await fetchPage(url);
      if (!html) return;
      const jobs = extract(html, url);
      for (const j of jobs) {
        if (!seen.has(j.url)) {
          seen.add(j.url);
          foundJobs.push({ company: name, ...j });
        }
      }
    }));
  }

  console.log('New matching jobs: ' + foundJobs.length);
  if (!foundJobs.length) {
    fs.writeFileSync('notified.json', JSON.stringify([...seen], null, 2));
    return;
  }

  const title = foundJobs.length === 1
    ? `New job: ${foundJobs[0].title} (${foundJobs[0].company})`
    : `${foundJobs.length} new target jobs found`;

  const body = foundJobs.slice(0,5).map(j => `${j.company}\n${j.title}\n${j.url}`).join('\n\n');

  await fetch(`${NTFY}/${encodeURIComponent(topic)}`, {
    method: 'POST',
    headers: { 'Title': title, 'Tags': 'briefcase', 'Click': foundJobs[0].url },
    body
  });

  fs.writeFileSync('notified.json', JSON.stringify([...seen], null, 2));
  console.log('Notification sent!');
}


main().catch(e => { console.error(e); process.exit(1); });
