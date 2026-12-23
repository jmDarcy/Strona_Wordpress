"""Strona O mnie: panel kart (tabela), silnik (wzorzec 2882), album (szczegóły + galeria + filmy)."""
import re,json,hashlib,sys
sys.argv=['x'];sys.path.insert(0,'/home/claude/live')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): import blocks as b
rd=lambda f:open('/home/claude/live/'+f,encoding='utf8').read()
css=b.scope(rd('deck.css'))+b.scope(rd('album.css'))+'@keyframes jmp-rozloz{from{opacity:0;transform:translateY(-40px) rotate(-3deg) scale(.94)}}\n.jmp-karty{display:none!important}'
silnik=b.html('<!-- SILNIK talii i albumu. Kart i zdjęć nie zmienia się tutaj, tylko na stronie O mnie: tabela "Karty" i galeria "Album". -->\n<style>'+css+'</style>\n<noscript><style>.jmp-karty{display:block!important}</style></noscript>\n<section class="jmp tl" lang="pl"><div class="sky" aria-hidden="true"><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">'+b.sky+'</svg></div><div class="in"><p class="kc">po godzinach</p><h2>Rzeczy, które mnie wciągają</h2><p class="ld">Talia moich pasji.</p>\n<div class="face"></div>\n<p class="wp">w przygotowaniu <span>– odwróć kartę</span></p>\n<div class="fany"></div></div></section>\n<script>\n'+rd('talia.js')+rd('ryciny.js')+rd('album.js')+'</script>')
esc=lambda s:s.replace('&','&amp;').replace('<','&lt;')
K=[('odkryta','Droga do aktuariusza','Egzaminy, postęp i kolejne etapy długiego projektu zawodowego.','dostępne','/droga-do-tytulu-aktuariusza/','schody','fioletowy'),
('odkryta','Cytaty','Zdania, do których wracam i które uważam za ważne.','notatnik','/cytaty/','cudzysłów','różowy'),
('odkryta','Ku wielojęzyczności','Języki, których się uczę, metody, które sprawdzam, i kolejne etapy drogi do poliglotyzmu.','dziennik','/ku-wielojezycznosci/','litery','lawendowy'),
('odkryta','Substack','Czasami piszę jakieś głupoty…','blog','https://substack.com/@jmdarcy','kartka','niebieski'),
('zakryta','Rankingi','Gry, filmy, książki, poezja i muzyka — subiektywnie, ale z uzasadnieniem.','w przygotowaniu','','podium','zielony'),
('zakryta','Pod powierzchnią','Ocean, nurkowanie, przyszłe wyprawy oraz poznawanie podwodnego świata.','w przygotowaniu','','fale','niebieski'),
('zakryta','Interaktywne światy','Gry przeglądarkowe, komputerowe, kampanie, prototypy, scenariusze i projektowanie mechanik.','laboratorium','','sześciany','zielony'),
('tajemnica','','karta jeszcze zakryta','','','','złoty'),
('zakryta','Atlas wspomnień','Mapa odwiedzonych miejsc, trasy i związane z nimi historie.','w przygotowaniu','','mapa','fioletowy'),
('zakryta','Visual theology','?????????','w przygotowaniu','','rozeta','złoty'),
('zakryta','YouTube','Opowieści dziwnej treści.','w przygotowaniu','','spirala','różowy')]
tab=lambda rows:'<!-- wp:table {"hasFixedLayout":false} -->\n<figure class="wp-block-table"><table><thead><tr>'+''.join(f'<th>{h}</th>' for h in('Karta','Tytuł','Opis','Napis','Link','Rysunek','Kolor'))+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{esc(c)}</td>' for c in r)+'</tr>' for r in rows)+'</tbody></table></figure>\n<!-- /wp:table -->'
par=lambda t,c='':(f'<!-- wp:paragraph {{"className":"{c}"}} -->\n<p class="{c}">' if c else '<!-- wp:paragraph -->\n<p>')+t+'</p>\n<!-- /wp:paragraph -->'
def panel(rows=K): return '<!-- wp:group {"metadata":{"name":"KARTY: tu dodajesz i zmieniasz"},"className":"jmp-karty","layout":{"type":"default"}} -->\n<div class="wp-block-group jmp-karty">'+'\n\n'.join(['<!-- wp:heading -->\n<h2 class="wp-block-heading">Rzeczy, które mnie wciągają</h2>\n<!-- /wp:heading -->',par('Talia moich pasji.','jmp-lead'),
 par('<strong>Panel kart</strong> (czytelnicy go nie widzą). Jeden wiersz = jedna karta. Nowa karta: kliknij wiersz, na pasku wybierz „Edytuj tabelę” i „Wstaw wiersz poniżej”.','jmp-pomoc'),
 par('<strong>Karta</strong>: odkryta, zakryta albo tajemnica. <strong>Link</strong>: adres strony (tylko odkryta). <strong>Rysunek</strong>: schody, cudzysłów, litery, kartka, podium, fale, sześciany, mapa, rozeta, spirala, adres własnego obrazka albo puste pole (karta dostanie własny wzór). <strong>Kolor</strong>: zielony, niebieski, fioletowy, różowy, złoty, lawendowy.','jmp-pomoc'),tab(rows)])+'</div>\n<!-- /wp:group -->'
