import re,json,hashlib
c=open('front-header-kopia-2026-12-23.html',encoding='utf8').read();n=c
B=re.findall(r'<!-- wp:kubio/button \{.*?\} -->\n.*?\n<!-- /wp:kubio/button -->',c,re.S);assert len(B)==8
lab=lambda b:b.split('-->\n')[1].split('\n<!--')[0]
O=[('About me','About me'),('Research','Research'),('academic projects','Academic projects'),('lecture notes','Lecture notes'),('CV','CV'),('get in touch','Get in touch'),('github','GitHub'),('Interactive Explorations','Interactive explorations')]
D={lab(b):b for b in B};new=[]
for o,t in O: new.append(D[o].replace(f'-->\n{o}\n',f'-->\n{t}\n').replace('"size":{"unit":"px","value":14}','"size":{"unit":"px","value":15}'))
i=c.index(B[0]);j=c.index(B[-1])+len(B[-1]);n=c[:i]+'\n\n'.join(new)+c[j:]
a='<span style="font-family: Cormorant Garamond;font-weight: 400" class="kubio-has-inline-font-family-weight">Jakub Mikołajczak</span>';assert a in n
n=n.replace(a,'Jakub Mikołajczak')
def R(x,y):
    global n
    assert n.count(x)==1,(n.count(x),x);n=n.replace(x,y)
R('"typography":{"size":{"value":5,"unit":"em"},"weight":400,"color":"#e6edf3"},"media":{"mobile":{"typography":{"size":{"value":2.5,"unit":"em"}}},"tablet":{"typography":{"size":{"value":3,"unit":"em"}}}}','"typography":{"size":{"value":92,"unit":"px"},"family":"Cinzel","weight":500,"color":"#ece6da"},"media":{"mobile":{"typography":{"size":{"value":42,"unit":"px"}}},"tablet":{"typography":{"size":{"value":64,"unit":"px"}}}}')
R('"hash":"T5XYCh6bh","style":{"descendants":{"text":{"typography":{"color":"#e6edf3"}}}}','"hash":"T5XYCh6bh","style":{"descendants":{"text":{"typography":{"size":{"value":34,"unit":"px"},"family":"Cormorant Garamond","weight":500,"color":"#c9ab6a"},"media":{"mobile":{"typography":{"size":{"value":24,"unit":"px"}}}}}}}')
for m in re.finditer(r'<!-- wp:[a-z/-]+ (\{.*?\}) /?-->',n): json.loads(m[1])
open('front-header.html','w',encoding='utf8').write(n);print(len(n),hashlib.sha256(n.encode()).hexdigest())
