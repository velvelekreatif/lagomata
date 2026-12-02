(() => {
'use strict';
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
/* Her sayfa sunucudan kendi içeriğiyle gelir; öbür sayfalar <template> içinde durur ve sayfa geçişi için burada açılır.
   Gizli açılan sayfalardaki görseller, o sayfa gösterilene kadar yüklenmez. */
$$('template[data-dunya]').forEach(t => { const f = t.content.cloneNode(true); $$('img', f).forEach(i => { i.loading = 'lazy'; i.removeAttribute('fetchpriority'); }); t.replaceWith(f); });
const V = '/varlik/', govde = document.body;
/* 1600 pikselden geniş fotoğrafların 800 ve 1600 px sürümleri var (liste _kaynak/uret.py ile güncellenir) */
const BUYUK = new Set(["ahsap-ceviz.webp", "ahsap-fume.webp", "apartman.webp", "banyo.webp", "cati-apartman.webp", "cati-isletme.webp", "cati-site.webp", "cati-yapim.webp", "doku-terrazzo.webp", "enerji-bina.webp", "kafe-beyaz-gece.webp", "kafe-beyaz-gun.webp", "kafe-gri-gece.webp", "kafe-gri-gun.webp", "kafe-kuvarsit-gece.webp", "kafe-kuvarsit-gun.webp", "kafe-traverten-gece.webp", "kafe-traverten-gun.webp", "kafe-yesil-gece.webp", "kafe-yesil-gun.webp", "kapi-marble.webp", "kol.webp", "konut.webp", "maket.webp", "masa.webp", "mekan-ev.webp", "mekan-kafe.webp", "mekan-kafe2.webp", "mekan-ofis.webp", "mekan-restoran.webp", "oda-gece.webp", "plan.webp", "santiye-aksam.webp", "sarj.webp", "tas-beyaz.webp", "tas-gri.webp", "tas-kuvarsit.webp", "tas-traverten.webp", "tas-yesil.webp", "villa-aksam.webp"]);
const sec = (yol, oran = 1) => { const m = /^foto\/([\w-]+\.webp)$/.exec(yol); if (!m || !BUYUK.has(m[1])) return yol; const g = innerWidth * Math.min(devicePixelRatio || 1, 2) * oran; return g <= 800 ? 'foto/800/' + m[1] : g <= 1600 ? 'foto/1600/' + m[1] : yol; };
const kucuk = yol => { const m = /^foto\/([\w-]+\.webp)$/.exec(yol); return m && BUYUK.has(m[1]) ? 'foto/800/' + m[1] : yol; };
/* Sayfa adresleri ve başlıkları (liste _kaynak/uret.py ile güncellenir) */
const META = {"ana": {"baslik": "Lagomata · Denge Sanatı", "aciklama": "Lagomata İnşaat A.Ş.: Lagomata Projects, Lagomarble, Lago Concept ve Lagom Energy. Yapı, yüzey, iç mekân ve enerjide her işi doğru ölçüyle tasarlamak.", "url": "https://www.lagomata.com/", "gorsel": "https://www.lagomata.com/varlik/paylas/ana.jpg"}, "projects": {"baslik": "Lagomata Projects · Konut projeleri | Lagomata", "aciklama": "Villa, apartman ve site projeleri: proje geliştirme, tasarım yönetimi, yapım ve ince işler. Arsa sahipleri ve yatırımcılar için.", "url": "https://www.lagomata.com/projects/", "gorsel": "https://www.lagomata.com/varlik/paylas/projects.jpg"}, "marble": {"baslik": "Lagomarble · Mermer taahhüt ve taş masa | Lagomata", "aciklama": "Müteahhit ve mimarlar için mermer taahhüt; yemek ve toplantı masası gibi butik taş ürünleri. Plakanızı kesilmeden önce ekranda deneyin.", "url": "https://www.lagomata.com/marble/", "gorsel": "https://www.lagomata.com/varlik/paylas/marble.jpg"}, "concept": {"baslik": "Lago Concept · İç mimari | Lagomata", "aciklama": "Kafe, restoran, ofis, ev ve villa için iç mimari: konsept, yerleşim, 3B görselleştirme, malzeme, aydınlatma ve özel mobilya.", "url": "https://www.lagomata.com/concept/", "gorsel": "https://www.lagomata.com/varlik/paylas/concept.jpg"}, "energy": {"baslik": "Lagom Energy · Çatı GES ve güneş paneli kurulumu | Lagomata", "aciklama": "Villa, apartman, site ve fabrika çatılarına güneş enerjisi santrali (GES) ve güneş paneli kurulumu: keşif, proje, izin, kurulum, kabul ve izleme. Batarya ve araç şarj ünitesi.", "url": "https://www.lagomata.com/energy/", "gorsel": "https://www.lagomata.com/varlik/paylas/energy.jpg"}, "hakkimizda": {"baslik": "Hakkımızda | Lagomata", "aciklama": "Lagomata adı Lagom ve mata kökünden doğar: her işi doğru ölçüyle tasarlamak. Dört markamız, vizyonumuz ve misyonumuz.", "url": "https://www.lagomata.com/hakkimizda/", "gorsel": "https://www.lagomata.com/varlik/paylas/hakkimizda.jpg"}};
const YOL = { ana: '/', projects: '/projects/', marble: '/marble/', concept: '/concept/', energy: '/energy/', hakkimizda: '/hakkimizda/' };
/* ana sayfa önizlemeleri (/onizleme-a/, /onizleme-b/): ana sayfaya dönüş önizlemenin kendi adresinde kalır */
const ONIZ = /^\/onizleme-[ab]\/$/.exec(location.pathname); if (ONIZ) YOL.ana = ONIZ[0];
const yoldan = h => { if (!h) return null; const m = /^(?:https?:\/\/(?:www\.)?lagomata\.com|https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?)?\/(?:(projects|marble|concept|energy|hakkimizda)\/?)?(?:index\.html)?$/.exec(h.split('#')[0].split('?')[0]); return m ? (m[1] || 'ana') : null; };
/* Tarayıcı deposu: proje dosyası sekme kapanınca silinmez. Depo kapalıysa dosya yalnız açık sayfada durur. */
const depo = (() => { try { localStorage.setItem('lagom-x', '1'); localStorage.removeItem('lagom-x'); return localStorage; } catch (e) { return null; } })();
const depoAl = a => { try { if (!depo) return null; let v = depo.getItem(a); if (v === null) { v = sessionStorage.getItem(a); if (v !== null) depo.setItem(a, v); } return v; } catch (e) { return null; } };
const depoKoy = (a, v) => { try { if (depo) depo.setItem(a, v); } catch (e) { /* kayıt kapalı */ } };
const azalt = matchMedia('(prefers-reduced-motion: reduce)');
const sinir = (v, a, b) => Math.min(b, Math.max(a, v));
const yay = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* telefonda alttaki marka şeridinin yüksekliği (CSS --alt) */
const altSerit = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--alt')) || 56;
const D = {
  projects: { ad: 'Lagomata Projects', kapi: 'kare/ev/100.webp', tanim: 'Konut, arsadan teslime.' },
  marble: { ad: 'Lagomarble', kapi: 'foto/kapi-marble.webp', tanim: 'Mermer taahhüt ve butik taş ürünleri.' },
  concept: { ad: 'Lago Concept', kapi: 'foto/mekan-kafe.webp', tanim: 'Kafe, restoran, ofis ve ev için iç mimari.' },
  energy: { ad: 'Lagom Energy', kapi: 'foto/cati-apartman.webp', tanim: 'Çatınıza güneş enerjisi santrali (GES).' }
};

/* ---------- kare dizisi: kaydırma ya da sürgüyle oynar ---------- */
class Kareler {
  constructor(tuval, yol, n) { this.t = tuval; this.c = tuval.getContext('2d'); this.yol = yol; this.n = n; this.k = []; this.su = -1; this.i = 0; }
  yukle(once) {
    if (this.basladi) return; this.basladi = true;
    const hepsi = [...Array(this.n).keys()].filter(x => !dar.matches || x % 2 === 0 || x === this.n - 1);
    const sira = [...new Set([once, 14, ...hepsi.filter(x => x % 8 === 0), ...hepsi])];
    let acik = 0; const al = () => {
      while (acik < 8 && sira.length) {
        const i = sira.shift(), m = new Image(); acik++;
        m.onload = () => { this.k[i] = m; acik--; if (Math.abs(i - this.i) < 9) this.ciz(true); al(); };
        m.onerror = () => { acik--; al(); };
        m.src = V + (dar.matches ? this.yol.replace('ev/', 'ev-k/') : this.yol) + String(i).padStart(3, '0') + '.webp';
      }
    }; al();
  }
  boy() { const r = this.t.getBoundingClientRect(); if (!r.width) return; const p = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * p), h = Math.round(r.height * p); if (this.t.width !== w || this.t.height !== h) { this.t.width = w; this.t.height = h; this.ciz(true); } }
  git(i) { this.i = sinir(Math.round(i), 0, this.n - 1); this.ciz(); }
  ciz(zorla) {
    let b = -1; for (let d = 0; d < this.n && b < 0; d++) { if (this.k[this.i - d]) b = this.i - d; else if (this.k[this.i + d]) b = this.i + d; }
    if (b < 0 || (b === this.su && !zorla)) return; this.su = b;
    const m = this.k[b], W = this.t.width, H = this.t.height, o = Math.max(W / m.naturalWidth, H / m.naturalHeight), w = m.naturalWidth * o, h = m.naturalHeight * o;
    this.c.drawImage(m, (W - w) / 2, (H - h) * .42, w, h);
  }
}
const ev = new Kareler($('#ev'), 'kare/ev/', 150), dar = matchMedia('(max-width:760px) and (not ((orientation:landscape) and (max-height:500px))');

/* ---------- geçiş: O dairesinden içeri, aynı daireden dışarı ---------- */
const perde = $('#perde'), pIc = $('div', perde), pResim = new Image(); pResim.alt = ''; pIc.append(pResim);
let anaY = 0, basa = false, simdi = 'ana', mesgul = false, bekleyen = null, kaynak = null, oynat = 0;
const gecerli = () => { const h = /^#\/(\w+)/.exec(location.hash); if (h && YOL[h[1]]) return h[1]; return yoldan(location.pathname) || 'ana'; };
const oYeri = () => { const r = $('#o').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; };
/* Perdedeki resim, dairenin içindeki kadrajdan açılan sayfanın kadrajına daireyle birlikte taşınır. */
let boyut = { w: 16, h: 9 };
const kapla = (r, fx = .5, fy = .5) => { const o = Math.max(r.width / boyut.w, r.height / boyut.h), w = boyut.w * o, h = boyut.h * o; return { x: r.left + (r.width - w) * fx, y: r.top + (r.height - h) * fy, w }; };
const resimKoy = k => { pResim.style.transform = `translate(${k.x}px,${k.y}px) scale(${k.w / boyut.w})`; };
const ara = (a, b, e) => a + (b - a) * e;
/* Resim her karede dairenin görünen kısmını tam doldurur; son karede hedef kadraja oturur. */
function doldur(k, c, ust) {
  const sol = Math.max(0, c.x - c.r), sag = Math.min(innerWidth, c.x + c.r), yu = Math.max(ust, c.y - c.r), as = Math.min(innerHeight - (dar.matches ? altSerit() : 0), c.y + c.r);
  if (sag <= sol || as <= yu) return k;
  const oran = boyut.h / boyut.w, s = Math.max(1, (sag - sol) / k.w, (as - yu) / (k.w * oran)), ox = (sol + sag) / 2, oy = (yu + as) / 2;
  const w = k.w * s, h = w * oran;
  return { x: sinir(ox - (ox - k.x) * s, sag - w, sol), y: sinir(oy - (oy - k.y) * s, as - h, yu), w };
}
function daire(bas, son, sure, kutuA, kutuB, ustA = 0, ustB = 0) {
  return new Promise(bitti => {
    const t0 = performance.now();
    const adim = t => {
      const p = sinir((t - t0) / sure, 0, 1), e = yay(p);
      const c = { x: ara(bas.x, son.x, e), y: ara(bas.y, son.y, e), r: ara(bas.r, son.r, e) };
      perde.style.clipPath = `circle(${c.r}px at ${c.x}px ${c.y}px)`;
      const ust = ustB >= ustA ? ara(ustA, ustB, Math.pow(e, 7)) : ara(ustB, ustA, Math.pow(1 - e, 7));
      pIc.style.clipPath = `inset(${ust}px 0 0 0)`;
      resimKoy(doldur({ x: ara(kutuA.x, kutuB.x, e), y: ara(kutuA.y, kutuB.y, e), w: ara(kutuA.w, kutuB.w, e) }, c, ust));
      p < 1 ? requestAnimationFrame(adim) : bitti();
    };
    adim(t0); requestAnimationFrame(adim);
  });
}
const oKutu = () => { const r = $('#o').getBoundingClientRect(), p = r.width * .08; return kapla({ left: r.left - p, top: r.top - p, width: r.width * 1.16, height: r.height * 1.16 }); };
function sahneKutu(k) { /* açılan sayfanın ilk sahnesi, üst şeritlerin altında */
  const st = getComputedStyle(document.documentElement), ust = parseFloat(st.getPropertyValue('--grup')) + parseFloat(st.getPropertyValue('--bas')), alt = dar.matches ? altSerit() : 0;
  const r = { left: 0, top: ust, width: document.documentElement.clientWidth, height: innerHeight - ust - alt };
  if (k === 'concept') { r.height = Math.max(320, r.height); return kapla(r, dar.matches ? .58 : .5, .5); }
  return k === 'projects' ? kapla(r, .5, .42) : kapla(r);
}
const ustBosluk = k => k === 'energy' ? 0 : ['--grup', '--bas'].reduce((s, n) => s + parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)), 0);
const SON = { ana: 'Projeniz tek dosyada dursun.', projects: 'Arsanızı konuşalım.', marble: 'Damarını siz seçin.', concept: 'Mekânınızı anlatın.', energy: 'Çatınıza birlikte bakalım.', hakkimizda: 'Tanışalım.' };
const ZEMIN = { projects: '#FFFFFF', marble: '#EDEFEE', concept: '#EFEBE6', energy: '#FFCF1F' };
const tamEkran = p => ({ x: p.x, y: p.y, r: Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y)) + 4 });
async function resimHazir(yol) { pResim.src = V + sec(yol); try { await Promise.race([pResim.decode(), new Promise(r => setTimeout(r, 900))]); } catch (e) { /* görsel gelmezse geçiş yine sürer */ } boyut = { w: pResim.naturalWidth || 16, h: pResim.naturalHeight || 9 }; pResim.style.width = boyut.w + 'px'; pResim.style.height = boyut.h + 'px'; }
function degistir(k) {
  govde.classList.remove('cizim');
  $$('.dunya').forEach(m => { m.hidden = m.id !== 'd-' + k; });
  govde.dataset.dunya = k; simdi = k;
  const m = META[k]; if (m) { document.title = m.baslik; const koy = (s, a, v) => { const e = $(s); if (e) e.setAttribute(a, v); }; koy('meta[name=description]', 'content', m.aciklama); koy('link[rel=canonical]', 'href', m.url); koy('meta[property="og:url"]', 'content', m.url); koy('meta[property="og:title"]', 'content', m.baslik); koy('meta[property="og:description"]', 'content', m.aciklama); koy('meta[property="og:image"]', 'content', m.gorsel); }
  $('#son-soz').textContent = SON[k];
  $$('.gecis a').forEach(a => a.dataset.git === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0); filmler(); kaydir();
}
function sahneAc(k, hareketli) {
  cancelAnimationFrame(oynat);
  if (k === 'projects') { ev.yukle(100); ev.boy(); kunye(); if (hareketli) { govde.classList.add('cizim'); geriSar(100, 14, 1400, v => { ev.git(v); if (v < 34) govde.classList.remove('cizim'); }); } else kaydir(); }
  if (k === 'marble') { duvarBoy(); hareketli ? geriSar(0, -180, 1500, v => kanat(v)) : kaydir(); }
  if (k === 'concept') { saat(); masaKur(); mekanSec(mekan); planYazi(); kaydir(); }
}
let sariyor = false;
function geriSar(a, b, sure, f) {
  f(a); sariyor = true; const t0 = performance.now() + 350;
  const adim = t => {
    if (scrollY > 12) { sariyor = false; govde.classList.remove('cizim'); kaydir(); return; }
    const p = sinir((t - t0) / sure, 0, 1); f(a + (b - a) * yay(p));
    if (p < 1) oynat = requestAnimationFrame(adim); else { sariyor = false; kaydir(); }
  };
  oynat = requestAnimationFrame(adim);
}
async function git(k) {
  if (mesgul) { bekleyen = k; return; }
  if (k === simdi) { scrollTo({ top: 0, behavior: azalt.matches ? 'auto' : 'smooth' }); return; }
  mesgul = true; sariyor = false; cancelAnimationFrame(oynat);
  const onceki = simdi;
  if (azalt.matches) { degistir(k); if (k !== 'ana') sahneAc(k, false); }
  else if (k === 'hakkimizda' || onceki === 'hakkimizda') { /* Hakkımızda bir dünya değil, sade bir sayfa: yalnız renk dairesi açılır */
    if (onceki === 'ana') anaY = scrollY;
    const r = $(D[k] ? `.gecis [data-git=${k}] i` : k === 'ana' ? '.grup-logo' : '.gecis [data-git=hakkimizda]').getBoundingClientRect(), p = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: 0 }, bos = { x: 0, y: 0, w: 1 };
    pResim.style.visibility = 'hidden'; pIc.style.clipPath = 'none'; perde.style.background = k === 'ana' || k === 'hakkimizda' ? '#21232E' : ZEMIN[k]; perde.style.clipPath = 'circle(0)'; perde.classList.add('var');
    await daire(p, tamEkran(p), 620, bos, bos);
    degistir(k); if (k === 'ana') { $('#kilit').classList.remove('giris'); if (!basa && anaY) scrollTo(0, anaY); basa = false; kaydir(); } else sahneAc(k, false);
    await perde.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }).finished.catch(() => {});
    perde.classList.remove('var'); pResim.style.visibility = '';
  }
  else if (k === 'ana') {
    await resimHazir(D[onceki].kapi); perde.style.background = ZEMIN[onceki];
    const orta = { x: innerWidth / 2, y: innerHeight / 2, r: 0 }, kb = onceki === 'energy' ? kapla({ left: 0, top: 0, width: innerWidth, height: innerHeight }) : sahneKutu(onceki);
    perde.style.clipPath = 'circle(0)'; perde.classList.add('var');
    await daire(orta, tamEkran(orta), 420, kb, kb, ustBosluk(onceki), ustBosluk(onceki));
    degistir('ana'); goster(onceki, true); $('#kilit').classList.remove('giris');
    /* geri tuşu: kapıdan girildiyse aynı kapıya ve aynı yere döner */
    const kapi = $(`.kapi .daire[href="${YOL[onceki]}"]`); let son = oYeri(), kutu = oKutu();
    if (!basa && anaY > innerHeight * .5) { scrollTo(0, anaY); kaydir(); const r = kapi.getBoundingClientRect(); if (r.bottom > 80 && r.top < innerHeight - 80) { son = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; kutu = kapla($('img', kapi).getBoundingClientRect()); } else son = { x: innerWidth / 2, y: innerHeight / 2, r: 0 }; }
    basa = false;
    await daire(tamEkran(son), son, 1050, kb, kutu, ustBosluk(onceki), 0);
    perde.classList.remove('var');
  } else {
    $('#grup').classList.add('dolu');
    if (onceki === 'ana') anaY = scrollY;
    const oDan = onceki === 'ana' && scrollY < innerHeight * .5 && !(kaynak && kaynak.kapi);
    if (oDan) { goster(k, true); $('#kilit').classList.remove('giris'); }
    await resimHazir(D[k].kapi); perde.style.background = ZEMIN[k];
    let p = oDan ? oYeri() : kaynak;
    if (!p) { const r = $(`.gecis [data-git=${k}] i`).getBoundingClientRect(); p = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    const kapi = !oDan && kaynak && kaynak.kapi; if (!oDan && !kapi) p = { x: p.x, y: p.y, r: 0 };
    const eKutu = kapla({ left: 0, top: 0, width: innerWidth, height: innerHeight }), kb = k === 'energy' ? eKutu : sahneKutu(k), ka = oDan ? oKutu() : kapi ? kapla($('img', kapi).getBoundingClientRect()) : kb;
    perde.style.clipPath = `circle(${p.r}px at ${p.x}px ${p.y}px)`; resimKoy(ka); perde.classList.add('var');
    if (oDan) { const kilit = $('#kilit'), o = $('#o'); kilit.style.transformOrigin = `${o.offsetLeft + o.offsetWidth / 2}px ${o.offsetTop + o.offsetHeight / 2}px`; kilit.animate([{ transform: 'scale(1)' }, { transform: 'scale(4.2)' }], { duration: 900, easing: 'cubic-bezier(.76,0,.18,1)' }); }
    await daire(p, tamEkran(p), 900, ka, kb, 0, ustBosluk(k));
    govde.classList.add('bekle');
    degistir(k); sahneAc(k, true);
    if (k === 'energy') { /* çatı, sayfadaki kendi dairesine iner; yazı ondan sonra gelir */
      const r = $('.e-daire').getBoundingClientRect(), hedef = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
      await daire(tamEkran(hedef), hedef, 900, kb, kapla(r, .52, .5));
    }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    perde.classList.remove('var'); govde.classList.remove('bekle');
  }
  kaynak = null; mesgul = false; $('#icerik').focus({ preventScroll: true });
  const s = bekleyen; bekleyen = null; if (s && s !== simdi) git(s);
}
/* Site içi bağlantı: adres gerçek sayfa adresidir (/marble/ gibi). Sayfa yeniden yüklenmeden aynı geçişle açılır;
   yeni sekmede ya da betik kapalıyken aynı adres sunucudan kendi sayfasıyla gelir. */
