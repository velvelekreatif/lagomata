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
        aciklama='Müteahhit ve mimarlar için mermer taahhüt; yemek ve toplantı masası gibi butik taş ürünleri. Plakanızı kesilmeden önce atölyede görün.',
        gorsel='foto/kapi-marble.webp', gorsel_alt='Damarlı mermer plaka', son='Damarını siz seçin.'),
    'concept': dict(yol='/concept/', baslik='Lago Concept · İç mimari | Lagomata',
        aciklama='Kafe, restoran, ofis, ev ve villa için iç mimari: konsept, yerleşim, 3B görselleştirme, malzeme, aydınlatma ve özel mobilya.',
        gorsel='foto/mekan-kafe.webp', gorsel_alt='Sarkıt lambalı kafe iç mekânı', son='Mekânınızı anlatın.'),
    'energy': dict(yol='/energy/', baslik='Lagom Energy · Çatı güneş enerjisi | Lagomata',
        aciklama='Konut, villa, site ve sanayi çatılarında güneş enerjisi; batarya, şarj ünitesi, bakım ve izleme. İskân gününüze göre örnek takvim.',
        gorsel='foto/cati-apartman.webp', gorsel_alt='Çatısı güneş panelli apartman', son='Çatınıza birlikte bakalım.'),
    'hakkimizda': dict(yol='/hakkimizda/', baslik='Hakkımızda | Lagomata',
        aciklama='Lagomata adı Lagom ve mata kökünden doğar: her işi doğru ölçüyle tasarlamak. Dört markamız, vizyonumuz ve misyonumuz.',
        gorsel='video/ana.webp', gorsel_alt='Lagomata: Denge Sanatı', son='Tanışalım.'),
}
SIRA = ['ana', 'projects', 'marble', 'concept', 'energy', 'hakkimizda']


def oku(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()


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
SAG = ('<button class="dosya-ac" type="button" data-dosya-ac><span class="uz">Proje dosyam</span><span class="kis">Dosyam</span> '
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
        'son_ust': f'<div class="son-ust"><h2 id="son-soz">{s["son"]}</h2><button class="dugme" type="button" data-dosya-ac="kesif">Keşif iste</button></div>',
        'govde_son': parca,
    }
    return re.sub(r'\{\{(\w+)\}\}', lambda m: deger[m.group(1)], sablon)


for k in SIRA:
    yaz(os.path.join(KOK, 'index.html' if k == 'ana' else os.path.join(k, 'index.html')), sayfa(k))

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

yaz(os.path.join(KOK, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{SITE}{SAYFA[k]["yol"]}</loc></url>\n' for k in SIRA) + '</urlset>\n')
yaz(os.path.join(KOK, 'robots.txt'), f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print('Tamam. Sürüm', SURUM, '· büyük görsel', len(BUYUK))
