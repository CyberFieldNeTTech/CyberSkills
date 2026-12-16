"""Repair Cyrillic short-I outlines in the original pixel font."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.boundsPen import BoundsPen

for path in Path("public/fonts").glob("DepartureMono-Regular.woff*"):
    font = TTFont(path)
    cmap = font.getBestCmap()
    top = font["CFF "].cff.topDictIndex[0]
    for base_cp, target_cp in [(0x418, 0x419), (0x438, 0x439)]:
        base = cmap[base_cp]
        target = cmap[target_cp]
        if target == base:
            raise ValueError("Short-I shares base glyph")
        glyphs = font.getGlyphSet()
        bounds = BoundsPen(glyphs)
        glyphs[base].draw(bounds)
        x0,y0,x1,y1 = bounds.bounds
        width = font["hmtx"][target][0]
        pen = T2CharStringPen(width, glyphs)
        glyphs[base].draw(pen)
        # Match the existing pixel grid and draw a stepped breve.
        unit = round(font["head"].unitsPerEm / 11)
        center = (x0+x1)/2
        left = round(center/unit-1.5)*unit
        bottom = y1+unit
        def rect(x,y,w,h):
            pen.moveTo((x,y)); pen.lineTo((x+w,y))
            pen.lineTo((x+w,y+h)); pen.lineTo((x,y+h)); pen.closePath()
        rect(left+unit,bottom,unit,unit)
        rect(left,bottom+unit,unit,unit)
        rect(left+2*unit,bottom+unit,unit,unit)
        top.CharStrings[target] = pen.getCharString(private=top.Private, globalSubrs=top.GlobalSubrs)
    font.save(path)
    print("Repaired", path)