addEventListener('popstate', () => git(gecerli()));
/* eski #/marble biçimindeki bağlantılar yeni adrese geçer */
addEventListener('hashchange', () => { const h = /^#\/(\w+)/.exec(location.hash); if (h && YOL[h[1]]) { history.replaceState({ k: h[1] }, '', YOL[h[1]]); git(h[1]); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  const k = a && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !a.target ? yoldan(a.getAttribute('href')) : null;
  if (k) {
    e.preventDefault();
    const d = a.matches('.daire,.o') ? a : a.closest('.kapi') ? $('.daire', a.closest('.kapi')) : null;
    basa = k === 'ana'; if (a.dataset.ek) kaynak = null; else if (d) { const r = d.getBoundingClientRect(); kaynak = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2, kapi: d.matches('.daire') ? d : null }; } else kaynak = null;
    if (location.pathname !== YOL[k] || location.hash) history.pushState({ k }, '', YOL[k]);
    git(k);
    return;
  }
  const b = e.target.closest('[data-in]');
  if (b) icinde(b.dataset.in);
  const da = e.target.closest('[data-dosya-ac]'); if (da) dosyaAc(da.dataset.dosyaAc === 'kesif', da.dataset.isSec);
});
$$('a[data-in]').forEach(a => { a.tabIndex = 0; a.setAttribute('role', 'link'); a.addEventListener('keydown', e => { if (e.key === 'Enter') icinde(a.dataset.in); }); });
function icinde(id) { menuden = performance.now() + 1600; const sb = $('.dunya:not([hidden]) .site-bas'), y = $('#' + id).getBoundingClientRect().top + scrollY - ($('#grup').offsetHeight + (sb && getComputedStyle(sb).position === 'sticky' ? sb.offsetHeight : 0) + 12); scrollTo({ top: y, behavior: azalt.matches ? 'auto' : 'smooth' }); }

