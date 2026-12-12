import math, sys
from PIL import Image, ImageDraw, ImageFilter
OUT='/tmp/rig_out'
body=Image.open(f"{OUT}/body.png"); tail=Image.new("RGBA",(512,512),(0,0,0,0)); head=Image.open(f"{OUT}/head.png")
PH=(320,290)        # head pivot (chin / neck)
TIP0=(364,226)      # tongue root (mouth) in head coordinates
W,H=720,512; OX=0   # canvas covers cell x 0..720 (head swings right)
def xf(img, dx, dy, deg, pivot):
    # CSS: translate(dx,dy) rotate(deg) about pivot  => affine for PIL (inverse map)
    a=math.radians(deg); c,s=math.cos(a),math.sin(a)
    px,py=pivot
    # forward: p' = R(p-pv)+pv+d ; inverse: p = R^-1 (p' - pv - d) + pv
    def inv(xp,yp):
        x=xp-px-dx; y=yp-py-dy
        return (c*x+s*y+px, -s*x+c*y+py)
    # PIL wants coefficients of inverse map: (a,b,c,d,e,f) x = a*x'+b*y'+c ...
    cx,cy=inv(0,0); ax,ay=inv(1,0); bx,by=inv(0,1)
    co=(ax-cx,bx-cx,cx,ay-cy,by-cy,cy)
    return img.transform((W,H),Image.AFFINE,co,resample=Image.BICUBIC)
def tongue_layer(dx,dy,deg,length):
    L=Image.new('RGBA',(W*4,H*4),(0,0,0,0)); d=ImageDraw.Draw(L)
    x,y=TIP0; w=13
    pts=[(x-w,y-2),(x+w,y-2),(x+w*0.95,y+length*0.55),(x+w*0.55,y+length*0.9),(x,y+length),(x-w*0.55,y+length*0.9),(x-w*0.95,y+length*0.55)]
    d.polygon([(px*4,py*4) for px,py in pts],fill=(238,134,146,255))
    d.line([(x*4,(y+3)*4),(x*4,(y+length*0.8)*4)],fill=(214,108,122,255),width=5)
    L=L.resize((W,H),Image.LANCZOS)
    return xf(L,dx,dy,deg,PH)
def frame(dx,dy,deg,length,bg=(212,165,112,255),bowl=None,wag=0):
    im=Image.new('RGBA',(W,H),bg)
    if bowl:
        d=ImageDraw.Draw(im); bx,by,bw=bowl
        d.ellipse([bx-bw/2,by-14,bx+bw/2,by+22],fill=(170,200,225,255)); d.ellipse([bx-bw/2+8,by-14,bx+bw/2-8,by+4],fill=(120,170,215,255))
    b=Image.new('RGBA',(W,H),(0,0,0,0)); b.paste(body,(0,0)); im.alpha_composite(b)
    t=Image.new('RGBA',(W,H),(0,0,0,0)); t.paste(tail,(0,0)); im.alpha_composite(xf(t,0,0,wag,(150,320)))
    h=Image.new('RGBA',(W,H),(0,0,0,0)); h.paste(head,(0,0)); im.alpha_composite(xf(h,dx,dy,deg,PH))
    if length>0: im.alpha_composite(tongue_layer(dx,dy,deg,length))
    return im
def tip_world(dx,dy,deg,length):
    a=math.radians(deg); x=TIP0[0]-PH[0]; y=TIP0[1]+length-PH[1]
    return (PH[0]+math.cos(a)*x-math.sin(a)*y+dx, PH[1]+math.sin(a)*x+math.cos(a)*y+dy)
if __name__=='__main__':
    deg=float(sys.argv[1]) if len(sys.argv)>1 else 8; dxp=float(sys.argv[2]) if len(sys.argv)>2 else 20; target=float(sys.argv[3]) if len(sys.argv)>3 else 395
    Lmax=52
    # solve dy so that the tip of a Lmax tongue is at target y
    tw=tip_world(dxp,0,deg,Lmax); dy=target-tw[1]; tw=tip_world(dxp,dy,deg,Lmax)
    print('dy',round(dy,1),'tip',[round(v,1) for v in tw])
    fr=[]
    for u,L in ((0,0),(0.35,0),(0.7,10),(1,Lmax),(1,26)):
        fr.append(frame(dxp*u,dy*u,deg*u,L,bowl=(tw[0],target+8,110)))
    sheet=Image.new('RGBA',(W*len(fr),H)); 
    for i,f in enumerate(fr): sheet.paste(f,(W*i,0))
    sheet=sheet.convert('RGB'); sheet.thumbnail((2400,600)); sheet.save('/tmp/rig_prev.png'); print(sheet.size)
