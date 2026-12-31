# usage: python3 sheetview.py <name> <lang> -> out/view_<name>.png  (wide | tall | square side by side, shown at full size)
import sys
from PIL import Image
name,lang=sys.argv[1],sys.argv[2]
im=Image.open(f'out/elec-{name}-{lang}.png'); x=0; parts={}
for n,w,h in [('wide',960,540),('ultra',1100,460),('square',640,640),('post45',560,700),('tall',405,720)]:
    parts[n]=im.crop((x,0,x+w,h)); x+=w
c=Image.new('RGB',(960+405+10,720),'#777'); c.paste(parts['wide'],(0,0)); c.paste(parts['ultra'].resize((960,round(460*960/1100))),(0,545)); c.paste(parts['tall'],(970,0)); c.save(f'out/view_{name}.png')
sq=Image.new('RGB',(640+560+10,700),'#777'); sq.paste(parts['square'],(0,0)); sq.paste(parts['post45'],(650,0)); sq.save(f'out/view2_{name}.png')
