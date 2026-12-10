import numpy as np, sys
from PIL import Image, ImageFilter
cap=Image.open(sys.argv[1]).convert('RGBA'); base=Image.open(sys.argv[2]).convert('RGBA')
box=(1040,200,1360,420); S=3
def onbg(im,col):
    bg=Image.new('RGBA',im.size,col); bg.alpha_composite(im); return bg
a=onbg(cap,(40,90,200)).crop(box)
# rest state: base + shadowed cap
sh=Image.new('RGBA',cap.size,(0,0,0,0)); al=cap.split()[3].point(lambda v:int(v*0.44))
sh.putalpha(al); sh=sh.filter(ImageFilter.GaussianBlur(4))
rest=onbg(base,(20,30,45)); sh2=Image.new('RGBA',cap.size,(0,0,0,0)); sh2.paste(sh,(0,6)); rest.alpha_composite(sh2); rest.alpha_composite(cap)
lift=onbg(base,(20,30,45)); c2=cap.rotate(-12,center=(1340,370),resample=Image.BICUBIC,translate=(30,-90)); lift.alpha_composite(c2)
w=box[2]-box[0]; h=box[3]-box[1]
out=Image.new('RGB',(w*S,h*S*3))
for i,im in enumerate([a,rest.crop(box),lift.crop(box)]): out.paste(im.convert('RGB').resize((w*S,h*S),Image.LANCZOS),(0,i*h*S))
out.save(sys.argv[3])
