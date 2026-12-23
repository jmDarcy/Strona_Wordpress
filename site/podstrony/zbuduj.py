import re,json,hashlib,sys
U='https://jakubmikolajczak.pl'
HT='html:has(.jmp-nav)';BD=HT+' body:not(#_):not(#_)';PC=BD+' .wp-block-post-content'
KH=':has(.jmp-nav):has(link[rel="canonical"]:is([href$="/o-mnie/"],[href$="/academic-projects/"]))';KU=PC.replace(':has(.jmp-nav)',KH);SF='html'+KH+' .wp-block-post-content';NN='html:has(.jmp-nav):not(:has(link[rel="canonical"][href$="/notatki/"]))';RS=PC.replace(':has(.jmp-nav)',':has(.jmp-nav):has(link[rel="canonical"][href$="/research/" i])')
def split(s):
    o=[];d=0;c=''
    for ch in s:
        if ch in'([':d+=1
        if ch in')]':d-=1
        if ch==','and d==0:o.append(c);c=''
        else:c+=ch
    return o+[c]
def scope(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);out=''
    for ln in css.split('\n'):
        ln=ln.strip()
        if not ln:continue
        if ln.startswith('@media') or ln=='}': out+=ln;continue
        m=re.match(r'^(.*?)\{(.*)\}$',ln);assert m,ln
        sel=[]
        for s in split(m[1]):
            s=s.strip()
            if s[0]=='%':s=HT+s[1:]
            elif s[0]=='&':s=BD+s[1:]
            elif s[0]=='$':s=KU+s[1:]
            elif s[0]=='?':s='html:has(.jmp-nav):has(link[rel="canonical"][href$="/research/" i]) .wp-block-post-content'+s[1:]
            elif s[0]=='~':s=NN+s[1:]
            elif s[0]=='+':s=SF+s[1:]
            elif s[0]=='^':s=RS+s[1:]
            elif re.match(r'(\.jmp)?\.(tl|ab)\b',s):s=re.sub(r'^(\.jmp)?\.(tl|ab)\b',r'.\2:not(#_#_#_)',s)
            else:s=PC+' '+s
            sel.append(s)
        dec=[]
        for d in re.split(r';(?![^(]*\))',m[2]):
            if not d:continue
            dec.append(d if d.startswith('--') or d.startswith('animation') or m[1][0] in '+?' else d+'!important')
        out+=','.join(sel)+'{'+';'.join(dec)+'}'
    assert out.count('{')==out.count('}');return out+'\n'
nbsp=lambda t:re.sub(r'(?<=[\s(>])([aiouwzAIOUWZ]) ','\\1\u00a0',t)
def merge(h):
    P=re.compile(r'<path d="([^"]*)"([^>]*)/>');out='';pos=0;cur=None
    for m in P.finditer(h):
        if h[pos:m.start()]=='' and cur and cur[1]==m[2] and 'fill' not in m[2]: cur[0]+=m[1]
        else:
            if cur: out+=f'<path d="{cur[0]}"{cur[1]}/>'
            out+=h[pos:m.start()];cur=[m[1],m[2]]
        pos=m.end()
    if cur: out+=f'<path d="{cur[0]}"{cur[1]}/>'
    return out+h[pos:]