/* ---------- ana sayfa: O'nun içi ---------- */
let secili = 'projects', donus = 0, elde = false, gosterNo = 0;
/* Yazı ile halkadaki görsel aynı anda değişir: görsel çözülmeden ikisi de değişmez. */
function goster(k, hemen) {
  const no = ++gosterNo, im = $(`.o img[data-k=${k}]`);
  if (hemen || !im || (im.complete && im.naturalWidth) || !im.decode) return gosterUygula(k, hemen);
  im.decode().catch(() => {}).then(() => { if (no === gosterNo) gosterUygula(k, hemen); });
}
function gosterUygula(k, hemen) {
  if (k !== secili || hemen) {
    $$('.o img').forEach(i => { i.classList.toggle('onceki', i.dataset.k === secili && k !== secili); i.classList.toggle('acik', i.dataset.k === k); });
  }
  secili = k; $('#o').href = YOL[k]; $('#o').setAttribute('aria-label', D[k].ad + ' sitesine gir');
  $$('.ekler a').forEach(a => a.classList.toggle('acik', a.dataset.ek === k)); $('#tanim').innerHTML = `<b>${D[k].ad}</b>${D[k].tanim}`;
}
$$('.ekler a').forEach(a => { const f = () => { elde = true; goster(a.dataset.ek); }; a.parentElement.addEventListener('pointerenter', f); a.addEventListener('focus', f); });
$('#kilit').addEventListener('pointerleave', () => { elde = false; });
goster('projects', true); $('#tanim').setAttribute('aria-live', 'off');
$('#o').addEventListener('pointerdown', () => { elde = true; window.__oh = $('#o').getAttribute('href'); });
if (!azalt.matches) donus = setInterval(() => { if (elde || mesgul || simdi !== 'ana' || scrollY > 200 || document.hidden || $('#kilit').contains(document.activeElement)) return; const s = Object.keys(D); goster(s[(s.indexOf(secili) + 1) % 4]); }, 3800);

/* okundukça koyulaşan metin */
const okunur = $('[data-okunur]');
if (okunur) okunur.innerHTML = okunur.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const kelimeler = okunur ? $$('span', okunur) : [];

/* ---------- kaydırma ---------- */
function oran(el) { const r = el.getBoundingClientRect(), y = el.firstElementChild, bas = parseFloat(getComputedStyle(y).top) || 0; return sinir((bas - r.top) / Math.max(1, r.height - y.offsetHeight), 0, 1); }
const kanatEl = $('#m-kanat');
function kanat(d) { kanatEl.style.transform = `rotateY(${d}deg)`; kanatEl.style.filter = `brightness(${1 - Math.sin(Math.abs(d) * Math.PI / 180) * .42})`; }
let cerceve = 0, sonY = 0, menuden = 0;
function kaydir() {
  cerceve = 0;
  $('#grup').classList.toggle('dolu', simdi === 'ana' && scrollY > 8);
  if (simdi === 'ana' && okunur) {
    const r = okunur.getBoundingClientRect(), p = azalt.matches ? 1 : sinir((innerHeight * .86 - r.top) / (r.height + innerHeight * .34), 0, 1), n = Math.ceil(p * kelimeler.length);
    kelimeler.forEach((s, i) => s.classList.toggle('var', i < n));
  }
  if (simdi === 'projects') {
    const p = oran($('#p-sahne')); if (!sariyor) ev.git(14 + p * 135);
    const n = p < .13 ? 0 : p < .48 ? 1 : p < .82 ? 2 : 3;
    $$('.p-soz').forEach((s, i) => { s.classList.toggle('acik', i === n); s.classList.toggle('gecti', i < n); });
    $('.p-ray i').style.transform = `scaleX(${p})`;
  }
  if (simdi === 'concept') { /* ekranın ortasına en yakın hizmet, planda kendi katmanını açar */
    const L = $$('#c-adimlar li'), dk = innerWidth <= 900, ps = $('.c-plan-sol').offsetHeight + $('#grup').offsetHeight + $('#d-concept .site-bas').offsetHeight, hat = innerWidth <= 760 ? innerHeight * .6 : dk ? ps + 60 : innerHeight * .46; $('.c-plan').style.setProperty('--ps', ps + 'px'); let s = 0;
    L.forEach((li, i) => { if (li.getBoundingClientRect().top < hat) s = i; });
    L.forEach((li, i) => li.classList.toggle('acik', i === s)); $('#plan').dataset.adim = s + 1; ucAc(s === 2);
  }
  if (Math.abs(scrollY - sonY) > 6) { govde.classList.toggle('asagi', scrollY > 60 && (scrollY > sonY || performance.now() < menuden)); sonY = scrollY; }
  if (simdi === 'marble') { const p = oran($('#m-sahne')); if (!sariyor) kanat(-180 + yay(sinir(p / .72, 0, 1)) * 180); $('.m-soz2').classList.toggle('acik', p > .6); $('.m-soz1').classList.toggle('git', p > .06); }
}
addEventListener('scroll', () => { if (!cerceve) cerceve = requestAnimationFrame(kaydir); }, { passive: true });
let boyZ = 0; addEventListener('resize', () => { clearTimeout(boyZ); boyZ = setTimeout(() => { if (simdi === 'projects') ev.boy(); if (simdi === 'marble') duvarBoy(); if (simdi === 'concept') { noktaYeri(); planYazi(); } kaydir(); }, 120); });

