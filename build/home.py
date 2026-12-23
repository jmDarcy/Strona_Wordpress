"""Wstawia css/pages/home.css do kompletnego site/global-css.css (sekcja A).
   python3 build/home.py <hash commitu z obrazami assets/glowna/>"""
import sys,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
f=R/'site/global-css.css';g=f.read_text(encoding='utf8');h=sys.argv[1]
a=g.rindex('/* ====',0,g.index('A. STRONA GŁÓWNA'));b=g.rindex('/* ====',0,g.index('B. TŁO – ciemna kratka i smuga'))
c=(R/'css/pages/home.css').read_text(encoding='utf8').replace('{{GLOWNA}}',f'https://fastly.jsdelivr.net/gh/jmDarcy/Strona_Wordpress@{h}/assets/glowna/')
g=g[:a]+c+g[b:];assert '{{' not in c and g.count('{')==g.count('}')
f.write_text(g,encoding='utf8');print('ok',len(g))
