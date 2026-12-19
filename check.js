const fs = require('fs');
const NTFY = 'https://ntfy.sh';

// Master list: Previous 191 + Germany / Austria / Netherlands plants
const COMPANIES = [
  // --- Germany (New from file) ---
  ["thyssenkrupp Steel Europe","https://www.thyssenkrupp-steel.com/en/company/locations/location-overview.html"],
  ["thyssenkrupp Hohenlimburg","https://www.thyssenkrupp-steel.com/en/company/locations/location-overview.html"],
  ["thyssenkrupp Rasselstein","https://www.thyssenkrupp-steel.com/en/company/locations/location-overview.html"],
  ["ArcelorMittal Germany","https://germany.arcelormittal.com/"],
  ["Salzgitter AG","https://www.salzgitter-ag.com/"],
  ["HKM Hüttenwerke Krupp Mannesmann","https://www.hkm.de/"],
  ["Georgsmarienhütte","https://www.gmh-gruppe.de/"],
  ["Stahlwerk Thüringen","https://www.stahlwerk-thueringen.de/"],
  ["Lech-Stahlwerke","https://www.lech-stahlwerke.de/"],
  ["Badische Stahlwerke","https://www.bs-kehl.de/"],
  ["ESF Elbe-Stahlwerke Feralpi","https://www.feralpi.de/"],
  ["Brandenburger Elektrostahlwerk","https://www.b-e-stahl.de/"],
  ["Dillinger Hüttenwerke","https://www.dillinger.de/"],
  ["Saarstahl","https://www.saarstahl.com/"],
  ["Buderus Edelstahl","https://www.buderus-steel.com/"],
  ["Deutsche Edelstahlwerke (DEW)","https://www.dew-stahl.com/"],
  ["VDM Metals","https://www.vdm-metals.com/"],
  ["Benteler Steel","https://www.benteler.com/"],
  ["Aluminium Norf (Alunorf)","https://www.alunorf.de/"],
  ["Speira","https://www.speira.com/"],
  ["TRIMET Aluminium","https://www.trimet.eu/en/trimet/locations"],
  ["OETINGER Aluminium","https://www.oetinger.com/"],
  ["Hydro Aluminium Recycling","https://www.hydro.com/"],
  ["Knauf Interfer Aluminium","https://www.knauf-interfer.com/"],

  // --- Austria (New from file) ---
  ["voestalpine Stahl","https://www.voestalpine.com/"],
  ["voestalpine Stahl Donawitz","https://www.voestalpine.com/"],
  ["voestalpine BÖHLER Edelstahl","https://www.voestalpine.com/bohler-edelstahl/"],
  ["Breitenfeld Edelstahl","https://www.breitenfeld.at/"],
  ["AMAG Austria Metall","https://www.amag-al4u.com/"],
  ["Hammerer Aluminium Industries (HAI)","https://www.hai-aluminium.com/"],
  ["NEUMAN Aluminium","https://www.neuman.at/"],
  ["Hydro Aluminium Nenzing","https://www.hydro.com/"],
  ["Speedline Aluminium","https://www.speedlinealuminium.com/"],

  // --- Netherlands (New from file) ---
  ["Tata Steel Nederland","https://www.tatasteeleurope.com/"],
  ["Knauf Interfer Benelux","https://www.knauf-interfer.com/"],
  ["ArcelorMittal Projects","https://corporate.arcelormittal.com/"],

  // --- Previous Global + GCC + Asia + Europe list ---
  ["Hadeed","https://hadeed.com.sa/"],
  ["Al Rajhi Steel","https://www.rajhisteel.com/"],
  ["Al Ittefaq Steel (ISPC)","https://www.ispc.com.sa/"],
  ["United Gulf Steel (UGS)","https://www.ugs.com.sa/"],
  ["Ma'aden Aluminium Rolling","https://www.maaden.com.sa/"],
  ["Saudi SULB","https://www.sulb.com/"],
  ["Foulath / SULB Bahrain","https://www.foulath.com/"],
  ["EMSTEEL / Emirates Steel Arkan","https://www.emsteel.com/"],
  ["Qatar Steel","https://www.qatarsteel.com.qa/"],
  ["Conares","https://www.conares.com/"],
  ["Al Ghurair Iron & Steel (AGIS)","https://www.agis.ae/"],
  ["Gulf Extrusions","https://www.gulfex.com/"],
  ["EGA / EMAL","https://www.ega.ae/"],
  ["QSTEEL / Al Qataria","https://www.qsteel.com.qa/"],
  ["Qatalum","https://www.qatalum.com/"],
  ["Jindal Shadeed","https://www.jindalshadeed.com/"],
  ["OARC Oman Aluminium Rolling","https://www.oman-arc.com/"],
  ["Sohar Aluminium","https://www.sohar-aluminium.com/"],
  ["GARMCO","https://www.garmco.com/"],
  ["ALBA","https://www.albasmelter.com/"],
  ["Kuwait Steel","https://www.kwtsteel.com/"],
  ["Tosyali Algérie","https://tosyali-algerie.com/"],
  ["Algerian Qatari Steel (AQS)","https://www.aqs.dz/"],
  ["Özmert Algérie","https://www.ozmertalgeria.com/"],
  ["Sider El Hadjar / Ferphos","https://www.ferphos.dz/"],
  ["Southern Steel Berhad","https://www.southsteel.com/"],
  ["Ann Joo Steel","https://www.annjoo.com.my/"],
  ["Malaysia Steel Works (MASTEEL)","https://www.masteel.com.my/"],
  ["Amsteel / Lion Industries","https://www.lionind.com.my/"],
  ["Alliance Steel","https://www.alliancesteel.com.my/"],
  ["CSC Steel Malaysia","https://www.cscmalaysia.com/"],
  ["ALCOM Malaysia","https://www.alcom.com.my/"],
  ["Press Metal","https://www.pressmetal.com/"],
  ["Sonasid","https://www.sonasid.ma/"],
  ["Maghreb Steel","https://www.maghrebsteel.ma/"],
  ["Riva Industries Morocco","https://rivaindustries.ma/"],
  ["Hydro Aluminium","https://www.hydro.com/en/careers/"],
  ["Norsk Stål","https://www.norsk-staal.no/"],
  ["Alcoa Norway","https://www.alcoa.com/global/en/careers"],
  ["Rana Gruber","https://www.ranagruber.no/"],
  ["Celsa Nordic","https://www.celsagroup.com/"],
  ["Outokumpu Norway","https://www.outokumpu.com/careers"],
  ["Norsk Titanium","https://www.norsktitanium.com/"],
  ["Raufoss Aluminium","https://www.raufossaluminium.com/"],
  ["Sapa / Hydro Extrusions","https://www.hydro.com/en/careers/"],
  ["Astrup AS","https://www.astrup.no/"],
  ["Aker Solutions","https://www.akersolutions.com/careers/"],
  ["Metallco","https://www.metallco.no/"],
  ["Zamil Steel","https://www.zamilsteel.com/"],
  ["Alfanar Steel","https://www.alfanar.com/"],
  ["Al Yamamah Steel","https://www.alyamamahsteel.com/"],
  ["Al Jazeera Steel Products","https://www.jazeerasteel.com/"],
  ["Dana Steel","https://www.danasteel.com/"],
  ["Emirates Rebar","https://www.emiratesrebar.com/"],
  ["Perwaja Steel","https://www.perwaja.com.my/"],
  ["Leader Steel","https://www.leadersteel.com.my/"],
  ["Hiap Teck Venture","https://www.hiapteck.com/"],
  ["Yung Kong Galvanising","https://www.yungkong.com.my/"],
  ["NS BlueScope Malaysia","https://www.bluescope.com/careers/"],
  ["Kiswire Malaysia","https://www.kiswire.com/"],
  ["Univers Acier","https://www.universacier.ma/"],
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
  ["Siam Yamato Steel","https://www.siamsyamato.com/"],
  ["SMS group","https://www.sms-group.com/careers"],
  ["Primetals Technologies","https://www.primetals.com/careers/"],
  ["Danieli","https://www.danieli.com/en/careers_14.htm"],
  ["Fives Group","https://www.fivesgroup.com/careers"],
  ["ANDRITZ","https://www.andritz.com/careers-en"],
  ["Tenova","https://tenova.com/careers"],
  ["Herkules","https://www.herkules-machinetools.com/"],
  ["Achenbach","https://www.achenbach.de/"],
  ["Alro","https://www.alro.ro/en/careers"],
  ["Assan Alüminyum","https://www.assanaluminyum.com/en/careers"],
  ["Rio Tinto Aluminium","https://www.riotinto.com/en/careers"],
  ["Aluar","https://www.aluar.com.ar/trabaja-con-nosotros"],
  ["Nippon Light Metal","https://www.nikkel.co.jp/english/recruit/"],
  ["Arconic Howmet","https://www.arconic.com/careers"],
  ["Commonwealth Rolled Products","https://www.crp.com.au/careers"],
  ["Aluminerie Alouette","https://www.alouette.com/en/careers"],
  ["Egyptalum","https://www.egyptalum.com.eg/"],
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
  ["Acciaierie d'Italia","https://www.acciaierieditalia.com/careers"],
  ["Liberty Steel","https://www.libertysteelgroup.com/careers"],
  ["British Steel","https://www.britishsteel.co.uk/careers"],
  ["U.S. Steel Košice","https://www.ussteelkosice.sk/en/careers"],
  ["Třinecké železárny","https://www.trz.cz/en/careers"],
  ["Vítkovice Steel","https://www.vitkovicesteel.com/careers"],
  ["Acerinox Europa","https://www.acerinox.com/en/careers"],
  ["Columbus Stainless","https://www.columbusstainless.co.za/careers"],
  ["CSN Brazil","https://www.csn.com.br/careers"],
  ["CSP Brazil","https://www.csp.com.br/careers"],
  ["AHMSA","https://www.ahmsa.com/careers"],
  ["CAP Acero","https://www.cap.cl/careers"],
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
  ["Scaw Metals","https://www.scaw.co.za/careers"],
  ["EZZ Steel","https://www.ezzsteel.com/careers"],
  ["Beshay Steel","https://www.beshaysteel.com/careers"],
  ["Suez Steel","https://www.suezsteel.com/careers"],
  ["Egyptian Steel","https://www.egyptiansteel.com/careers"],
  ["El Marakby Steel","https://elmarakbysteel.com/careers"],
  ["Hamriyah Steel","https://www.hamriyahsteel.com/careers"],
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
  ["Uzmetkombinat","https://www.uzmetkombinat.uz/careers"],
  ["Baku Steel","https://www.bakusteel.com/careers"],
  ["Mechel","https://www.mechel.com/careers"],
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

function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9äöüß]+/g,' ').trim(); }

