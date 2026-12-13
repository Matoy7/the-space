"""HaMerchav logo: a ring that is solid on top and dissolves into organic particles towards a narrow
bottom opening (an echo of the letter ח), framing the word "המרחב" in Varela Round. Writes an SVG.
Usage: python3 scripts/make-logo.py VarelaRound.ttf public/assets/logo.svg 7
       python3 scripts/make-logo.py VarelaRound.ttf public/favicon.svg 7 --icon --no-text   (tab icon: ring only —
       at 16–32px the word can't be read, so the tab shows just the dissolving ring)
Font: Varela Round (SIL OFL), Hebrew subset from `npm pack @fontsource/varela-round` (woff2 → ttf with fontTools).
Needs: pip install fonttools brotli uharfbuzz. The seed (7) fixes the particle layout."""
import sys, math, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

font_path, out_path = sys.argv[1], sys.argv[2]
rng = random.Random(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
# "--icon": the same mark drawn for 16–32px tab icons — heavier ring and letters, fewer, larger particles.
ICON = "--icon" in sys.argv
NO_TEXT = "--no-text" in sys.argv
INK = "#383838"
CX, CY, R, W = 500.0, 500.0, 400.0, (78.0 if ICON else 40.0)  # ring centre, centre-line radius, stroke width

# ---------- solid arc (SVG angles: 0° = right, 90° = bottom, y down) ----------
LEFT_END, RIGHT_END = 168.0, -14.0                 # solid from LEFT_END up over the top to RIGHT_END
def pt(a, r=R): return CX + r * math.cos(math.radians(a)), CY + r * math.sin(math.radians(a))
x0, y0 = pt(LEFT_END); x1, y1 = pt(RIGHT_END)
arc = f'<path d="M{x0:.1f} {y0:.1f}A{R:.0f} {R:.0f} 0 1 1 {x1:.1f} {y1:.1f}" fill="none" stroke="{INK}" stroke-width="{W:.0f}"/>'

# ---------- dissolving particles ----------
dots = []
def scatter(a_from, a_to, n, gap_side):
    """Particles from the solid end (t=0) to the bottom gap (t=1): a dense grain that thins out gradually."""
    for _ in range(n):
        t = 1 - (1 - rng.random()) ** (1 / 2.2)        # density ∝ (1-t)^1.2: dense at the break, sparse at the gap
        a = a_from + (a_to - a_from) * t
        spread = W * (0.42 + 1.25 * t ** 1.2)         # band widens slowly as it dissolves
        off = rng.gauss(0, spread * 0.5)              # centred on the ring line, so the bottom stays round
        if t < 0.06: off = max(-W * 0.55, min(W * 0.55, off))  # a ragged but tidy join to the stroke
        a += rng.gauss(0, 0.8 + 2.2 * t)              # along-arc jitter, so no visible rows
        x, y = pt(a, R + off)
        r = W * (0.09 if ICON else 0.052) * math.exp(rng.gauss(0, 0.38)) * (1.08 - 0.3 * t)
        if rng.random() < 0.012: r *= 1.45           # rare heavier grain
        dots.append((x, y, max(1.0, r)))
# right side dissolves earlier (higher) than the left: an organic asymmetry, as in the reference
scatter(RIGHT_END, 84.0, 320 if ICON else 1250, "right")
scatter(LEFT_END, 97.0, 270 if ICON else 1050, "left")
# a few stray grains across the narrow opening
for _ in range(14):
    a = rng.uniform(80, 101); x, y = pt(a, R + rng.gauss(0, W * 0.8)); dots.append((x, y, W * 0.05 * math.exp(rng.gauss(0, 0.35))))
# Whole-unit centres are plenty (1 unit ≈ 0.1px in the header, <1px even at 700px) and keep the file small.
dots_svg = "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}"/>' for x, y, r in dots)

# ---------- the word, shaped RTL and converted to outlines ----------
font = TTFont(font_path); upem = font["head"].unitsPerEm; gs = font.getGlyphSet()
blob = hb.Blob.from_file_path(font_path); face = hb.Face(blob); hbf = hb.Font(face)
buf = hb.Buffer(); buf.add_str("המרחב"); buf.guess_segment_properties(); hb.shape(hbf, buf, {})
names = [font.getGlyphOrder()[i.codepoint] for i in buf.glyph_infos]
advs = [p.x_advance for p in buf.glyph_positions]
# ink bounds of the shaped run (font units)
x = 0; bx0 = by0 = 1e9; bx1 = by1 = -1e9
for n, adv in zip(names, advs):
    bp = BoundsPen(gs); gs[n].draw(bp)
    if bp.bounds:
        a, b, c, d = bp.bounds; bx0, by0, bx1, by1 = min(bx0, x + a), min(by0, b), max(bx1, x + c), max(by1, d)
    x += adv
TEXT_W = 2 * R * (0.74 if ICON else 0.80)                                 # word spans ~80% of the ring's diameter (reference)
s = TEXT_W / (bx1 - bx0)
tx = CX - (bx0 + bx1) / 2 * s
ty = CY + (by0 + by1) / 2 * s                         # centre the ink vertically on the ring centre
paths = []; x = 0
for n, adv in zip(names, advs):
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}")
    gs[n].draw(TransformPen(pen, (s, 0, 0, -s, tx + x * s, ty)))
    if pen.getCommands(): paths.append(pen.getCommands())
    x += adv
# A thin same-colour outline brings the letter stems up to the ring's visual weight (reference).
TEXT_STROKE = 16.0 if ICON else 6.0
text_svg = f'<path d="{"".join(paths)}" stroke="{INK}" stroke-width="{TEXT_STROKE:.0f}" stroke-linejoin="round"/>'
stem = 0.09 * upem * s + TEXT_STROKE  # approx. stem incl. outline

# ---------- crop to content ----------
xs = [d[0] - d[2] for d in dots] + [d[0] + d[2] for d in dots] + [CX - R - W / 2, CX + R + W / 2]
ys = [d[1] - d[2] for d in dots] + [d[1] + d[2] for d in dots] + [CY - R - W / 2]
pad = 6
vx, vy = math.floor(min(xs) - pad), math.floor(min(ys) - pad)
vw, vh = math.ceil(max(xs) + pad) - vx, math.ceil(max(ys) + pad) - vy
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx} {vy} {vw} {vh}" role="img" aria-label="המרחב">'
       f'<title>המרחב</title>{arc}<g fill="{INK}">{"" if NO_TEXT else text_svg}{dots_svg}</g></svg>\n')
open(out_path, "w").write(svg)
print(f"dots={len(dots)} text_h={(by1-by0)*s:.0f} stem≈{stem:.0f} ring_w={W:.0f} viewBox={vx} {vy} {vw} {vh} bytes={len(svg)}")