ID={'cikolo_3':2130,'IMG_0032':2120,'zakynthos3':2128,'przy_tablicy':2520,'kaniu_kucharz':2133,'pikus_2':2282,'cikolo_1':2276,'kanicus_1':2124,'39036D8F-877E-474D-84AC-2F020E440A40':2119,'ribok_1':2734,'ribu_zabawka':2277,'kaniu_pyszczek':2278,'cikolo_2':2126,'pikus_1':2123,'ribok_2':2121,'yoda':2732}
FI={'pikus_spiewak.mp4':2275,'pikus_film.mp4':2122,'kaniu_film.mov':2129}
import glob
MED={m['id']:m for m in json.load(open(glob.glob('/tmp/claude-tool-results/*/toolu_01QPv*')[0]))['data']}
MIN={k:(b.U+'/wp-content/uploads/'+m['source_url'].split('uploads/')[1].rsplit('/',1)[0]+'/'+m['media_details']['sizes']['thumbnail']['file']) for k,m in MED.items() if isinstance(m['media_details'].get('sizes'),dict) and 'thumbnail' in m['media_details']['sizes']}
U=b.U+'/wp-content/uploads/';g='';v=''
for x in b.al:
    if not x: continue
    if len(x)==2: v+=f'\n\n<!-- wp:video {{"id":{FI[x[0].split("/")[-1]]}}} -->\n<figure class="wp-block-video"><video controls preload="none" src="{U+x[0]}"></video></figure>\n<!-- /wp:video -->';continue
    i=ID[x[0].split('/')[-1]];g+=('\n\n' if g else '')+f'<!-- wp:image {{"id":{i},"sizeSlug":"thumbnail","linkDestination":"media"}} -->\n<figure class="wp-block-image size-thumbnail"><a href="{U+x[0]+x[2]}"><img src="{MIN[i]}" alt="{x[5]}" class="wp-image-{i}"/></a></figure>\n<!-- /wp:image -->'
album='<!-- wp:details {"metadata":{"name":"ALBUM: tu dodajesz zdjęcia i filmy"},"className":"jmp ab"} -->\n<details class="wp-block-details jmp ab"><summary>Album</summary>'+par('<strong>Zdjęcia</strong>: kliknij galerię i „Dodaj”. <strong>Film</strong>: wstaw blok „Film” pod galerią. Tego tekstu czytelnicy nie widzą.','jmp-pomoc')+f'\n\n<!-- wp:gallery {{"columns":4,"imageCrop":false,"linkTo":"media","sizeSlug":"thumbnail"}} -->\n<figure class="wp-block-gallery has-nested-images columns-4">{g}</figure>\n<!-- /wp:gallery -->{v}</details>\n<!-- /wp:details -->'
usr=rd('586-uzytkownika-1212.html');i=usr.index('<!-- wp:block {"ref":2882} /-->')
def strona(rows=K): return usr[:i]+panel(rows)+'\n\n<!-- wp:block {"ref":2882} /-->\n\n'+album
if __name__=='__main__':
    for n,t in(('talia',silnik),('586',strona())):
        assert t.count('<!-- wp:')==t.count('<!-- /wp:')+len(re.findall(r'<!-- wp:[^\n]*/-->',t)) and '&&' not in t
        for m in re.finditer(r'<!-- wp:[a-z/-]+ (\{.*?\}) /?-->',t): json.loads(m[1])
        open(f'/home/claude/live/out/{n}.html','w',encoding='utf8').write(t);print(n,len(t.encode()),hashlib.sha256(t.encode()).hexdigest())
