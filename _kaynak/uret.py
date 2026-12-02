"""lagomata.com statik sayfa üretimi.

Kaynak: _kaynak/sablon.html (ortak kabuk), _kaynak/dunya/*.html (her sayfanın içeriği),
_kaynak/parca-dosya.html (proje dosyası ve form). Çıktı: /index.html, /<sayfa>/index.html,
/404.html, /sitemap.xml, /robots.txt, büyük görsellerin 800 ve 1600 px sürümleri, paylaşım görselleri.
Çalıştırma: python _kaynak/uret.py  (site klasörünün kökünden ya da herhangi bir yerden)
Orijinal fotoğraf dosyalarına dokunulmaz; küçük sürümler varlik/foto/800 ve varlik/foto/1600 altına yazılır.
"""
import hashlib, html, json, os, re, sys
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = os.path.join(KOK, '_kaynak')
SITE = 'https://www.lagomata.com'

SAYFA = {
    'ana': dict(yol='/', baslik='Lagomata · Denge Sanatı',
        aciklama='Lagomata İnşaat A.Ş.: Lagomata Projects, Lagomarble, Lago Concept ve Lagom Energy. Yapı, yüzey, iç mekân ve enerjide her işi doğru ölçüyle tasarlamak.',
        gorsel='video/ana.webp', gorsel_alt='Lagomata: Denge Sanatı', son='Projeniz tek dosyada dursun.'),
    'projects': dict(yol='/projects/', baslik='Lagomata Projects · Konut projeleri | Lagomata',
        aciklama='Villa, apartman ve site projeleri: proje geliştirme, tasarım yönetimi, yapım ve ince işler. Arsa sahipleri ve yatırımcılar için.',
        gorsel='foto/villa-aksam.webp', gorsel_alt='Akşam ışığında villa', son='Arsanızı konuşalım.'),
    'marble': dict(yol='/marble/', baslik='Lagomarble · Mermer taahhüt ve taş masa | Lagomata',
        aciklama='Müteahhit ve mimarlar için mermer taahhüt; yemek ve toplantı masası gibi butik taş ürünleri. Plakanızı kesilmeden önce ekranda deneyin.',
        gorsel='foto/kapi-marble.webp', gorsel_alt='Damarlı mermer plaka', son='Damarını siz seçin.'),
    'concept': dict(yol='/concept/', baslik='Lago Concept · İç mimari | Lagomata',
        aciklama='Kafe, restoran, ofis, ev ve villa için iç mimari: konsept, yerleşim, 3B görselleştirme, malzeme, aydınlatma ve özel mobilya.',
        gorsel='foto/mekan-kafe.webp', gorsel_alt='Sarkıt lambalı kafe iç mekânı', son='Mekânınızı anlatın.'),
    'energy': dict(yol='/energy/', baslik='Lagom Energy · Çatı GES ve güneş paneli kurulumu | Lagomata',
        aciklama='Villa, apartman, site ve fabrika çatılarına güneş enerjisi santrali (GES) ve güneş paneli kurulumu: keşif, proje, izin, kurulum, kabul ve izleme. Batarya ve araç şarj ünitesi.',
        gorsel='foto/cati-apartman.webp', gorsel_alt='Çatısı güneş panelli apartman', son='Çatınıza birlikte bakalım.'),
    'hakkimizda': dict(yol='/hakkimizda/', baslik='Hakkımızda | Lagomata',
        aciklama='Lagomata adı Lagom ve mata kökünden doğar: her işi doğru ölçüyle tasarlamak. Dört markamız, vizyonumuz ve misyonumuz.',
        gorsel='video/ana.webp', gorsel_alt='Lagomata: Denge Sanatı', son='Tanışalım.'),
}
SIRA = ['ana', 'projects', 'marble', 'concept', 'energy', 'hakkimizda']

# İletişim bilgileri: tek yer. Sayfalardaki {{tel}}, {{tel_uri}}, {{wa}}, {{adres}}, {{bolge}}, {{ikon_tel}}, {{ikon_wa}} buradan dolar.
ILET = dict(
    tel='0545 461 89 91', tel_uri='tel:+905454618991', wa='https://wa.me/905454618991',
    adres='Kaynarca, Pendik / İstanbul', bolge='Tüm Türkiye ve yurt dışında hizmet veriyoruz.',
    ikon_tel='<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    ikon_wa='<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41z"/></svg>',
)


