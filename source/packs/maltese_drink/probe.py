from PIL import Image, ImageDraw
im=Image.open('/home/claude/lingopet/pets/maltese.webp').convert('RGBA').crop((0,0,512,512))
bg=Image.new('RGBA',(512,512),(95,150,205,255)); bg.alpha_composite(im); bg=bg.convert('RGB').resize((1024,1024))
d=ImageDraw.Draw(bg,'RGBA')
head=[(140,262),(128,215),(135,160),(170,110),(235,62),(255,36),(300,28),(345,32),(352,48),(400,58),(450,90),(488,150),(492,205),(480,245),(462,262),(430,278),(395,292),(350,300),(300,300),(250,292),(205,280),(165,270)]
tail=[(30,235),(45,205),(90,190),(130,196),(160,205),(168,260),(166,300),(165,345),(110,350),(60,330),(35,290)]
d.polygon([(x*2,y*2) for x,y in head],outline=(255,0,0,255),fill=(255,0,0,40))
d.polygon([(x*2,y*2) for x,y in tail],outline=(0,200,0,255),fill=(0,255,0,40))
for name,p in (('tongue',(360,222)),('nose',(355,190)),('pivot',(304,296))):
    d.ellipse([p[0]*2-6,p[1]*2-6,p[0]*2+6,p[1]*2+6],outline=(255,255,0,255),width=3)
bg.save('/tmp/m_masks.png')