svg=lambda n,vb='0 0 240 240':f'<svg data-rycina="{n}" viewBox="{vb}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>'
html=lambda s:'<!-- wp:html -->\n'+s.strip()+'\n<!-- /wp:html -->'
# ---------------- wzorzec 1: menu + styl
nav=[('/front_page/o-mnie/','About me'),('/front_page/research/','Research'),('/front_page/academic-projects/','Academic projects'),('/front_page/notatki/','Lecture notes'),('/front_page/cv/','CV'),('/front_page/contact/','Get in touch')]
menu=html('<!-- Wspólne menu i styl podstron. Zmiana tutaj zmienia wszystkie strony, na których jest ten wzorzec. -->\n<style>'+scope(open('shared.css',encoding='utf8').read())+'</style>\n<nav class="jmp jmp-nav" aria-label="Pages"><a href="/">← Home</a><div>\n'+'\n'.join(f'<a href="{h}">{l}</a>' for h,l in nav)+'\n</div></nav>\n<script>(function(){var p=location.pathname;document.querySelectorAll(".jmp-nav div a").forEach(function(a){if(a.getAttribute("href")===p)a.setAttribute("aria-current","page")})})();</script>')
# ---------------- wzorzec 2: talia
A=open('backup/586-About-me-(in-Polish)-2026-12-23.html',encoding='utf8').read()
sky=re.search(r'class="arcana__backdrop".*?<svg[^>]*>(<g class="bd-stars">.*?)<g class="bd-map"',A,re.S)[1]
sky=sky.replace('<g class="bd-stars">','<g>').replace('></circle>','/>').replace('></path>','/>').replace('></line>','/>').replace('="0.','=".')
sky=re.sub(r'<circle [^>]*r="\.[67]"[^>]*/>\s*','',sky)
G,B,V,R,Z,N='#8fc3a4','#86b3d1','#b59ad0','#d69ab3','#d6b779','#a5add9'
card=lambda c,a,t,f,ty:f'<span class="kf" style="--k:{c}"><span class="ty">{ty}</span><span class="ry">{svg(a)}</span><span class="tt">{t}</span><span class="fl">{nbsp(f)}</span></span>'
open_=[(U+'/droga-do-tytulu-aktuariusza/',V,'droga','Droga do aktuariusza','Egzaminy, postęp i kolejne etapy długiego projektu zawodowego.','dostępne'),
 ('/cytaty/',R,'cytaty','Cytaty','Zdania, do których wracam i które uważam za ważne.','notatnik'),
 ('/ku-wielojezycznosci/',N,'jezyki','Ku wielojęzyczności','Języki, których się uczę, metody, które sprawdzam, i kolejne etapy drogi do poliglotyzmu.','dziennik'),
 ('https://substack.com/@jmdarcy',B,'blog','Substack','Czasami piszę jakieś głupoty…','blog')]
hid=[(G,'rankingi','Rankingi','Gry, filmy, książki, poezja i muzyka — subiektywnie, ale z uzasadnieniem.','w przygotowaniu'),
 (B,'ocean','Pod powierzchnią','Ocean, nurkowanie, przyszłe wyprawy oraz poznawanie podwodnego świata.','w przygotowaniu'),
 (G,'swiaty','Interaktywne światy','Gry przeglądarkowe, komputerowe, kampanie, prototypy, scenariusze i projektowanie mechanik.','laboratorium'),None,
 (V,'atlas','Atlas wspomnień','Mapa odwiedzonych miejsc, trasy i związane z nimi historie.','w przygotowaniu'),
 (Z,'rozeta','Visual theology','?????????','w przygotowaniu'),(R,'film','YouTube','Opowieści dziwnej treści.','w przygotowaniu')]
back=lambda k:'<span class="kb" style="--k:#c9ab6a">'+svg('rewers','0 0 188 264')+'</span>'
d='<!-- Talia pasji. Karta odkryta = <a class="k" href="…">; karta zakryta = <button class="k">. Gdy strona karty powstanie, przenieś jej <span class="kf"> do działu "face" i dodaj odnośnik. -->\n<style>'+scope(open('deck.css',encoding='utf8').read())+'</style>\n<section class="jmp tl" lang="pl"><div class="sky" aria-hidden="true"><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">'+sky+'</svg></div><div class="in"><p class="kc">po godzinach</p><h2>Rzeczy, które mnie wciągają</h2><p class="ld">Talia moich pasji.</p>\n<div class="face">'
for u,*r in open_: d+=f'\n<a class="k" href="{u}"{" target=_blank rel=noopener" if "substack" in u else ""}>{card(*r)}</a>'
d+='\n</div>\n<p class="wp">w przygotowaniu <span>– odwróć kartę</span></p>\n<div class="fan">'
for i,h in enumerate(hid):
    f=card(*h) if h else f'<span class="kf" style="--k:{Z}"><span class="znak">?</span><span class="fl">karta jeszcze zakryta</span></span>'
    d+=f'\n<button class="k{"" if h else " n"}" type="button" aria-pressed="false" aria-label="{h[2]+" – w przygotowaniu" if h else "Karta jeszcze zakryta"}" style="--i:{i-3}"><span class="ob">{back(i)}{f}</span></button>'
