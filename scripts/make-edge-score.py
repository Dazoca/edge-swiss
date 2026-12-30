"""Edge Score: Archivo ExtraBold numbers redrawn as dots. Archivo is under the SIL Open Font License; so is this."""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from PIL import Image,ImageDraw
import math,sys
ROWS=int(sys.argv[1]) if len(sys.argv)>1 else 13
src=instantiateVariableFont(TTFont('public/fonts/archivo-var.woff2'),{'wght':800,'wdth':104},inplace=False)
U=src['head'].unitsPerEm;cap=src['OS/2'].sCapHeight;gs=src.getGlyphSet();cm=src.getBestCmap()
P=cap/ROWS;K=8/P*1.0  # 8 px per cell
CH='0123456789R.,%px-−+ :/'
def flat(name):
    pen=DecomposingRecordingPen(gs);gs[name].draw(pen);C=[];cur=[]
    for op,a in pen.value:
        if op=='moveTo':cur=[a[0]]
        elif op=='lineTo':cur.append(a[0])
        elif op=='qCurveTo':
            pts=list(a);p0=cur[-1]
            for i in range(len(pts)-1):
                c=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for t in range(1,9):
                    t/=8;cur.append(tuple((1-t)**2*p0[k]+2*t*(1-t)*c[k]+t*t*e[k] for k in(0,1)))
                p0=e
        elif op=='curveTo':
            p0=cur[-1];b,c,e=a
            for t in range(1,13):
                t/=12;cur.append(tuple((1-t)**3*p0[k]+3*t*(1-t)**2*b[k]+3*t*t*(1-t)*c[k]+t**3*e[k] for k in(0,1)))
        elif op=='closePath':C.append(cur);cur=[]
    return C
def area(c):return sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))/2
def dot(pen,x,y,r):
    n=8;R=r/math.cos(math.pi/n)
    pts=[(x+R*math.cos(-(2*i+1)*math.pi/n),y+R*math.sin(-(2*i+1)*math.pi/n)) for i in range(n)]
    pen.qCurveTo(*[(round(a),round(b)) for a,b in pts],None);pen.closePath()
S=4
digw=max(gs[cm[ord(c)]].width for c in '0123456789');glyphs={'.notdef':TTGlyphPen(None).glyph()};adv={'.notdef':(int(digw),0)};cmap={}
for ch in CH:
    if ord(ch) not in cm:continue
    n=cm[ord(ch)];w=gs[n].width;W=digw if ch.isdigit() else w
    cols=max(1,round(W/P));A=cols*P;off=(A-w)/2
    cs=flat(n);lo=-4;hi=ROWS+3;img=Image.new('L',(cols*8*S,(hi-lo)*8*S),0)
    big=[c for c in cs if area(c)<0];hole=[c for c in cs if area(c)>=0]
    if big and hole and sum(map(area,hole))>-sum(map(area,big)):big,hole=hole,big
    d=ImageDraw.Draw(img);f=lambda c:[((x+off)/P*8*S,(hi-y/P)*8*S) for x,y in c]
    for c in big:d.polygon(f(c),fill=255)
    for c in hole:d.polygon(f(c),fill=0)
    pen=TTGlyphPen(None);px=img.load()
    for r in range(lo,hi):
        for q in range(cols):
            y0=(hi-r-1)*8*S;x0=q*8*S;cov=sum(px[x0+i,y0+j] for i in range(1,8*S,3) for j in range(1,8*S,3))/255/len(range(1,8*S,3))**2
            if cov>=.44:dot(pen,(q+.5)*P,(r+.5)*P,P*(.47 if cov>.6 else .4))
    g='g%04X'%ord(ch);glyphs[g]=pen.glyph();adv[g]=(round(A),0);cmap[ord(ch)]=g
order=['.notdef']+[g for g in glyphs if g!='.notdef']
fb=FontBuilder(U,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs)
for g in order:adv[g]=(adv[g][0],getattr(fb.font['glyf'][g],'xMin',0) or 0)
fb.setupHorizontalMetrics(adv);h=src['hhea'];fb.setupHorizontalHeader(ascent=h.ascent,descent=h.descent)
fb.setupNameTable({'familyName':'Edge Score','styleName':'Regular','copyright':'Made from Archivo, Copyright The Archivo Project Authors. SIL Open Font License 1.1.','licenseDescription':'SIL Open Font License 1.1','licenseInfoURL':'https://openfontlicense.org'})
fb.setupOS2(sTypoAscender=h.ascent,sTypoDescender=h.descent,usWinAscent=h.ascent,usWinDescent=-h.descent,sCapHeight=cap);fb.setupPost();fb.font.flavor='woff2';fb.save(f'score{ROWS}.woff2')
import os;print(ROWS,os.path.getsize(f'score{ROWS}.woff2'))