def ilet(metin):
    return re.sub(r'\{\{(tel|tel_uri|wa|adres|bolge|ikon_tel|ikon_wa)\}\}', lambda m: ILET[m.group(1)], metin)


def oku(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return ilet(f.read())


def yaz(yol, metin):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    with open(yol, 'w', encoding='utf-8', newline='\n') as f:
        f.write(metin)


# 1) büyük görsellerin küçük sürümleri (orijinal yerinde kalır)
FOTO = os.path.join(KOK, 'varlik', 'foto')
# yalnız sitede kullanılan görseller (kullanılmayan dosyalar yerinde durur, küçük sürümü üretilmez)
METIN = ''.join(oku(K, 'dunya', d) for d in os.listdir(os.path.join(K, 'dunya'))) + oku(K, 'sablon.html') + oku(K, 'parca-dosya.html')     + re.sub(r"const BUYUK = new Set\(\[[^\]]*\]\);", '', oku(KOK, 'varlik', 'site.js')) + oku(KOK, 'varlik', 'site.css')
def kullaniliyor(ad):
    k = ad[:-5]
    return re.search(r'(?<![\w-])' + re.escape(k) + r'(?![\w-])', METIN) or re.match(r'(tas|plan-tas|kafe)-(beyaz|yesil|kuvarsit|traverten|gri)(-gun|-gece)?$', k)
BUYUK = []
for ad in sorted(os.listdir(FOTO)):
    if not ad.endswith('.webp') or not kullaniliyor(ad):
        continue
    kaynak = os.path.join(FOTO, ad)
    with Image.open(kaynak) as im:
        w, h = im.size
        if w <= 1600:
            continue
        BUYUK.append((ad, w))
        for hedef in (800, 1600):
            cikti = os.path.join(FOTO, str(hedef), ad)
            if os.path.exists(cikti) and os.path.getmtime(cikti) >= os.path.getmtime(kaynak):
                continue
            os.makedirs(os.path.dirname(cikti), exist_ok=True)
            k = im.convert('RGB').resize((hedef, round(h * hedef / w)), Image.LANCZOS)
            k.save(cikti, 'WEBP', quality=80, method=6)
GENIS = dict(BUYUK)

# 2) paylaşım görselleri (1200x630, sayfanın ana görselinden kırpılır)
for k, s in SAYFA.items():
    cikti = os.path.join(KOK, 'varlik', 'paylas', k + '.jpg')
    if os.path.exists(cikti):
        continue
    os.makedirs(os.path.dirname(cikti), exist_ok=True)
    with Image.open(os.path.join(KOK, 'varlik', s['gorsel'])) as im:
        im = im.convert('RGB'); w, h = im.size; o = max(1200 / w, 630 / h)
        im = im.resize((round(w * o), round(h * o)), Image.LANCZOS); w, h = im.size
        x, y = (w - 1200) // 2, (h - 630) // 2
        im.crop((x, y, x + 1200, y + 630)).save(cikti, 'JPEG', quality=84, optimize=True, progressive=True)

# 3) site.js içindeki büyük görsel listesi
JS = os.path.join(KOK, 'varlik', 'site.js')
js = oku(JS)
js = re.sub(r"const BUYUK = new Set\(\[[^\]]*\]\);", lambda m: 'const BUYUK = new Set(' + json.dumps([a for a, _ in BUYUK]) + ');', js, count=1)
meta = {k: {'baslik': s['baslik'], 'aciklama': s['aciklama'], 'url': SITE + s['yol'], 'gorsel': f'{SITE}/varlik/paylas/{k}.jpg'} for k, s in SAYFA.items()}
js = re.sub(r"const META = \{.*?\};\n", lambda m: 'const META = ' + json.dumps(meta, ensure_ascii=False) + ';\n', js, count=1, flags=re.S)
yaz(JS, js)
SURUM = hashlib.md5((oku(KOK, 'varlik', 'site.css') + js).encode('utf-8')).hexdigest()[:8]


def srcset(metin):
    """Büyük fotoğraflara 800/1600 sürümlerini srcset olarak ekler; data-sabit olanlar (JS ile değişenler) atlanır."""
    def degis(m):
        etiket = m.group(0)
        boy = re.search(r'\sdata-sizes="([^"]*)"', etiket)
        etiket = re.sub(r'\sdata-sizes="[^"]*"', '', etiket)
        if 'data-sabit' in etiket:
            return etiket.replace(' data-sabit', '')
        src = re.search(r'\ssrc="/varlik/foto/([\w-]+\.webp)"', etiket)
        if not src or src.group(1) not in GENIS or 'srcset=' in etiket:
            return etiket
        ad = src.group(1)
        ss = f'/varlik/foto/800/{ad} 800w, /varlik/foto/1600/{ad} 1600w, /varlik/foto/{ad} {GENIS[ad]}w'
        return etiket[:-1].rstrip('/') + f' srcset="{ss}" sizes="{boy.group(1) if boy else "100vw"}">'
    return re.sub(r'<img\b[^>]*>', degis, metin)


def gizle(main):
    return re.sub(r'(<main class="dunya" id="d-\w+")>', r'\1 hidden>', main, count=1)


sablon = oku(K, 'sablon.html')
parca = oku(K, 'parca-dosya.html').replace('{{surum}}', SURUM)
dunya = {k: srcset(oku(K, 'dunya', k + '.html')).strip() for k in SIRA}
SAG = ilet('<a class="ara" href="{{tel_uri}}" aria-label="Bizi arayın: {{tel}}">{{ikon_tel}}<span class="ara-no">{{tel}}</span></a>'
       '<a class="wa" href="{{wa}}" target="_blank" rel="noopener" aria-label="WhatsApp’tan yazın">{{ikon_wa}}</a>'
       '<button class="dosya-ac" type="button" data-dosya-ac data-ipucu="Seçtiklerinizi biriktirin, tek seferde gönderin."><span class="uz">Proje dosyam</span><span class="kis">Dosyam</span> '
       '<output id="sayi" aria-label="dosyadaki iş sayısı">0</output></button>'
       '<button class="kesif-ac" type="button" data-dosya-ac="kesif">Keşif iste</button>')
YONLENDIR = ("<script>(function(){var m=location.hash.match(/^#\\/(projects|marble|concept|energy|hakkimizda)\\b/);"
             "if(m)location.replace('/'+m[1]+'/');})();</script>\n")


def sayfa(k):
    s = SAYFA[k]
    sablonlar = '\n'.join(f'<template data-dunya="{d}">\n{gizle(dunya[d])}\n</template>' for d in SIRA if d != k)
    deger = {
        'baslik': html.escape(s['baslik']), 'aciklama': html.escape(s['aciklama']), 'url': SITE + s['yol'], 'ad': k,
        'gorsel_alt': html.escape(s['gorsel_alt']), 'surum': SURUM, 'bas_ek': YONLENDIR if k == 'ana' else '',
        'sag': SAG, 'icerik': dunya[k], 'sablonlar': sablonlar,
        'son_ust': f'<div class="son-ust"><h2 id="son-soz">{s["son"]}</h2><div class="son-dugmeler"><button class="dugme" type="button" data-dosya-ac="kesif">Keşif iste</button>' + ilet('<a class="dugme cizgi" href="{{tel_uri}}">{{ikon_tel}}Ara</a><a class="dugme cizgi" href="{{wa}}" target="_blank" rel="noopener">{{ikon_wa}}WhatsApp</a></div></div>'),
        'govde_son': parca,
    }
    return re.sub(r'\{\{(\w+)\}\}', lambda m: deger[m.group(1)], sablon)


for k in SIRA:
    yaz(os.path.join(KOK, 'index.html' if k == 'ana' else os.path.join(k, 'index.html')), sayfa(k))

# Ana sayfa önizlemeleri (patron A/B seçimi için): /onizleme-a/, /onizleme-b/. noindex, sitemap'te yok, menüden bağlanmaz.
# Mevcut ana sayfa (/) bunlardan etkilenmez. Seçim yapılınca kazanan dunya/ana.html'e taşınır, bu blok ve klasörler kalkar.
ONIZ = os.path.join(K, 'onizleme')
oniz_css = '<style>\n' + oku(ONIZ, 'onizleme.css') + '</style>\n'
for h, ad in (('a', 'A'), ('b', 'B')):
    icerik = oku(ONIZ, h + '.html').replace('{{acilis}}', oku(ONIZ, 'acilis.html').rstrip()).replace(
        '{{cumle}}', oku(ONIZ, 'cumle.html').rstrip().replace('{{cumle_baslik}}', 'cumle-baslik' if h == 'a' else 'gizli'))
    s = sayfa('ana').replace(dunya['ana'], srcset(icerik).strip(), 1)
    s = s.replace(f'<link rel="canonical" href="{SITE}/">', f'<link rel="canonical" href="{SITE}/onizleme-{h}/">')
    s = s.replace(f'<meta property="og:url" content="{SITE}/">', f'<meta property="og:url" content="{SITE}/onizleme-{h}/">')
    s = s.replace(YONLENDIR, oniz_css).replace('<title>', f'<title>Önizleme {ad} · ', 1)
    s = s.replace('<body data-dunya="ana">', f'<body data-dunya="ana" data-oniz="{h}">\n<div class="oniz-serit" role="note">Önizleme {ad} — ana sayfa önerisi</div>', 1)
    assert f'data-oniz="{h}"' in s and 'onizleme.css' not in s
    yaz(os.path.join(KOK, f'onizleme-{h}', 'index.html'), s)

# 404: ortak kabuk, betik yok; yalnız bağlantılar
yok = re.sub(r'\{\{(\w+)\}\}', lambda m: {
    'baslik': 'Sayfa bulunamadı | Lagomata', 'aciklama': 'Aradığınız sayfa bulunamadı.', 'url': SITE + '/404.html', 'ad': 'ana',
    'gorsel_alt': 'Lagomata: Denge Sanatı', 'surum': SURUM, 'bas_ek': YONLENDIR,
    'sag': '<a class="kesif-ac" href="/">Ana sayfa</a>',
    'icerik': ('<main class="dunya" id="d-yok"><section class="yok"><h1>Bu sayfa bulunamadı.</h1>'
               '<p>Adres değişmiş olabilir. Aşağıdaki sayfalardan devam edebilirsiniz.</p>'
               '<ul><li><a href="/">Ana sayfa</a></li><li><a href="/projects/">Lagomata Projects</a></li><li><a href="/marble/">Lagomarble</a></li>'
               '<li><a href="/concept/">Lago Concept</a></li><li><a href="/energy/">Lagom Energy</a></li><li><a href="/hakkimizda/">Hakkımızda</a></li></ul></section></main>'),
    'sablonlar': '', 'son_ust': '', 'govde_son': '',
}[m.group(1)], sablon).replace('<body data-dunya="ana">', '<body data-dunya="yok">')
yok = re.sub(r'<(?:link rel="canonical"|meta property="og:url")[^>]*404\.html">\n', '', yok)
yaz(os.path.join(KOK, '404.html'), yok)

# KVKK aydınlatma metni: ortak kabuk, betik yok (sayfa geçişi ve dosya penceresi gerekmez)
kv = re.sub(r'\{\{(\w+)\}\}', lambda m: {
    'baslik': 'KVKK Aydınlatma Metni | Lagomata', 'aciklama': 'Lagomata İnşaat A.Ş. kişisel verilerin korunması hakkında aydınlatma metni (6698 sayılı Kanun md. 10).',
    'url': SITE + '/kvkk/', 'ad': 'ana', 'gorsel_alt': 'Lagomata: Denge Sanatı', 'surum': SURUM, 'bas_ek': '',
    'sag': ilet('<a class="ara" href="{{tel_uri}}" aria-label="Bizi arayın: {{tel}}">{{ikon_tel}}<span class="ara-no">{{tel}}</span></a>'
                '<a class="wa" href="{{wa}}" target="_blank" rel="noopener" aria-label="WhatsApp’tan yazın">{{ikon_wa}}</a>') + '<a class="kesif-ac" href="/">Ana sayfa</a>',
    'icerik': oku(K, 'kvkk.html').strip(), 'sablonlar': '', 'son_ust': '', 'govde_son': '',
}[m.group(1)], sablon).replace('<body data-dunya="ana">', '<body data-dunya="kvkk">')
yaz(os.path.join(KOK, 'kvkk', 'index.html'), kv)

yaz(os.path.join(KOK, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{SITE}{y}</loc></url>\n' for y in [SAYFA[k]['yol'] for k in SIRA] + ['/kvkk/']) + '</urlset>\n')
yaz(os.path.join(KOK, 'robots.txt'), f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print('Tamam. Sürüm', SURUM, '· büyük görsel', len(BUYUK))