function isTargetRole(title, url) {
  const t = norm(title + ' ' + url);
  const bad = ['software','developer','sales','marketing','finance','hr ','legal','recruiter','electrician','civil engineer','chemical engineer'];
  if (bad.some(w => t.includes(w))) return false;

  // Roll shop
  if (/(roll shop|rollshop|roll grinding|roll grinder|roll maintenance|rollenwerkstatt|walzenwerkstatt)/.test(t)) return true;

  // Rolling mill operations / engineering
  if (/(rolling mill|hot rolling|cold rolling|strip mill|plate mill|rebar rolling|wire rod|rolling operator|rolling engineer|mill operator|mill engineer|mill supervisor|mill manager|walzwerk|walzstrasse|walzstraße|bandwalzwerk|walzgerüst)/.test(t)) return true;

  // Process engineer
  if (/(process engineer|process engineering|prozessingenieur|verfahrenstechniker|ingenieur procede|ingenieur procédés)/.test(t)) return true;

  // QC / Quality
  if (/(qc|quality control|quality assurance|quality engineer|inspector|metallurgist|qualitätsingenieur|qualitatsingenieur)/.test(t) && /(rolling|mill|steel|alumin|metal|strip|coil|walz|band)/.test(t)) return true;

  // Production engineer
  if (/(production engineer|production engineering|manufacturing engineer|plant engineer|produktionsingenieur|betriebsingenieur|ingenieur production)/.test(t)) return true;
  if (/production/.test(t) && /engineer/.test(t)) return true;

  return false;
}