d+='''
</div></div></section>
<script>
'''+open('ryciny.js',encoding='utf8').read()+'''</script>'''
talia=html(d)
# ---------------- album
W='/wp-content/uploads/'
al=[('2026/08/cikolo_3','-768x1024.jpg','.jpg',768,1024,'Border collie z bliska, uśmiechnięty'),('2026/08/IMG_0032','-1024x768.jpeg','-scaled.jpeg',1024,768,'Jakub przy motocyklu w garażu'),('2026/08/zakynthos3','-768x1268.jpg','.jpg',768,1268,'Jakub z gałązką w dłoni, Zakynthos'),('2026/10/przy_tablicy','-768x981.jpeg','-scaled.jpeg',768,981,'Jakub przy tablicy ze wzorem Blacka–Scholesa'),0,
 ('2026/08/kaniu_kucharz','-1024x682.jpg','.jpg',1024,682,'Owczarek belgijski w czapce kucharskiej gotuje makaron'),('2026/09/pikus_2','-768x874.jpg','.jpg',768,874,'Jakub ze szczeniakiem na kanapie'),('2026/09/pikus_spiewak.mp4','f3'),('2026/09/cikolo_1','-768x1024.jpg','.jpg',768,1024,'Border collie leży do góry łapami'),0,
 ('2026/08/kanicus_1','-768x1032.jpg','.jpg',768,1032,'Owczarek belgijski z zieloną piłką'),('2026/08/39036D8F-877E-474D-84AC-2F020E440A40','-768x576.png','.png',768,576,'Jakub na strzelnicy przy tarczy'),('2026/12/ribok_1','-768x1024.jpg','.jpg',768,1024,'Border collie z aportem w pysku'),('2026/09/ribu_zabawka','-768x1024.jpeg','.jpeg',768,1024,'Border collie w czerwonych zabawkach'),0,
 ('2026/09/kaniu_pyszczek','-576x1024.jpeg','.jpeg',576,1024,'Pysk owczarka belgijskiego oparty na dłoni'),('2026/08/cikolo_2','-768x1024.jpg','.jpg',768,1024,'Border collie na kanapie'),('2026/08/pikus_film.mp4','f2'),('2026/08/pikus_1','-768x1024.jpg','.jpg',768,1024,'Border collie śpi na łóżku'),('2026/08/ribok_2','-768x1024.jpg','.jpg',768,1024,'Border collie na kolanach'),('2026/12/yoda','-768x1024.jpeg','.jpeg',768,1024,'Border collie w kapturze z koca'),('2026/08/kaniu_film.mov','f1')]
FN={'f1':'Film: nos owczarka z bardzo bliska','f2':'Film: border collie na czarnym kocu','f3':'Film: border collie leży na podłodze'}
TM={'f1':5,'f2':1.5,'f3':1.5}
a='';n=0;ph=vi=0
for x in al:
    if not x: a+='<i class="br"></i>\n';continue
    if len(x)==2: vi+=1;a+=f'<button type="button" style="--r:.5625;--n:{n}" data-film="{W+x[0]}" aria-label="{FN[x[1]]}"><video muted playsinline preload="metadata" data-src="{W+x[0]}#t={TM[x[1]]}"></video><b></b></button>\n'
    else: ph+=1;a+=f'<button type="button" style="--r:{round(x[3]/x[4],3)};--n:{n}" data-full="{W+x[0]+x[2]}"><img loading="lazy" src="{W+x[0]+x[1]}" alt="{x[5]}" width="{x[3]}" height="{x[4]}"></button>\n'
    n+=1