/* 3B görsel hazır olmadan daire açılmaz, animasyon boşa oynamaz */
let ucIst = false;
function ucAc(ac) {
  const k = $('.plan-kap'), im = $('#plan-3b'); if (ac === ucIst) return; ucIst = ac;
  if (!ac) { k.classList.remove('uc-b'); return; }
  im.loading = 'eager'; im.decode().catch(() => {}).then(() => requestAnimationFrame(() => { if (ucIst) k.classList.add('uc-b'); }));
}
/* plan yazıları ekranda hep 15 piksel civarında kalır */
function planYazi() { const g = $('#plan').getBoundingClientRect().width; if (g) $('#plan').style.setProperty('--py', sinir((g < 500 ? 13.5 : 16) * 1430 / g, 22, 70) + 'px'); }

/* görünen film oynar */
const goz = new IntersectionObserver(l => l.forEach(x => { const v = x.target; x.isIntersecting && !azalt.matches ? v.play().catch(() => {}) : v.pause(); }), { rootMargin: '120px' });
function filmler() { $$('video').forEach(v => { goz.unobserve(v); goz.observe(v); }); }

var liste = []; try { const o = JSON.parse(depoAl('lagom-dosya') || '[]'); if (Array.isArray(o)) liste = o.filter(x => x && D[x.d] && typeof x.m === 'string'); } catch (e) { liste = []; }
/* ---------- ana: cümle ---------- */
var proje = {}; try { proje = JSON.parse(depoAl('lagom-proje') || '{}') || {}; } catch (e) { proje = {}; }
function projeYaz(y) { Object.assign(proje, y); depoKoy('lagom-proje', JSON.stringify(proje)); }
let yapi = 'Villa';
$$('[data-yapi]').forEach(b => b.addEventListener('click', () => { yapi = b.dataset.yapi; $$('[data-yapi]').forEach(x => x.setAttribute('aria-checked', x === b)); $$('.cumle-sahne img').forEach(i => i.classList.toggle('acik', i.dataset.y === yapi)); }));
$$('[data-is]').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
$('#cumle-ekle').addEventListener('click', () => {
  const is = { projects: 'Yapım', marble: 'Doğal taş', concept: 'İç mimari', energy: 'Çatı enerjisi' }, s = $$('[data-is][aria-pressed=true]');
  Object.keys(D).forEach(k => cikar('cumle-' + k, true));
  if (!s.length) { ciz(); bildir('Önce en az bir iş seçin.'); return; }
  projeYaz({ yapi }); if ([...form.elements.yapi.options].some(o => o.value === yapi)) { form.elements.yapi.value = yapi; kunye(); }
  s.forEach(b => ekle({ id: 'cumle-' + b.dataset.is, d: b.dataset.is, m: is[b.dataset.is], r: D[b.dataset.is].kapi }, true));
  bildir(s.length + ' iş dosyanıza eklendi.');
});

