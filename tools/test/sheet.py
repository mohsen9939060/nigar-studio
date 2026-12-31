import sys, glob
from PIL import Image, ImageDraw
prefix, names, out = sys.argv[1], sys.argv[2].split(","), sys.argv[3]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 2
ims = [Image.open(f"out/{prefix}-{n}.png").convert("RGB") for n in names]
w, h = ims[0].size; s = 0.75 if cols == 2 else 0.5
w2, h2 = int(w*s), int(h*s); rows = (len(ims)+cols-1)//cols
sheet = Image.new("RGB", (w2*cols, h2*rows), "white")
for i, im in enumerate(ims):
    sheet.paste(im.resize((w2, h2), Image.LANCZOS), ((i%cols)*w2, (i//cols)*h2))
sheet.save(out)