async function fetchPage(url){
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 Chrome/122.0' } });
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

function findCareerLinks(html, base){
  const out = [];
  const re = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  const kw = /(career|jobs?|vacanc|openings?|opportunit|stellen|karriere|emploi|recrutement|beruf|laufbahn)/i;
  while ((m = re.exec(html))) {
    const href = m[1].trim();
    const text = m[2].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if (!kw.test(text + ' ' + href)) continue;
    if (text.length > 90) continue;
    try {
      const full = new URL(href, base).href;
      if (full.toLowerCase() !== base.toLowerCase() && /^https?:\/\//i.test(full)) {
        out.push(full);
      }
    } catch {}
  }
  return [...new Set(out)].slice(0, 2);
}

async function main(){
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('Missing NTFY_TOPIC secret');

  // Deduplicate by URL
  const seenUrl = new Set();
  const unique = [];
  for (const [name, url] of COMPANIES) {
    const k = url.toLowerCase();
    if (seenUrl.has(k)) continue;
    seenUrl.add(k);
    unique.push([name, url]);
  }

  console.log('Checking companies: ' + unique.length);
  let seen = new Set();
  try {
    const raw = JSON.parse(fs.readFileSync('notified.json','utf8'));
    if (Array.isArray(raw)) raw.forEach(u=>seen.add(String(u)));
  } catch {}

  const foundJobs = [];
  const BATCH = 8;

  for (let i = 0; i < unique.length; i += BATCH) {
    const batch = unique.slice(i, i + BATCH);
    await Promise.all(batch.map(async ([name, url]) => {
      let html = await fetchPage(url);
      if (!html) return;

      let jobs = extract(html, url);

      if (!jobs.length) {
        const subLinks = findCareerLinks(html, url);
        for (const sub of subLinks) {
          const subHtml = await fetchPage(sub);
          if (!subHtml) continue;
          jobs = jobs.concat(extract(subHtml, sub));
          if (jobs.length) break;
        }
      }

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

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