assert (ph,vi)==(16,3)
css=scope(open('album.css',encoding='utf8').read())+'@keyframes jmp-rozloz{from{opacity:0;transform:translateY(-40px) rotate(-3deg) scale(.94)}}'
album=html(f'''<!-- Album. Nowe zdjęcie = nowy <button>: --r to szerokość podzielona przez wysokość, data-full to duży plik, src mniejszy. <i class="br"> kończy rząd na komputerze. -->
<style>{css}</style>
<section class="jmp ab" lang="pl"><details><summary><h2>Album</h2><small>{ph} zdjęć, {vi} filmy</small><span class="ro"></span></summary>
<div class="al">
{a}</div>
<button class="zl" type="button">Złóż album</button></details>
<dialog aria-label="Album"><img alt=""><video controls playsinline hidden></video><div><button type="button" data-d="-1">Poprzednie</button><button type="button" data-d="0">Zamknij</button><button type="button" data-d="1">Następne</button></div></dialog></section>
<script>(function(){{
var S=document.querySelector(".ab"),E=S.querySelector("details"),B=S.querySelectorAll(".al button"),D=S.querySelector("dialog"),I=D.querySelector("img"),V=D.querySelector("video"),n=0;
function show(i){{n=(i+B.length)%B.length;var b=B[n],f=b.getAttribute("data-film"),m=b.querySelector("img");V.pause();V.hidden=!f;I.hidden=!!f;if(f){{V.src=f;V.setAttribute("aria-label",b.getAttribute("aria-label"));var p=V.play();if(p)p.catch(function(){{}})}}else{{I.src=b.getAttribute("data-full");I.alt=m.alt}}}}
B.forEach(function(b,i){{b.addEventListener("click",function(){{show(i);D.showModal()}})}});
D.addEventListener("click",function(e){{var d=e.target.getAttribute("data-d");if(d==="0"||e.target===D)D.close();else if(d)show(n+Number(d))}});
D.addEventListener("keydown",function(e){{if(e.key==="ArrowRight")show(n+1);if(e.key==="ArrowLeft")show(n-1)}});
D.addEventListener("close",function(){{V.pause()}});
E.addEventListener("toggle",function(){{S.querySelectorAll("video[data-src]").forEach(function(v){{v.src=v.getAttribute("data-src");v.removeAttribute("data-src")}})}});
S.querySelector(".zl").addEventListener("click",function(){{E.open=false;E.querySelector("summary").focus({{preventScroll:true}});S.scrollIntoView({{block:"center"}})}});
}})();</script>''')
# ---------------- CV i kontakt
row=lambda u,t,tag,de,s,ac,l='':f'<a class="rw" href="{u}"{" target=_blank rel=noopener" if not u.startswith("/front") else ""}{f" lang={l}" if l else ""}><span class="rt">{t}{f"<em>{tag}</em>" if tag else ""}</span><span class="rd">{de}{f"<small>{s}</small>" if s else ""}</span><span class="ra">{ac}</span></a>\n'
sec=lambda name,body,c='':f'<section class="jmp-sc {c}">{f"<h2>{name}</h2>" if name else ""}<div>{body}</div></section>\n'
P=U+W+'2026/12/CV_'
cv=html('<!-- Rozmiary liter: zmień liczby poniżej (tekst, wstęp, nazwy dokumentów). -->\n<div class="jmp" lang="en" style="--tekst:17.5px; --wstep:29px; --nazwy:28px">\n'+sec('Choose a CV','<p class="lead">My background combines actuarial modelling, econometrics, quantitative risk analysis and applied machine learning. Below, you’ll find concise professional resumes alongside an extended professional CV and an academic CV.</p>\n<p>For an initial professional introduction, choose <b>Short EN</b> for international opportunities, <b>Short PL</b> for Polish-speaking contexts or <b>Short DE</b> for German-speaking contexts. Choose <b>Long EN</b> for more detail or <b>Academic CV</b> for research and academic opportunities.</p>','first')
+sec('Professional opportunities','\n'+row(P+'short_EN.pdf','Short EN','recommended','A concise professional resume for international applications. Key actuarial experience, education, projects and technical skills.','1 page','Open PDF')+row(P+'long_EN.pdf','Long EN','extended','A fuller overview of my experience, education and projects in insurance, financial risk, econometrics and data analysis.','2–3 pages','Open PDF'),'li')
+sec('Language and purpose','\n'+row(P+'short_PL.pdf','Short PL','','Zwięzłe CV zawodowe do rekrutacji i kontaktów biznesowych w polskojęzycznym środowisku.','1 strona','Otwórz PDF','pl')+row(P+'short_DE.pdf','Short DE','','Kompakter beruflicher Lebenslauf für Bewerbungen und berufliche Kontakte im deutschsprachigen Raum.','1 Seite','PDF öffnen','de')+row(P+'academic.pdf','Academic CV','academic','Research background, education, academic interests and selected quantitative projects.','','Open PDF'),'li')
+sec('','<p>All documents open in a new tab. If you have any questions or need a different format, visit the <a href="/front_page/contact/">Contact page</a>.</p>','end nh')+'</div>')
M='jakob.mikolajczak@gmail.com'
kon=html('<!-- Rozmiary liter: zmień liczby poniżej (tekst, hasło, adres e-mail, nazwy). -->\n<div class="jmp" lang="en" style="--tekst:17.5px; --haslo:58px; --adres:42px; --nazwy:28px">\n'+sec('','<h2 class="big">Let’s discuss your&nbsp;idea.</h2>\n<p>I welcome conversations about actuarial modelling, econometrics, quantitative risk and research. Get in touch if you see an opportunity to collaborate or would like to exchange ideas.</p>','first nh')
+sec('The quickest way to connect',f'<a class="ml" href="mailto:{M}">{M}</a>\n<p>Best for specific questions, collaboration proposals and messages that need a little more context.</p>\n<div class="bt"><a class="b1" href="mailto:{M}">Send a message</a><button type="button" data-email="{M}">Copy email address</button></div>')
+sec('A helpful starting point','<p>Include your topic, a brief overview and the next step you have in mind. If relevant, add a link to your project or research and mention any timeline. This helps me give you a focused, useful reply.</p>\n<p class="kw">actuarial modelling, econometrics, quantitative risk, insurance analytics, applied machine learning, research collaboration</p>')
+sec('Projects and documents','\n'+row('https://www.linkedin.com/in/jakub-miko%C5%82ajczak-913b5a1a1/','LinkedIn','','Connect for professional opportunities, recruitment and networking. Explore my experience and recent activity.','','View profile')+row('https://github.com/jmDarcy','GitHub','','Repositories covering insurance, risk, econometrics and data analysis.','','Explore repositories')+row('/front_page/cv/','CV','','Professional and academic versions tailored to different opportunities.','','Choose a document'),'li')
+'''</div>
<script>(function(){var b=document.querySelector("[data-email]");b.addEventListener("click",function(){var t=b.getAttribute("data-email");function ok(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy email address"},1800)}function no(){window.prompt("Copy the address:",t)}if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,no);else no()})})();</script>''')
# ---------------- Academic projects: bloki Kubio
Q=open('backup/2473-Academic-projects-2026-12-23.html',encoding='utf8').read();cnt=0
def fresh(x):
    def f(m):
        global cnt;cnt+=1;return '"hash":"Ap'+hashlib.sha1(str(cnt).encode()).hexdigest()[:8]+'"'
    return re.sub(r'"hash":"[^"]*"',f,x)