/* ---------- projects ---------- */
function isSec(li) { if (li.classList.contains('acik')) return; const eski = $('#p-gor img.acik'); $$('#p-liste li').forEach(x => x.classList.toggle('acik', x === li)); $$('#p-gor img').forEach(i => { i.classList.toggle('onceki', i === eski); i.classList.toggle('acik', i.dataset.g === li.dataset.g); }); }
$$('#p-liste li').forEach(li => { li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') isSec(li); }); $('button', li).addEventListener('click', () => isSec(li)); $('button', li).addEventListener('focus', () => isSec(li)); });
const tarihYaz = t => t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const form = $('#p-form');
function kunye() {
  const f = new FormData(form), sehir = (f.get('sehir') || '').trim(), alan = Number(f.get('alan'));
  const k = { ad: (sehir ? sehir + ' ' : '') + f.get('yapi'), alan: alan > 0 ? alan.toLocaleString('tr-TR') + ' m²' : 'Belirsiz', asama: f.get('asama') };
  $('#k-ad').textContent = k.ad; $('#k-alan').textContent = k.alan; $('#k-asama').textContent = k.asama; $('#k-tarih').textContent = tarihYaz(new Date()); pafta(alan); return k;
}
function pafta(alan) { /* alan, kareli paftada ölçekli bir kare olur */
  const p = $('#pafta-alan'), boy = p.clientHeight || 300, k = Math.sqrt(Math.max(1, alan || 1)), adim = [1, 2, 5, 10, 20, 50, 100, 200].find(x => k / x <= 7) || 200, hucre = boy / 9;
  p.style.backgroundSize = `${hucre}px ${hucre}px`; const i = $('i', p); i.style.width = i.style.height = alan > 0 ? k / adim * hucre + 'px' : '0px';
  $('#pafta-olcu').textContent = alan > 0 ? `Alanınızın kare karşılığı: bir kenarı ${(Math.round(k * 10) / 10).toLocaleString('tr-TR')} m. Her bölme ${adim} m.` : 'Alanı yazın, ölçekli gösterelim.';
}
form.addEventListener('input', kunye); kunye();
form.addEventListener('submit', e => { e.preventDefault(); const k = kunye(); projeYaz({ yapi: form.elements.yapi.value, sehir: form.elements.sehir.value.trim() }); ekle({ id: 'kunye', d: 'projects', m: `Proje: ${k.alan} arsa ya da mekân, ${k.asama.toLocaleLowerCase('tr')}`, r: 'foto/plan.webp' }); });

/* ---------- marble: plaka atölyesi ---------- */
const TAS = [
  { k: 'beyaz', ad: 'Beyaz mermer, altın damar', x: .34, y: .4 }, { k: 'yesil', ad: 'Yeşil taş, altın damar', x: .2, y: .1 }, { k: 'kuvarsit', ad: 'Dalgalı kuvarsit', x: .3, y: 1, z: .5 },
  { k: 'traverten', ad: 'Traverten', x: .4, y: .6 }, { k: 'gri', ad: 'Beyaz mermer, gri damar', x: .1, y: .1 }];
const AC = { tek: 'sıralı', kitap: 'kitap açılımı', dort: 'dörtlü açılım' };
const duvar = $('#duvar'), dc = duvar.getContext('2d');
const virgul = x => (Math.round(x * 100) / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
if (innerWidth < 761) $('#m-en').value = virgul(2.8);
const M = { tas: TAS[0], a: 'kitap', x: .34, y: .4, im: {} };
TAS.forEach((t, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === 0); b.setAttribute('aria-label', t.ad); b.title = t.ad;
  b.style.backgroundImage = `url(${V}${kucuk('foto/tas-' + t.k + '.webp')})`; b.addEventListener('click', () => { M.tas = t; M.x = t.x; M.y = t.y; $$('#m-taslar button').forEach(x => x.setAttribute('aria-checked', x === b)); tasAl(); masaTas(); }); $('#m-taslar').append(b);
});
/* koleksiyondan seçilen taş, plaka atölyesindeki duvara gelir */
$$('#m-seckiler [data-tas]').forEach(b => b.addEventListener('click', () => { const i = TAS.findIndex(t => t.k === b.dataset.tas); if (i < 0) return; $$('#m-taslar button')[i].click(); icinde('m-atolye'); bildir(TAS[i].ad + ' atölyede.'); }));
$$('#m-acilim button').forEach(b => b.addEventListener('click', () => { M.a = b.dataset.a; $$('#m-acilim button').forEach(x => x.setAttribute('aria-checked', x === b)); duvarCiz(); }));
function tasAl() { const t = M.tas.k; if (M.im[t]) return duvarCiz(); const m = new Image(); m.onload = () => { M.im[t] = m; duvarCiz(); }; m.src = V + sec(`foto/tas-${t}.webp`); }
function duvarBoy() { const r = duvar.getBoundingClientRect(); if (!r.width) return; const p = Math.min(devicePixelRatio || 1, 2); duvar.width = Math.round(r.width * p); duvar.height = Math.round(r.height * p); tasAl(); }
const olcu = () => { const al = (id, a, b, v) => { const n = parseFloat($(id).value.replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? sinir(n, a, b) : v; }; return { en: al('#m-en', 1, 12, 7.2), boy: al('#m-boy', 1, 6, 2.7) }; };
function kesit() {
  const { en, boy } = olcu(), W = duvar.width, H = duvar.height, o = Math.min(W / en, H / boy), w = en * o, h = boy * o;
  const n = Math.max(2, Math.ceil(en / 1.8 - .001)), enAz = Math.ceil(boy / 3 - .001), s = M.a === 'dort' ? Math.max(2, enAz + enAz % 2) : enAz, pw = w / n, ph = h / s, m = M.im[M.tas.k];
  const buyut = (M.a === 'dort' ? .72 : .86) * (M.tas.z ? M.tas.z / .86 : 1), q = m ? Math.min(m.naturalWidth / pw, m.naturalHeight / ph) * buyut : 1;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h, n, s, pw, ph, m, kw: pw * q, kh: ph * q, q };
}
function duvarCiz() {
  const k = kesit(); if (!k.m) return;
  const sx = (k.m.naturalWidth - k.kw) * M.x, sy = (k.m.naturalHeight - k.kh) * M.y;
  dc.setTransform(1, 0, 0, 1, 0, 0); dc.fillStyle = '#2d303d'; dc.fillRect(0, 0, duvar.width, duvar.height); dc.imageSmoothingQuality = 'high';
  for (let r = 0; r < k.s; r++) for (let c = 0; c < k.n; c++) {
    const ax = M.a !== 'tek' && c % 2 ? -1 : 1, ay = M.a === 'dort' && r % 2 ? -1 : 1, X = k.x + c * k.pw, Y = k.y + r * k.ph;
    dc.setTransform(ax, 0, 0, ay, ax < 0 ? X + k.pw : X, ay < 0 ? Y + k.ph : Y); dc.drawImage(k.m, sx, sy, k.kw, k.kh, 0, 0, k.pw + .5, k.ph + .5);
  }
  dc.setTransform(1, 0, 0, 1, 0, 0); dc.fillStyle = 'rgba(33,35,46,.38)'; const e = Math.max(1, duvar.width / 1600);
  for (let c = 1; c < k.n; c++) dc.fillRect(k.x + c * k.pw - e / 2, k.y, e, k.h);
  for (let r = 1; r < k.s; r++) dc.fillRect(k.x, k.y + r * k.ph - e / 2, k.w, e);
  const bosluk = (duvar.width - k.w) / 2, px = duvar.width / duvar.clientWidth;
  if (bosluk > 110 * px) { /* dar duvarda insan boyu ölçek çizgisi */
    const b1 = 1.75 * k.h / olcu().boy, X = k.x + k.w + 34 * px, alt = k.y + k.h; dc.fillStyle = '#fff'; dc.fillRect(X, alt - b1, 2 * px, b1); dc.fillRect(X - 6 * px, alt - b1, 14 * px, 2 * px); dc.fillRect(X - 6 * px, alt - 2 * px, 14 * px, 2 * px);
    dc.font = `${16 * px}px Jost`; dc.fillText('1,75 m', X + 12 * px, alt - b1 / 2); dc.font = `${13 * px}px Jost`; dc.fillText('insan', X + 12 * px, alt - b1 / 2 + 18 * px); dc.fillText('boyu', X + 12 * px, alt - b1 / 2 + 34 * px);
  }
  const o = olcu(), say = virgul; M.parca = k.n * k.s; $('#m-parca').textContent = `${M.parca} parça, her biri ${say(o.en / k.n)} × ${say(o.boy / k.s)} m.`; $('#m-m2').textContent = virgul(o.en * o.boy) + ' m² net';
}
let tut = null;
function it(dx, dy) { const k = kesit(); if (!k.m) return; M.x = sinir(M.x - dx * k.q / Math.max(1, k.m.naturalWidth - k.kw), 0, 1); M.y = sinir(M.y - dy * k.q / Math.max(1, k.m.naturalHeight - k.kh), 0, 1); duvarCiz(); }
duvar.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') e.preventDefault(); duvar.focus({ preventScroll: true }); const r = duvar.getBoundingClientRect(), k = kesit(), p = duvar.width / r.width, c = Math.floor(((e.clientX - r.left) * p - k.x) / k.pw), s = Math.floor(((e.clientY - r.top) * p - k.y) / k.ph); tut = { x: e.clientX, y: e.clientY, p, ax: M.a !== 'tek' && Math.abs(c) % 2 ? -1 : 1, ay: M.a === 'dort' && Math.abs(s) % 2 ? -1 : 1 }; duvar.setPointerCapture(e.pointerId); });
duvar.addEventListener('pointermove', e => { if (!tut) return; it((e.clientX - tut.x) * tut.p * tut.ax, (e.clientY - tut.y) * tut.p * tut.ay); tut.x = e.clientX; tut.y = e.clientY; });
['pointerup', 'pointercancel'].forEach(o => duvar.addEventListener(o, () => { tut = null; }));
duvar.addEventListener('keydown', e => { const y = { ArrowLeft: [30, 0], ArrowRight: [-30, 0], ArrowUp: [0, 30], ArrowDown: [0, -30] }[e.key]; if (y) { e.preventDefault(); it(...y); } });
['#m-en', '#m-boy'].forEach(i => { $(i).addEventListener('input', duvarCiz); $(i).addEventListener('change', () => { const o = olcu(); $('#m-en').value = virgul(o.en); $('#m-boy').value = virgul(o.boy); duvarCiz(); }); });
$('#m-ekle').addEventListener('click', () => { const o = olcu(); ekle({ id: 'duvar', d: 'marble', m: `${M.tas.ad}, ${AC[M.a]}, ${M.parca} parça, ${o.en.toLocaleString('tr-TR')} × ${o.boy.toLocaleString('tr-TR')} m (${(Math.round(o.en * o.boy * 100) / 100).toLocaleString('tr-TR')} m² net)`, r: `foto/tas-${M.tas.k}.webp`, t: M.tas.k }); masaTas(); });

/* ---------- concept ---------- */
function saat() { $('#oda-gece').style.opacity = Number($('#saat').value) / 100; }
$('#saat').addEventListener('input', saat);
const ORN = [
  { k: 'ahsap-ceviz', ad: 'Ceviz', x: 3, y: 9, w: 29, o: 1.5, a: -5, t: [3, 5, 50] }, { k: 'doku-keten', ad: 'Keten', x: 28, y: 5, w: 20, o: 1.1, a: 4, t: [50, 8, 44] },
  { k: 'doku-terrazzo', ad: 'Terrazzo', x: 37, y: 42, w: 26, o: 1.6, a: -3, t: [50, 46, 46] }, { k: 'doku-metal', ad: 'Pirinç rengi metal', x: 56, y: 8, w: 19, o: 1, a: 6, t: [6, 40, 40] },
  { k: 'ahsap-fume', ad: 'Füme meşe', x: 71, y: 33, w: 25, o: 1.45, a: -6, t: [46, 72, 46] }];
const tabla = $('#c-tabla'); let ust = 5;
function ornek(v) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ornek'; b.dataset.k = v.k; b.setAttribute('aria-label', v.ad + ' örneği. Ok tuşlarıyla taşıyın.');
  b.innerHTML = `<span>${v.ad}</span>`; Object.assign(b.style, { left: v.x + '%', top: v.y + '%', width: `calc(${v.w}*var(--u))`, aspectRatio: v.o, rotate: v.a + 'deg', backgroundImage: `url(${V}${kucuk('foto/' + v.k + '.webp')})` });
  let t = null; const koy = (x, y) => { b.style.left = sinir(x, -8, 100 - v.w + 8) + '%'; b.style.top = sinir(y, -8, 82) + '%'; };
  b.addEventListener('pointerdown', e => { t = { x: e.clientX, y: e.clientY, l: parseFloat(b.style.left), u: parseFloat(b.style.top) }; b.setPointerCapture(e.pointerId); b.style.zIndex = ++ust; });
  b.addEventListener('pointermove', e => { if (t) koy(t.l + (e.clientX - t.x) / tabla.clientWidth * 100, t.u + (e.clientY - t.y) / tabla.clientHeight * 100); });
  ['pointerup', 'pointercancel'].forEach(o => b.addEventListener(o, () => { t = null; }));
  b.addEventListener('keydown', e => { const y = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (y) { e.preventDefault(); b.style.zIndex = ++ust; koy(parseFloat(b.style.left) + y[0], parseFloat(b.style.top) + y[1]); } });
  tabla.append(b); return b;
}
function masaKur() { if (!$('.ornek', tabla)) ORN.forEach(v => ornek(dar.matches ? { ...v, x: v.t[0], y: v.t[1], w: v.t[2] } : { ...v, x: topla(v.x) })); masaTas(); }
function topla(x) { const u = Math.min(innerWidth / 100, (innerHeight - 410) / 31); return 50 + (x - 50) * u / (innerWidth / 100); }
function masaTas() {
  if (!$('.ornek', tabla)) return;
  const d = liste.find(x => x.id === 'duvar'), k = d && d.t; barEsle(); const eski = $('.ornek[data-tas]', tabla);
  if (eski && eski.dataset.tas !== k) eski.remove();
  if (k && !(eski && eski.dataset.tas === k)) { const t = TAS.find(x => x.k === k), b = ornek({ k: 'tas-' + k, ad: 'Seçtiğiniz taş', x: dar.matches ? 8 : topla(13), y: dar.matches ? 69 : 45, w: dar.matches ? 36 : 19, o: 1.15, a: -8 }); b.dataset.tas = t.k; b.style.zIndex = ++ust; }
  $('#c-secili').textContent = k ? `Masada ceviz, keten, terrazzo, metal, füme meşe ve Lagomarble’dan ${TAS.find(x => x.k === k).ad.toLocaleLowerCase('tr')} var.` : 'Masada ceviz, keten, terrazzo, metal ve füme meşe var.';
}
$('#c-ekle').addEventListener('click', () => { const d = liste.find(x => x.id === 'duvar'); ekle({ id: 'masa', d: 'concept', m: 'Malzeme masası: ceviz, keten, terrazzo, metal, füme meşe' + (d && d.t ? ' ve ' + TAS.find(x => x.k === d.t).ad.toLocaleLowerCase('tr') : ''), r: 'foto/ahsap-ceviz.webp' }); });

/* ---------- concept: mekân kararları ---------- */
const MEKAN = {
  kafe: { ad: 'Kafe', g: 'mekan-kafe2', soru: 'Bir kafede', kapsam: 'bar ve servis akışı, oturma düzeni, ışık, ses, menü ve tabela alanı.', n: [
    [75, 57, 'Bar mekânın yüzü olur', 'Yeşil karo barın iki yüzünü de sarar, mekân uzaktan tanınır.', 'karo kaplı bar'], [20, 38, 'Kahve göz önünde hazırlanır', 'Makine ve öğütücüler yan yana durur, barista az yürür.', 'açık kahve istasyonu'],
    [37, 68, 'Barın önü de satar', 'Gömme raflar paket kahveyi sıradaki müşterinin göz önüne getirir.', 'barda gömme raf'], [40, 10, 'Raf ışıkla öne çıkar', 'Aydınlatılan raf şişeleri sergiler, arka duvara derinlik verir.', 'ışıklı arka raf']] },
  ofis: { ad: 'Ofis', g: 'mekan-ofis', soru: 'Bir ofiste', kapsam: 'çalışma düzeni, toplantı ve bekleme alanı, ses, kablo yolları ve kurum kimliği.', n: [
    [49, 76, 'Zemin yolu çizer', 'Ahşap bant ana yürüyüş yolunu çalışma alanlarından ayırır.', 'zeminde yürüme yolu'], [81, 30, 'Cam böler, ışık geçer', 'Siyah çerçeveli cam bölme alanı ayırır, gün ışığını kesmez.', 'cam bölme'],
    [72, 64, 'Masalar yan yana çalışır', 'Masalar ana yolun iki yanına yerleşir, herkes yola kolay ulaşır.', 'gruplu çalışma masaları'], [94, 29, 'Işık masaya yaklaşır', 'Çizgisel lamba, yüksek tavanın altında çalışma yüzeyine iner.', 'masa üstü çizgisel ışık']] },
  ev: { ad: 'Ev', g: 'mekan-ev', soru: 'Bir evde', kapsam: 'yerleşim, mutfak, banyo, depolama, mobilya, aydınlatma ve dekorasyon.', n: [
    [57, 56, 'Ada iki alanı ayırır', 'Mutfak ile yemek alanı duvar örmeden ayrılır, ada ek oturma yeri olur.', 'mutfak adası'], [80, 78, 'Zemin mutfağı çizer', 'Desenli karo, mutfağı ahşap zeminin içinde ayrı bir bölüme dönüştürür.', 'desenli mutfak zemini'],
    [59, 29, 'Işık adaya iner', 'Farklı yükseklikteki üç sarkıt, çalışma yüzeyini vurgular.', 'ada üstü sarkıtlar'], [29, 44, 'Doku odayı ısıtır', 'Tuğla yüzey ve duvar lambaları yemek köşesine ayrı bir hava verir.', 'tuğla duvar ve duvar lambası']] },
  restoran: { ad: 'Restoran', g: 'mekan-restoran', soru: 'Bir restoranda', kapsam: 'mutfak ve servis yolu, masa düzeni, bar, ışık, ses ve dış alan bağlantısı.', n: [
    [36, 8, 'Tavan düzene girer', 'Kıvrılan çizgi ışık, açıkta kalan tesisatı tasarımın parçası yapar.', 'kıvrılan çizgi ışık'], [51, 41, 'Lamba köşe kurar', 'Ayaklı lamba büyük salonda daha küçük, sakin bir alan yaratır.', 'ayaklı lambalı köşe'],
    [70, 48, 'Bahçe içeri girer', 'Boydan camın önü açık bırakılır, oturanlar yeşili görür.', 'bahçeye açılan cam'], [46, 84, 'Masa ayrıntıyı taşır', 'Açık renk taş yüzey, koyu koltukların arasında öne çıkar. Taşı Lagomarble’da seçebilirsiniz.', 'taş yüzeyli masa']] }
};
let mekan = 'kafe', karar = 0; const istek = {};
liste.filter(x => x.id.startsWith('mekan-') && Array.isArray(x.s)).forEach(x => { istek[x.id.slice(6)] = x.s; });
const sahne = $('#c-sahne'), noktalar = $('#c-noktalar');
Object.keys(MEKAN).forEach(m => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.m = m; b.textContent = MEKAN[m].ad; b.addEventListener('click', () => mekanSec(m)); $('#c-turler').append(b);
});
function mekanSec(m) {
  const onceki = $('img.acik', sahne); mekan = m; karar = 0;
  $$('#c-turler button').forEach(b => b.setAttribute('aria-checked', b.dataset.m === m));
  let im = $(`img[data-m=${m}]`, sahne);
  if (!im) { im = new Image(); im.dataset.m = m; im.alt = MEKAN[m].ad + ' iç mekânı: ' + MEKAN[m].n.map(x => x[4]).join(', '); im.onload = () => { void im.offsetWidth; if (mekan === m) mekanAc(im); }; sahne.prepend(im); im.src = V + sec(`foto/${MEKAN[m].g}.webp`, dar.matches ? 1 : .67); }
  else if (im !== onceki) mekanAc(im);
  $('#c-kapsam').textContent = MEKAN[m].soru + ' neleri tasarlarız: ' + MEKAN[m].kapsam;
  noktalar.innerHTML = '';
  MEKAN[m].n.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nokta'; b.setAttribute('aria-label', n[2]); b.addEventListener('click', () => kararSec(i)); noktalar.append(b); });
  kararSec(0); noktaYeri(); istekCiz();
}
function istekCiz() { const s = istek[mekan] || []; $$('.nokta', noktalar).forEach((b, i) => b.classList.toggle('secti', s.includes(i))); const v = s.includes(karar); $('#c-iste').setAttribute('aria-pressed', v); $('#c-iste').textContent = v ? 'Bu detayı seçtiniz, kaldırmak için dokunun' : 'Bu detay benim mekânımda da olsun'; $('#c-mekan-ekle').textContent = s.length ? 'Seçtiğiniz detaylar dosyanızda' : 'Mekânın tamamını dosyama ekle'; }
$('#c-iste').addEventListener('click', () => { const s = istek[mekan] = istek[mekan] || [], i = s.indexOf(karar); i < 0 ? s.push(karar) : s.splice(i, 1); if (s.length) mekanYaz(); else { cikar('mekan-' + mekan, true); ciz(); bildir('Seçimi kaldırdınız.'); } istekCiz(); });
function mekanAc(im) { $$('img', sahne).forEach(x => { const a = x.classList.contains('acik'); x.classList.toggle('onceki', a && x !== im); x.classList.remove('acik'); }); void im.offsetWidth; im.classList.add('acik'); noktaYeri(); }
function kararSec(i) { karar = i; const n = MEKAN[mekan].n[i]; $$('.nokta', noktalar).forEach((b, x) => b.setAttribute('aria-pressed', x === i)); $('#c-karar').innerHTML = `<b>${n[2]}</b>${n[3]}`; istekCiz(); sahne.style.setProperty('--nx', (parseFloat($$('.nokta', noktalar)[i].style.left) || sahne.clientWidth / 2) + 'px'); sahne.style.setProperty('--ny', (parseFloat($$('.nokta', noktalar)[i].style.top) || sahne.clientHeight / 2) + 'px'); }
function noktaYeri() { /* nokta, fotoğrafın kırpılan hâlinde de aynı eşyanın üstünde kalır */
  const im = $(`img[data-m=${mekan}]`, sahne), W = sahne.clientWidth, H = sahne.clientHeight; if (!im || !im.naturalWidth || !W) return;
  const o = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * o, h = im.naturalHeight * o;
  $$('.nokta', noktalar).forEach((b, i) => { const n = MEKAN[mekan].n[i]; b.style.left = sinir((W - w) / 2 + w * n[0] / 100, 28, W - 28) + 'px'; b.style.top = sinir((H - h) / 2 + h * n[1] / 100, 28, H - 28) + 'px'; });
}
function mekanYaz() {
  const s = [...(istek[mekan] || [])].sort(), ad = MEKAN[mekan].ad;
  ekle({ id: 'mekan-' + mekan, d: 'concept', m: ad + ' iç mimarisi' + (s.length ? ': ' + s.map(i => MEKAN[mekan].n[i][4]).join(', ') : ', baştan sona'), r: `foto/${MEKAN[mekan].g}.webp`, s });
}
$('#c-mekan-ekle').addEventListener('click', mekanYaz);

