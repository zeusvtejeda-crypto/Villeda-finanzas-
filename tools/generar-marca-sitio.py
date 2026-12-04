#!/usr/bin/env python3
"""Genera las imágenes de marca del sitio público (Pillow): logo-512, apple-touch-icon y og.png (1200x630).
Uso: python3 tools/generar-marca-sitio.py   → escribe en sitio/estaticos/"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sitio', 'estaticos')
ORO1, ORO2, NEGRO = (241, 217, 166), (212, 175, 106), (10, 10, 12)

def degradado(w, h, a, b):
    img = Image.new('RGB', (w, h))
    px = img.load()
    for y in range(h):
        for x in range(w):
            t = (x + y) / (w + h)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
    return img

def monograma(lado, radio=0.25):
    s = 4  # supermuestreo para bordes suaves
    L = lado * s
    fondo = degradado(L, L, ORO1, ORO2)
    mask = Image.new('L', (L, L), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, L - 1, L - 1], int(L * radio), fill=255)
    d = ImageDraw.Draw(fondo)
    g = int(L * 0.11)
    pts = [(L * 0.27, L * 0.27), (L * 0.5, L * 0.75), (L * 0.73, L * 0.27)]
    d.line(pts, fill=NEGRO, width=g, joint='curve')
    for p in (pts[0], pts[2]):
        d.ellipse([p[0] - g / 2, p[1] - g / 2, p[0] + g / 2, p[1] + g / 2], fill=NEGRO)
    out = Image.new('RGBA', (L, L), (0, 0, 0, 0))
    out.paste(fondo, (0, 0), mask)
    return out.resize((lado, lado), Image.LANCZOS)

def og():
    W, H = 1200, 630
    BLANCO = (255, 255, 255)
    img = Image.new('RGB', (W, H), BLANCO)
    capa = Image.new('RGB', (W, H), BLANCO)
    d = ImageDraw.Draw(capa)
    d.ellipse([700, -250, 1350, 400], fill=ORO1)
    d.ellipse([-250, 330, 350, 930], fill=(245, 232, 200))
    img = Image.blend(img, capa.filter(ImageFilter.GaussianBlur(120)), 0.9)
    m = monograma(120)
    img.paste(m, (90, 150), m)
    d = ImageDraw.Draw(img)
    f1 = ImageFont.load_default(size=88)
    f2 = ImageFont.load_default(size=34)
    d.text((90, 300), 'VILLEDA INC', font=f1, fill=(17, 17, 17))
    d.text((92, 410), 'Sitios web · Sistemas · Asistentes con IA', font=f2, fill=(122, 90, 30))
    d.text((92, 520), 'villeda.com.mx', font=f2, fill=(71, 84, 103))
    return img

if __name__ == '__main__':
    os.makedirs(SALIDA, exist_ok=True)
    monograma(512).save(os.path.join(SALIDA, 'logo-512.png'))
    monograma(180, 0.0).save(os.path.join(SALIDA, 'apple-touch-icon.png'))
    og().save(os.path.join(SALIDA, 'og.png'), optimize=True)
    print('ok', os.listdir(SALIDA))