hb=re.search(r'(<!-- wp:kubio/heading [^\n]*-->)\nProjects\n(<!-- /wp:kubio/heading -->)\n\n',Q)
tb=list(re.finditer(r'(<!-- wp:kubio/text [^\n]*-->)\n(.*?)\n(<!-- /wp:kubio/text -->)',Q,re.S));assert len(tb)==10
bo=tb[1][1];new=Q
cl=lambda s:re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',s)).strip()
def blk(kind,size,ref,mob=None,level=None):
    t={"typography":{"size":{"value":size,"unit":"px"}},"textAlign":"left"}
    if mob: t["media"]={"mobile":{"typography":{"size":{"value":mob,"unit":"px"}}}}
    p={"level":level} if level else {"isLead":False,"dropCap":False}
    h=lambda x:hashlib.sha1((ref+x).encode()).hexdigest()[:8]
    return f'<!-- wp:kubio/{kind} '+json.dumps({"kubio":{"styleRef":"Jm"+h("s"),"hash":"Jm"+h("h"),"style":{"descendants":{"text":t}},"props":p}},separators=(",",":"))+' -->'
for k in range(0,10,2):
    t=cl(tb[k][2]);c,rest=re.split(r'<br\s*/?>',tb[k+1][2],maxsplit=1);body,kw,ln=re.split(r'<br\s*/?>\s*(?=<strong>\s*Keywords|Links)',rest)
    g=re.match(r'\((\w+)\)\s*(.*?),\s*(?:2026, )?(\w+ \d{4})$',cl(c));assert g
    L=[(u,cl(x)) for u,x in re.findall(r'<a href="([^"]*)"[^>]*>(.*?)</a>',ln) if cl(x)]
    txt=lambda s,z,n:blk('text',z,f'p{k}{n}')+'\n'+s+'\n<!-- /wp:kubio/text -->'
    parts=[txt(f'<strong>{g[3]}</strong><br>{g[2]}<br>{g[1]}',16,'a'),blk('heading',30,f'p{k}t',26,2)+'\n'+t+'\n'+hb[2],txt(cl(body),17,'b'),txt(re.sub('^Keywords ?: ?','',cl(kw)),16,'c'),txt(' '.join(f'<a href="{u}" target="_blank" rel="noreferrer noopener">{x.replace("_"," ")}</a>' for u,x in L),17,'d')]
    new=new.replace(Q[tb[k].start():tb[k+1].end()],'\n\n'.join(parts),1)