/* ---------- concept: 3B mekân, barın taşı Lagomarble seçimine bağlı ---------- */
let barTas = 'yesil', barMarble = null;
try { const x = JSON.parse(depoAl('lagom-bar') || '{}'); if (TAS.some(t => t.k === x.t)) { barTas = x.t; barMarble = x.m || null; } } catch (e) { /* kayıt yoksa yeşil taşla açılır */ }
TAS.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = t.k; b.setAttribute('aria-label', t.ad); b.title = t.ad; b.style.backgroundImage = `url(${V}foto/plan-tas-${t.k}.webp)`; b.addEventListener('click', () => barSec(t.k)); $('#c-taslar').append(b); });
const duvarTasi = () => { const x = liste.find(y => y.id === 'duvar'); return x ? x.t : null; };
function barSec(k) {
  barTas = k; depoKoy('lagom-bar', JSON.stringify({ t: barTas, m: barMarble }));
  $$('#c-taslar button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === k));
  const gun = V + sec(`foto/kafe-${k}-gun.webp`), gece = V + sec(`foto/kafe-${k}-gece.webp`); if ($('#oda-gun').getAttribute('src') !== gun) { $('#oda-gun').src = $('#plan-3b').src = gun; $('#oda-gece').src = gece; } $('#plan-tas').setAttribute('href', `${V}foto/plan-tas-${k}.webp`);
  const ad = TAS.find(x => x.k === k).ad.toLocaleLowerCase('tr'); $('#oda-gun').alt = `Plandaki kafenin gündüz 3B görseli, barda ${ad}`; $('#oda-gece').alt = `Plandaki kafenin gece 3B görseli, barda ${ad}`;
  barYaz();
}
function barYaz() {
  const ad = TAS.find(x => x.k === barTas).ad.toLocaleLowerCase('tr'), bizim = duvarTasi() === barTas, v = liste.find(x => x.id === 'bar');
  $('#isik-not').textContent = bizim ? `Barda, Lagomarble’da seçtiğiniz taş var: ${ad}.` : `Plandaki kafe, yapılmadan önce böyle görünür. Barda şimdi ${ad} var; değiştirin ya da Lagomarble’da kendi taşınızı seçin.`;
  $('#plan-not').textContent = 'Örnek plan: 12 × 7,5 m, 90 m² kafe. ' + (bizim ? 'Barda Lagomarble’da seçtiğiniz taş var.' : '');
  $('#c-tas-ekle').textContent = !v ? 'Bar taşını dosyama ekle' : v.t === barTas ? 'Bar taşı dosyanızda' : 'Dosyamdaki bar taşını güncelle';
}
/* Lagomarble'da yeni bir taş eklenince bar ona geçer; aynı taş Concept'te yapılan seçimin üstüne yazmaz */
function barEsle() { const t = duvarTasi(); if (t && t !== barMarble) { barMarble = t; barSec(t); } else { if (!t) barMarble = null; barSec(barTas); } }
$('#c-tas-ekle').addEventListener('click', () => { const t = TAS.find(x => x.k === barTas); ekle({ id: 'bar', d: 'concept', m: 'Kafe barı: ' + t.ad.toLocaleLowerCase('tr'), r: `foto/tas-${t.k}.webp`, t: t.k }); barYaz(); });
barSec(barTas);

/* ---------- energy: iskân takvimi (onaylı yol haritasındaki örnek gün sayıları) ---------- */
/* Her adımın üstündeki etiket, sayfadaki "Nasıl ilerliyoruz?" şeridinin aşamasıdır (03 İzin, 04 Kurulum, 05 Kabul); son iki adım binanın kendi belgeleridir. */
const ADIM = [[270, 'Dağıtım şirketi başvurusu', '03 İzin'], [180, 'Onaylar', '03 İzin'], [90, 'Çatıda kurulum', '04 Kurulum'], [30, 'Sistemin kabulü', '05 Kabul'], [15, 'Enerji kimlik belgesi', 'Bina'], [0, 'İskân', 'Bina']];
const GUN = 864e5, iskan = $('#iskan');
const gunBasi = t => new Date(t.getFullYear(), t.getMonth(), t.getDate());
const iso = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const ekGun = (t, n) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + n);
const bugun = gunBasi(new Date()); iskan.min = iso(ekGun(bugun, 1)); iskan.max = iso(ekGun(bugun, 1825)); iskan.value = iso(ekGun(bugun, 420));
let takvimOzet = '';
function takvim() {
  const [y, a, g] = iskan.value.split('-').map(Number); if (!y || !a || !g) return; const hedef = new Date(y, a - 1, g), kalan = Math.round((hedef - bugun) / GUN); if (kalan < 1 || kalan > 1825) return;
  const l = $('#e-adim'); l.innerHTML = '';
  ADIM.forEach(([n, ad, evre], i) => {
    const t = ekGun(hedef, -n), gecti = t < bugun, li = document.createElement('li'); if (i === 0) li.className = gecti ? 'dikkat' : 'sirada'; else if (gecti) li.className = 'gecti';
    li.innerHTML = `<small class="e-evre">${evre}</small><time datetime="${iso(t)}">${tarihYaz(t)}</time>${ad}${gecti ? '<em>Örnek takvimde günü geçti</em>' : ''}`; l.append(li);
  });
  const ilk = ekGun(hedef, -270), f = Math.round((ilk - bugun) / GUN);
  /* "En geç ... gün içinde": sayı, başvurunun başlaması gereken son güne kalan gündür. */
  const yaz3 = (u, b, y) => { $('#e-gunust').textContent = u; $('#e-gun').textContent = b; $('#e-gunyazi').textContent = y; };
  if (f > 0) yaz3('En geç', f, 'gün içinde dağıtım şirketi başvurusunu başlatmalısınız.');
  else if (f === 0) yaz3('', 'Bugün', 'dağıtım şirketi başvurusunu başlatmalısınız.');
  else yaz3('İskâna', kalan, 'gün var. Örnek takvimde başvuru günü geçti; başvuru yapılmadıysa takvimi birlikte yeniden kuralım.');
  $('#e-once').textContent = f >= 0 ? 'Başvurudan önce keşif ve proje gerekir; bizi bu tarihten önce arayın.' : 'Başvurudan önce keşif ve proje gerekir; takvimi kurmak için bizi hemen arayın.';
  $('#e-ilk').textContent = f >= 0 ? `Örnek takvime göre başvuru için son gün: ${tarihYaz(ilk).replace(/ /g, " ")}.` : 'Örnek takvimde başvuru günü geçti. Başvuru yapılmadıysa takvim yeniden kurulur.';
  takvimOzet = `İskân hedefi ${tarihYaz(hedef)}; başvuru için son gün (örnek takvim) ${tarihYaz(ilk)}`;
}
const yazi = $('#iskan-yazi'), noktali = t => `${String(t.getDate()).padStart(2, '0')}.${String(t.getMonth() + 1).padStart(2, '0')}.${t.getFullYear()}`, isoDan = v => { const [y, a, g] = v.split('-').map(Number); return new Date(y, a - 1, g); };
/* Tarih her tarayıcıda GG.AA.YYYY görünür: yazı kutusu gösterir, gizli tarih alanı yalnız takvim penceresini açar. */
const yaziTarih = () => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(yazi.value); if (!m) return null; const t = new Date(+m[3], m[2] - 1, +m[1]), k = Math.round((t - bugun) / GUN); return t.getDate() === +m[1] && t.getMonth() === m[2] - 1 && k >= 1 && k <= 1825 ? t : null; };
yazi.value = noktali(isoDan(iskan.value));
yazi.addEventListener('input', () => {
  const r = yazi.value.replace(/\D/g, '').slice(0, 8), v = r.slice(0, 2) + (r.length > 2 ? '.' + r.slice(2, 4) : '') + (r.length > 4 ? '.' + r.slice(4) : '');
  if (v !== yazi.value) yazi.value = v;
  const t = yaziTarih(); if (t && iso(t) !== iskan.value) { iskan.value = iso(t); iskan.dispatchEvent(new Event('input')); }
});
yazi.addEventListener('change', () => { if (!yaziTarih()) { yazi.value = noktali(isoDan(iskan.value)); bildir('Tarihi GG.AA.YYYY biçiminde, yarından başlayarak beş yıl içinde yazın.'); } });
$('#iskan-ac').addEventListener('click', () => { try { iskan.showPicker(); } catch (e) { yazi.focus(); } });
iskan.addEventListener('input', () => { if (document.activeElement !== yazi) yazi.value = noktali(isoDan(iskan.value)); takvim(); const v = liste.find(x => x.id === 'takvim'); $('#e-ekle').textContent = v && v.m !== takvimOzet ? 'Dosyamdaki takvimi güncelle' : 'Takvimi dosyama ekle'; });
$('#e-ekle').addEventListener('click', () => { ekle({ id: 'takvim', d: 'energy', m: takvimOzet, r: 'foto/cati-apartman.webp' }); $('#e-ekle').textContent = 'Takvimi dosyama ekle'; });
takvim();
const KIM = [
  ['cati-site', 'Evinizin çatısına ve elektrik faturanıza bakarız; size uygun sistemi kurarız. Çatınız uygun değilse bunu da açıkça söyleriz.', ['Çatı GES kurulumu', 'Batarya', 'Araç şarj ünitesi', 'Bakım ve izleme']],
  ['enerji-bina', 'Apartman ve sitelerde ortak alanların (asansör, hidrofor, aydınlatma) tüketimine bakar, çatıya uygun sistemi kurarız.', ['Ortak alan GES', 'Araç şarj ünitesi', 'Bakım ve izleme']],
  ['cati-isletme', 'Fabrika ve depo çatınızın üretimini kendi tüketiminize göre planlarız. İzni, kurulumu ve izlemeyi birlikte yürütürüz.', ['Sanayi çatısı GES', 'Batarya', 'Bakım ve izleme']]];
