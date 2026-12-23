"""Pięciokąt Sierpińskiego: pięć pomniejszeń r=1/(1+phi) do wierzchołków, z obrotem theta na każdym poziomie."""
import numpy as np,cairocffi as c,math,sys
from PIL import Image
S=1200;R=1/(1+(1+5**.5)/2);V=np.exp(1j*(np.pi/2+2*np.pi*np.arange(5)/5))
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def lin(x): return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def unl(x): x=np.clip(x,0,1);return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
lab=lambda h:M2@np.cbrt(M1@lin(hx(h)));rgb=lambda L:unl(np.linalg.inv(M1)@(np.linalg.inv(M2)@L)**3)
PAL={'karty':['#d6b779','#8fc3a4','#86b3d1','#a5add9','#b59ad0','#d69ab3'],'mosiadz':['#eadbb8','#d0ab65','#b58a4d','#946d3d','#a8804a','#d8b981']}
def kolor(p,t,rad):
    P=[lab(h) for h in PAL[p]];n=len(P);x=(t%1)*n;i=int(x)%n;f=x-int(x);f=f*f*(3-2*f)
    return rgb(P[i]*(1-f)+P[(i+1)%n]*f)
def klatka(theta,pal,depth=6,bg='#0e0f11'):
    z=np.zeros(1,complex);w=np.ones(1,complex)            # środek i skala*obrót każdej kopii
    q=R*np.exp(1j*theta)
    for _ in range(depth): z=(z[:,None]+w[:,None]*(1-R)*V[None,:]).ravel();w=np.repeat(w*q,5)
    s=c.ImageSurface(c.FORMAT_ARGB32,S,S);g=c.Context(s);g.set_source_rgb(*hx(bg));g.paint();g.set_operator(c.OPERATOR_ADD);g.set_line_join(c.LINE_JOIN_ROUND)
    sk=S*.455;N=5**(depth-3)
    for k in range(len(z)):
        if k%N==0:
            m=z[k:k+N].mean();col=kolor(pal,(np.pi/2-np.angle(m))/(2*np.pi),abs(m))
        P=z[k]+w[k]*V*1.0
        g.move_to(S/2+sk*P[0].real,S/2-sk*P[0].imag)
        for p in P[1:]: g.line_to(S/2+sk*p.real,S/2-sk*p.imag)
        g.close_path();g.set_line_width(1.25);g.set_source_rgba(*col,.62);g.stroke()
    a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(S,S,4)[:,:,2::-1]
    return Image.fromarray(a.copy())
if __name__=='__main__':
    for p in PAL:
        for i,t in enumerate((-.53,-.18,.18,.53),1):
            m=klatka(t,p,5 if len(sys.argv)>1 else 6);m.save(f'{p}-{i}.webp',quality=72,method=5)
    o=Image.new('RGB',(2400,1200));[o.paste(Image.open(f'{p}-{i}.webp').resize((600,600)),(600*(i-1),600*k)) for k,p in enumerate(PAL) for i in(1,2,3,4)];o.save('/tmp/fr.png')