new=new.replace(hb[0],'',1)
M1,M2=sys.argv[1:3] if len(sys.argv)>2 else (2881,2882)
ref=lambda i:f'<!-- wp:block {{"ref":{i}}} /-->'
intro=A[:A.index('<!-- wp:html')].rstrip()+'\n<!-- /wp:kubio/column -->\n<!-- /wp:kubio/row -->\n<!-- /wp:kubio/section -->'
def lekki(m):
    global ni;ni+=1;kind=m[1];lev=3 if kind=='heading' else None
    return blk(kind,17,f'om{ni}',None,lev)
ni=0;intro=re.sub(r'<!-- wp:kubio/(heading|text) \{.*\} -->',lekki,intro)
RE=open('backup/615-Research-2026-12-23.html',encoding='utf8').read()
# Research: rozmiary zapisane w blokach
seen=[0,0,0]
def rozm(m):
    kind,js,tx=m[1],m[2],m[3];seen[0]+=1;r=f'rs{seen[0]}'
    if kind=='heading': return blk(kind,17,r,None,2)+tx+f'<!-- /wp:kubio/{kind} -->'
    v=re.search(r'"size":\{"value":(\d+)',js)[1];area=seen[1]<8;seen[1]+=1
    if v=='20': seen[2]=0;return (blk(kind,23,r) if area else blk(kind,30,r,26))+tx+f'<!-- /wp:kubio/{kind} -->'
    return blk(kind,17,r)+tx+f'<!-- /wp:kubio/{kind} -->'
RE2=re.sub(r'<!-- wp:kubio/(heading|text) (\{[^\n]*\}) -->(.*?)<!-- /wp:kubio/\1 -->',rozm,RE,flags=re.S)
sl=lambda x:re.sub(r'<!--.*?-->','',x,flags=re.S)
assert sl(RE)==sl(RE2);print('Research: tekst bez zmian,',seen)
out={'menu':menu,'talia':talia,'586':ref(M1)+'\n\n'+intro+'\n\n'+ref(M2)+'\n\n'+album,'614':ref(M1)+'\n\n'+cv,'194':ref(M1)+'\n\n'+kon,'2473':ref(M1)+'\n\n'+new,'615':ref(M1)+'\n\n'+RE2}
if __name__=="__main__": pass
import os;os.makedirs('out',exist_ok=True)
for k,v in out.items():
    assert '&&' not in v,k
    for m in re.finditer(r'<!-- wp:[a-z/-]+ (\{.*?\}) /?-->',v): json.loads(m[1])
    assert v.count('<!-- wp:')==v.count('<!-- /wp:')+len(re.findall(r'<!-- wp:[^\n]*/-->',v)),k
    p=f'out/{k}.html';open(p,'w',encoding='utf8').write(v);print(k,len(v.encode()),hashlib.sha256(v.encode()).hexdigest())