const KIM_ALT = ['Kiremit çatılı evlerin üstünde güneş panelleri', 'Çatısı güneş panelli apartman', 'Fabrika çatısında güneş panelleri'];
const sekme = $$('.e-sekme button'), SN = sekme.length;
function kim(i, odak) {
  sekme.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  const yeni = i === 3; $('#e-icerik').hidden = yeni; $('#e-yeni').hidden = !yeni;
  if (!yeni) { $('#e-gor').src = V + sec(`foto/${KIM[i][0]}.webp`, dar.matches ? 1 : .67); $('#e-gor').alt = KIM_ALT[i]; $('#e-metin').textContent = KIM[i][1]; $('#e-uc').innerHTML = KIM[i][2].map(x => `<li>${x}</li>`).join(''); $('#e-icerik').setAttribute('aria-labelledby', 's' + i); }
  if (odak) sekme[i].focus();
}
sekme.forEach((b, i) => { b.addEventListener('click', () => kim(i)); b.addEventListener('keydown', e => { if (e.key === 'ArrowRight') kim((i + 1) % SN, true); if (e.key === 'ArrowLeft') kim((i + SN - 1) % SN, true); }); }); kim(0);
document.addEventListener('click', e => { if (e.target.closest('[data-yeni-bina]')) { kim(3); icinde('e-kim'); } });
if (location.hash === '#yeni-bina') { kim(3); setTimeout(() => icinde('e-kim'), 600); }

/* ---------- proje dosyası: dünyadan dünyaya taşınır ---------- */
const sakla = () => depoKoy('lagom-dosya', JSON.stringify(liste));
function ekle(x, sessiz) { const i = liste.findIndex(y => y.id === x.id); const yeni = i < 0; if (yeni) liste.push(x); else liste[i] = x; sakla(); ciz(); const b = $('.dosya-ac'); b.classList.remove('vur'); void b.offsetWidth; b.classList.add('vur'); if (!sessiz) bildir(yeni ? (liste.length === 1 ? 'Dosyanıza eklendi. Üstteki “Dosyam” düğmesinden görebilirsiniz.' : 'Dosyanıza eklendi.') : 'Dosyanızda güncellendi.'); }
function cikar(id, sessiz) { liste = liste.filter(x => x.id !== id); sakla(); if (id.startsWith('mekan-')) { delete istek[id.slice(6)]; if (simdi === 'concept') istekCiz(); } if (!sessiz) { ciz(); masaTas(); } }
function ciz() {
  $('#sayi').textContent = liste.length; $('.dosya-ac').classList.toggle('dolu-dosya', liste.length > 0); $('#dosya-bosalt').disabled = !liste.length; const pr = [proje.yapi, proje.sehir].filter(Boolean).join(', '); $('#dosya-proje').textContent = pr; $('#dosya-proje').hidden = !pr || !liste.length; $('#dosya-bos').hidden = liste.length > 0; $('#dosya-kopya').disabled = !liste.length;
  const k = $('#dosya-liste'); k.innerHTML = '';
  Object.keys(D).forEach(d => liste.filter(x => x.d === d).forEach(x => {
    const s = document.createElement('div'); s.className = 'kalem'; s.innerHTML = `<div class="kalem-r"></div><div><img src="${V}logo/${d}.svg" alt="${D[d].ad}"><p></p></div><button type="button">Çıkar</button>`;
    if (/^[\w\/-]+\.webp$/.test(x.r)) $('.kalem-r', s).style.backgroundImage = `url(${V}${kucuk(x.r)})`; $('p', s).textContent = x.m; $('button', s).setAttribute('aria-label', x.m + ' kalemini çıkar'); $('button', s).addEventListener('click', () => { cikar(x.id); $('#dosya-kapat').focus(); }); k.append(s);
  }));
}
const dosya = $('#dosya'), kesif = $('#kesif');
/* ---------- keşif formu ayarları: alıcı değişince yalnız "alici" satırı değişir ---------- */
const AYAR = {
  /* Talebin düşeceği adres; ekranda hiçbir yerde görünmez. Base64 yazılır: yeni adres için tarayıcı konsolunda btoa('adres@alan.com') sonucunu buraya koyun.
     FormSubmit ilk talepte adrese bir etkinleştirme e-postası yollar; onaylandıktan sonra verdiği gizli kod da doğrudan bu satıra yazılabilir. */
  alici: 'bWVyaGFiYUB2ZWx2ZWxla3JlYXRpZi5jb20=',
  servis: 'https://formsubmit.co/ajax/',
  tel: '0545 461 89 91', telUri: 'tel:+905454618991', wa: 'https://wa.me/905454618991'
};
const aliciAdres = () => /^[a-f0-9]{20,}$/i.test(AYAR.alici) ? AYAR.alici : atob(AYAR.alici);
let talep = null;
function dosyaAc(kesifMi, isSec) {
  if (proje.sehir && !kesif.elements.sehir.value) kesif.elements.sehir.value = proje.sehir;
  $$('[name=is]', kesif).forEach(x => { if (liste.some(y => y.d === x.value) || (kesifMi && simdi === x.value) || isSec === x.value) x.checked = true; }); ciz(); $('#dosya-durum').textContent = ''; $('#kesif-hata').textContent = ''; kesif.hidden = false; $('#kesif-son').hidden = true; $('#baski-tarih').textContent = tarihYaz(new Date()); if (!dosya.open) dosya.showModal(); dosya.scrollTop = 0; if (kesifMi) { kesif.scrollIntoView({ block: 'start' }); kesif.elements.ad.focus({ preventScroll: true }); } }
function kesifSon() { kesif.hidden = true; const s = $('#kesif-son'); s.hidden = false; s.focus(); s.scrollIntoView({ block: 'nearest' }); }
function kesifHata() {
  const h = $('#kesif-hata'), t = document.createElement('a'), w = document.createElement('a');
  t.href = AYAR.telUri; t.textContent = AYAR.tel + '’i'; w.href = AYAR.wa; w.target = '_blank'; w.rel = 'noopener'; w.textContent = 'WhatsApp’tan';
  h.textContent = ''; h.append('Gönderilemedi. Lütfen ', t, ' arayın ya da ', w, ' yazın.');
}
kesif.addEventListener('submit', e => {
  e.preventDefault();
  if (kesif.elements._honey.value) return; /* gizli alanı yalnız otomatik programlar doldurur */
  const g = [['ad', 'adınızı'], ['tel', 'telefonunuzu'], ['sehir', 'projenin şehrini']], eksik = [];
  g.forEach(([n, m]) => { const a = kesif.elements[n], v = a.value.trim(), bozuk = n === 'tel' ? v.replace(/[^0-9]/g, '').length < 10 : v.length < 2; a.setAttribute('aria-invalid', bozuk); if (bozuk) eksik.push([a, m]); });
  if (eksik.length) { $('#kesif-hata').textContent = eksik.length === 1 && eksik[0][0].name === 'tel' && eksik[0][0].value.trim() ? 'Telefon numarasını eksiksiz yazın.' : 'Lütfen ' + eksik.map(x => x[1]).join(', ').replace(/, ([^,]*)$/, ' ve $1') + ' yazın.'; eksik[0][0].focus(); return; }
  const onay = kesif.elements.kvkk; onay.setAttribute('aria-invalid', !onay.checked);
  if (!onay.checked) { $('#kesif-hata').textContent = 'Göndermek için KVKK Aydınlatma Metni’ni okuduğunuzu işaretleyin.'; onay.focus(); return; }
  $('#kesif-hata').textContent = '';
  const secilen = [...kesif.querySelectorAll('[name=is]:checked')].map(x => x.value), is = secilen.map(x => D[x] ? D[x].ad : x).join(', '), n = $('#dosya-not').value.trim(), pr = [proje.yapi, proje.sehir].filter(Boolean).join(', '), sec = Object.keys(D).flatMap(d => liste.filter(x => x.d === d).map(x => `${D[d].ad}: ${x.m}`)), al = v => kesif.elements[v].value.trim();
  talep = {
    _subject: 'Lagomata talep: ' + (is || 'Genel'), _template: 'table', _captcha: 'false', _honey: '',
    'Ad': al('ad'), 'Telefon': al('tel'), 'Şehir': al('sehir'), 'İstenen iş': is || 'Belirtilmedi',
    'Proje': pr || '-', 'Proje dosyası': sec.length ? sec.join(' | ') : 'Boş', 'Not': n || '-',
    'KVKK aydınlatma': 'Okudu', 'Sayfa': location.origin + location.pathname, 'Tarih': new Date().toLocaleString('tr-TR')
  };
  const d = $('#kesif-gonder'); d.disabled = true; d.textContent = 'Gönderiliyor';
  fetch(AYAR.servis + aliciAdres(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(talep) })
    .then(c => c.ok ? c.json() : Promise.reject(c.status))
    .then(c => { if (!(c && (c.success === true || c.success === 'true'))) throw new Error('red'); kesif.reset(); kesifSon(); })
    .catch(kesifHata)
    .finally(() => { d.disabled = false; d.textContent = 'Gönder'; });
});
kesif.elements.kvkk.addEventListener('change', e => { if (e.target.checked) { e.target.setAttribute('aria-invalid', 'false'); if (/KVKK/.test($('#kesif-hata').textContent)) $('#kesif-hata').textContent = ''; } });
$('#kesif-geri').addEventListener('click', () => dosya.close());
async function kopyala(m) { try { await navigator.clipboard.writeText(m); return true; } catch (e) { const t = document.createElement('textarea'); t.value = m; dosya.append(t); t.select(); const o = document.execCommand('copy'); t.remove(); return o; } }
$('#dosya-bosalt').addEventListener('click', () => { if (!liste.length) return; liste = []; Object.keys(istek).forEach(k => delete istek[k]); proje = {}; depoKoy('lagom-proje', '{}'); sakla(); ciz(); masaTas(); if (simdi === 'concept') istekCiz(); $('#dosya-durum').textContent = 'Dosyanız boşaltıldı.'; });
addEventListener('storage', e => { if (e.key !== 'lagom-dosya') return; try { const o = JSON.parse(e.newValue || '[]'); if (Array.isArray(o)) { liste = o.filter(x => x && D[x.d] && typeof x.m === 'string'); ciz(); } } catch (x) { /* bozuk kayıt yok sayılır */ } });
$('#dosya-kapat').addEventListener('click', () => dosya.close());
dosya.addEventListener('click', e => { if (e.target === dosya) dosya.close(); });
$('#dosya-kopya').addEventListener('click', async () => {
  const n = $('#dosya-not').value.trim(), pr = [proje.yapi, proje.sehir].filter(Boolean).join(', '), m = 'Proje dosyam' + (pr ? ': ' + pr : '') + '\n\n' + Object.keys(D).flatMap(d => liste.filter(x => x.d === d).map(x => `${D[d].ad}: ${x.m}`)).join('\n') + (n ? '\n\nNot: ' + n : '');
  const oldu = await kopyala(m);
  $('#dosya-durum').textContent = oldu ? 'Özet kopyalandı. İstediğiniz yere yapıştırabilirsiniz.' : 'Özet kopyalanamadı. Yazdır düğmesini kullanın.';
});
addEventListener('beforeprint', () => { const n = $('#dosya-not').value.trim(); $('#baski-not').textContent = n ? 'Not: ' + n : ''; });
$('#dosya-yazdir').addEventListener('click', () => print());
let bz = 0; function bildir(m) { const b = $('#bildirim'); b.textContent = m; b.classList.add('var'); clearTimeout(bz); bz = setTimeout(() => b.classList.remove('var'), 2600); }

/* ---------- başlangıç ---------- */
ciz(); const ilk = gecerli();
if (location.pathname !== YOL[ilk] || /^#\//.test(location.hash)) history.replaceState({ k: ilk }, '', YOL[ilk]);
if (ilk === 'ana' && govde.dataset.dunya === 'ana') {
  /* giriş hareketi kısa; ilk dokunuş, kaydırma ya da tuşta hemen biter */
  if (!azalt.matches) { const kilit = $('#kilit'), bitir = () => kilit.classList.remove('giris'); kilit.classList.add('giris'); ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scroll'].forEach(o => addEventListener(o, bitir, { once: true, passive: true })); setTimeout(bitir, 1200); }
  filmler(); kaydir();
}
else { degistir(ilk); if (ilk !== 'ana') sahneAc(ilk, false); }
document.fonts && document.fonts.ready.then(kaydir);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
/* "Dosyam" ne işe yarar: ilk ziyarette düğmenin altında birkaç saniye kısa açıklama */
/* Dosyam ipucu: ilk ziyarette bir kez. Telefonda açılış sloganını örtmesin diye slogan ekrandan çıkınca gösterilir. */
if (!depoAl('lagom-ipucu')) { const b = $('.dosya-ac'), soz = $('.acilis-soz'); if (b) {
  const goster = () => { b.classList.add('ipucu'); setTimeout(() => b.classList.remove('ipucu'), 5200); };
  if (soz && matchMedia('(max-width:760px)').matches) { const bak = () => { if (soz.getBoundingClientRect().bottom < 0) { removeEventListener('scroll', bak); goster(); } }; addEventListener('scroll', bak, { passive: true }); }
  else setTimeout(goster, 1500);
  depoKoy('lagom-ipucu', '1'); } }
})();
