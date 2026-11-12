"""Right Way Developers and Real Estate: new website reveal reel (43 s, 1080x1920, 30 fps).

Made to show the client their redesigned website. Theme: an architect's blueprint in the
brand's pine green and gold. A laptop browser and a phone play the real site side by side,
the opening scene wipes the current site into the new design, and each scene lists what changed.

  python compose.py              -> rightway-reel.mp4 (this folder)
  python compose.py --preview 5 12 ...  -> still frames in work/preview/
"""
import functools
import json
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from reelkit import A, Mixer, clamp, datix_credit, ease, ease_out, font, ramp

HERE = os.path.dirname(os.path.abspath(__file__))
CLIPS = os.path.join(HERE, "work", "clips")
FFMPEG = os.path.join(HERE, "node_modules", "ffmpeg-static", "ffmpeg.exe")
OUT_MP4 = os.path.join(HERE, "rightway-reel.mp4")

W, H, FPS, DUR = 1080, 1920, 30, 43.0
PINE_D = (8, 25, 14)
PINE = (15, 43, 21)
PINE_L = (29, 79, 39)
GOLD = (231, 194, 78)
GOLD_D = (191, 139, 29)
IVORY = (250, 247, 239)
MUTED = (178, 196, 182)

SERIF_I = os.path.join("C:/Windows/Fonts", "georgiai.ttf")


@functools.lru_cache(maxsize=32)
def serif_i(size):
    return ImageFont.truetype(SERIF_I, size)


# ---------------------------------------------------------------- clips
class Clip:
    def __init__(self, name):
        self.name = name
        self.dir = os.path.join(CLIPS, name)
        m = json.load(open(os.path.join(self.dir, "meta.json")))
        self.frames = [(f["t"] - m["t0"], f["file"]) for f in m["frames"]]
        self.taps = [(x["t"] - m["t0"], x["x"], x["y"]) for x in m["taps"]]
        self.times = np.array([t for t, _ in self.frames])

    @functools.lru_cache(maxsize=6)
    def image(self, file, size):
        im = Image.open(os.path.join(self.dir, file)).convert("RGB")
        if self.name == "m_menu" and file in MENU_MASK:
            # The open menu has a call button with the office phone number: cover it while the
            # menu is open, and blur it beyond reading while the menu fades in or out
            box = (30, 1370, 750, 1540)
            if MENU_MASK[file] == "solid":
                ImageDraw.Draw(im).rounded_rectangle(box, 60, fill=PINE_D)
            else:
                im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(26)), box[:2])
        return im.resize(size, Image.LANCZOS)

    def frame_at(self, src, size):
        """Blend the two recorded frames around `src` (the recording runs at about 9 fps)."""
        i = int(np.searchsorted(self.times, src, side="right")) - 1
        i = max(0, min(i, len(self.frames) - 1))
        a = self.image(self.frames[i][1], size)
        if i + 1 >= len(self.frames):
            return a
        t0, t1 = self.times[i], self.times[i + 1]
        p = clamp((src - t0) / max(1e-3, t1 - t0))
        if p < 0.08:
            return a
        return Image.blend(a, self.image(self.frames[i + 1][1], size), p)


CL = {n: Clip(n) for n in os.listdir(CLIPS) if os.path.isdir(os.path.join(CLIPS, n))}
# frames of m_menu where the menu panel is open (between the menu tap and the page change)
_mm = CL["m_menu"]
_o, _c = _mm.taps[0][0], _mm.taps[1][0]
MENU_MASK = {f: ("solid" if _o + 0.4 <= t <= _c + 0.15 else "blur") for t, f in _mm.frames if _o + 0.05 <= t <= _c + 0.4}


def seg_time(segs, local):
    acc = 0.0
    for a, b, s in segs:
        d = (b - a) / s
        if local <= acc + d:
            return a + (local - acc) * s
        acc += d
    return segs[-1][1]


def seg_dur(segs):
    return sum((b - a) / s for a, b, s in segs)


# ---------------------------------------------------------------- timeline
INTRO_END = 3.0
SCENES = [
    dict(key="wipe", dur=5.0, h1="Your website, *redesigned*", h2="Same content. A brand new experience.",
         bullets=["Same pages, photos and listings", "Modern luxury look in your colours", "Built for phones first"]),
    dict(key="hero", desk=("d_hero", [(0.2, 4.7, 1.0)]), phone=("m_hero", [(0.0, 4.8, 1.07)]),
         h1="A *cinematic* first impression", h2="Gulberg Greens drone video with instant search",
         bullets=["Buy, Rent or Build in one tap", "Your own drone footage", "Elegant serif headlines"]),
    dict(key="services", desk=("d_services", [(0.8, 13.9, 2.9)]), phone=("m_menu", [(0.0, 3.0, 0.67)]),
         h1="Build. Buy. Sell. *Rent.*", h2="Every service, one clear journey",
         bullets=["Clear service cards", "Featured properties", "Easy full-screen menu"]),
    dict(key="filter", desk=("d_filter", [(0.3, 6.4, 1.3)]), phone=("m_menu", [(3.0, 9.5, 1.4)]),
         h1="Smart *property search*", h2="Filter by type, area, beds, price and amenities",
         bullets=["Sale and Rent tabs", "Amenity filters", "Shareable search links"]),
    dict(key="detail", desk=("d_detail", [(0.4, 11.7, 2.2)]), phone=("m_detail", [(0.0, 9.9, 1.95)]),
         h1="Listings that *sell*", h2="Photo gallery, key facts, Call and WhatsApp",
         bullets=["Swipeable photo gallery", "Price in Crore and Lakh", "Enquiry form on every listing"]),
    dict(key="build", desk=("d_build", [(0.5, 17.4, 3.4)]), phone=("m_build", [(0.0, 9.0, 1.8)]),
         h1="Turn plots into *projects*", h2="Your building process and a quote request form",
         bullets=["Four step process", "Quote request form", "Leads saved to your admin panel"]),
    dict(key="brand", dur=4.6, h1="A sharper *logo* and favicon", h2="Built from your own RW emblem",
         bullets=[]),
]
TL, _t = [], INTRO_END
for s in SCENES:
    d = s.get("dur") or seg_dur(s["desk"][1])
    TL.append(dict(s, start=_t, end=_t + d, dur=d))
    _t += d
OUTRO_START = _t
assert OUTRO_START < DUR - 5.5, OUTRO_START
SC = {s["key"]: s for s in TL}


def scene_at(t):
    for i, s in enumerate(TL):
        if s["start"] <= t < s["end"]:
            return i, s
    return None, None


# ---------------------------------------------------------------- geometry
BX, BY, BW = 50, 470, 980                 # browser window
BAR = 52
BH_CONTENT = round(BW * 788 / 1260)        # 613
BH = BAR + BH_CONTENT
PW_SCR = 320                               # phone screen width
STATUS = 36
PH_SCR = round((844 + STATUS) * PW_SCR / 390)
BEZ = 12
PX, PY = 690, 1010                         # phone outer top-left


def rmask(w, h, r, ss=3):
    m = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], r * ss, fill=255)
    return m.resize((w, h), Image.LANCZOS)


ICON = Image.open(os.path.join(HERE, "..", "..", "public", "icon-512.png")).convert("RGBA")
MARK_L = Image.open(os.path.join(HERE, "assets", "rw-mark-tight-light.png")).convert("RGBA")
MARK_L = MARK_L.crop(MARK_L.getbbox())


@functools.lru_cache(maxsize=1)
def browser_chrome():
    """Window frame with tab, address bar and favicon (content is pasted in later)."""
    pad = 50
    img = Image.new("RGBA", (BW + 2 * pad, BH + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("L", img.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([pad, pad + 24, pad + BW, pad + BH + 24], 22, fill=190)
    img.paste((0, 0, 0, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(30)))
    glow = Image.new("L", img.size, 0)
    ImageDraw.Draw(glow).rounded_rectangle([pad, pad, pad + BW, pad + BH], 22, fill=50)
    img.alpha_composite(Image.merge("RGBA", (*Image.new("RGB", img.size, GOLD).split(), glow.filter(ImageFilter.GaussianBlur(40)))))
    body = Image.new("RGBA", (BW, BH), (24, 32, 27, 255))
    d = ImageDraw.Draw(body)
    for i, c in enumerate(((236, 106, 94), (244, 190, 80), (98, 197, 84))):
        d.ellipse([20 + i * 24, 19, 34 + i * 24, 33], fill=c)
    d.rounded_rectangle([110, 12, 520, BAR], 12, fill=(44, 56, 48))
    d.rectangle([110, 30, 520, BAR], fill=(44, 56, 48))
    ic = ICON.resize((22, 22), Image.LANCZOS)
    body.alpha_composite(ic, (126, 19))
    d.text((158, 31), "Right Way Developers & Real Estate", font=font("semibold", 17), fill=IVORY, anchor="lm")
    d.rounded_rectangle([560, 12, BW - 20, 40], 14, fill=(14, 20, 16))
    d.text((584, 26), "rightwaydevelopersandrealestate.com", font=font("medium", 16), fill=MUTED, anchor="lm")
    img.paste(body, (pad, pad), rmask(BW, BH, 22))
    return img, pad


@functools.lru_cache(maxsize=1)
def phone_body():
    pw, ph = PW_SCR + 2 * BEZ, PH_SCR + 2 * BEZ
    pad = 50
    img = Image.new("RGBA", (pw + 2 * pad, ph + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("L", img.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([pad, pad + 24, pad + pw, pad + ph + 24], 54, fill=200)
    img.paste((0, 0, 0, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(30)))
    body = Image.new("RGBA", (pw, ph), (14, 18, 16, 255))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle([0, 0, pw - 1, ph - 1], 50, outline=(120, 104, 60, 255), width=3)
    img.paste(body, (pad, pad), rmask(pw, ph, 50))
    return img, pad


@functools.lru_cache(maxsize=1)
def status_bar():
    s = 2
    img = Image.new("RGB", (390 * s, STATUS * s), PINE_D)
    d = ImageDraw.Draw(img)
    d.text((26 * s, 18 * s), "9:41", font=font("semibold", 14 * s), fill=IVORY, anchor="lm")
    d.ellipse([(195 - 6) * s, 12 * s, (195 + 6) * s, 24 * s], fill=(2, 3, 5))
    x = 364 * s
    d.rounded_rectangle([x - 24 * s, 12 * s, x, 24 * s], 3 * s, outline=IVORY, width=2)
    d.rectangle([x - 21 * s, 15 * s, x - 6 * s, 21 * s], fill=IVORY)
    return img


# ---------------------------------------------------------------- background: animated blueprint
_yy, _xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)


def background(t, pulse=0.0):
    a = np.zeros((H // 4, W // 4, 3), np.float32)
    a[:] = PINE
    for cx, cy, r, col, amp in (
        (W / 8 + math.sin(t * 0.3) * 50, H / 9 + math.cos(t * 0.25) * 60, 230, GOLD, 0.10 + 0.25 * pulse),
        (W / 4 * 0.8 + math.cos(t * 0.28) * 40, H / 4 * 0.78 + math.sin(t * 0.2) * 60, 280, PINE_L, 0.5),
    ):
        dd = np.sqrt((_xx - cx) ** 2 + (_yy - cy) ** 2) / r
        a += (np.clip(1 - dd, 0, 1) ** 2 * amp)[..., None] * (np.array(col, np.float32) - a)
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    return img


@functools.lru_cache(maxsize=1)
def grid_layer():
    """Blueprint grid with a few dimension lines, drawn once."""
    g = Image.new("RGBA", (W, H + 60), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    for x in range(0, W, 60):
        d.line([(x, 0), (x, H + 60)], fill=GOLD + (14,), width=1)
    for y in range(0, H + 60, 60):
        d.line([(0, y), (W, y)], fill=GOLD + (14,), width=1)
    for x in range(0, W, 300):
        d.line([(x, 0), (x, H + 60)], fill=GOLD + (24,), width=1)
    return g


def blueprint_house(d, t0, t, cx, cy, s, alpha):
    """A house elevation drawn line by line in gold (intro and outro motif)."""
    lines = [((-1, 0.6), (1, 0.6)), ((-0.8, 0.6), (-0.8, -0.1)), ((0.8, 0.6), (0.8, -0.1)),
             ((-0.95, 0.0), (0, -0.75)), ((0, -0.75), (0.95, 0.0)), ((-0.2, 0.6), (-0.2, 0.15)),
             ((-0.2, 0.15), (0.2, 0.15)), ((0.2, 0.15), (0.2, 0.6)), ((0.4, 0.05), (0.65, 0.05)),
             ((0.4, 0.05), (0.4, 0.3)), ((0.65, 0.05), (0.65, 0.3)), ((0.4, 0.3), (0.65, 0.3)),
             ((-0.65, 0.05), (-0.4, 0.05)), ((-0.65, 0.05), (-0.65, 0.3)), ((-0.4, 0.05), (-0.4, 0.3)), ((-0.65, 0.3), (-0.4, 0.3))]
    for k, ((x0, y0), (x1, y1)) in enumerate(lines):
        p = ease_out(ramp(t, t0 + k * 0.06, t0 + k * 0.06 + 0.45))
        if p <= 0:
            continue
        X0, Y0 = cx + x0 * s, cy + y0 * s
        X1, Y1 = X0 + (x1 - x0) * s * p, Y0 + (y1 - y0) * s * p
        d.line([(X0, Y0), (X1, Y1)], fill=GOLD + (round(alpha * 110),), width=3)


# ---------------------------------------------------------------- text
F_H1 = font("extrabold", 68)
F_H2 = font("medium", 34)


def headline(d, y, text, alpha, max_w=990):
    """Bold sans with *gold serif italic* words, centred, like the site's headings."""
    parts, cur, mode = [], "", False
    for ch in text:
        if ch == "*":
            if cur:
                parts.append((cur, mode))
            cur, mode = "", not mode
        else:
            cur += ch
    if cur:
        parts.append((cur, mode))
    size = 68
    while True:
        fs = [(serif_i(round(size * 1.12)) if m else font("extrabold", size)) for _, m in parts]
        total = sum(d.textlength(p, font=f) for (p, _), f in zip(parts, fs))
        if total <= max_w or size < 40:
            break
        size -= 2
    x = W / 2 - total / 2
    for (p, m), f in zip(parts, fs):
        d.text((x, y), p, font=f, fill=(GOLD if m else IVORY) + (alpha,), anchor="ls")
        x += d.textlength(p, font=f)


def caption(layer, t):
    i, s = scene_at(t)
    if s is None:
        return
    d = ImageDraw.Draw(layer)
    a_in = ease_out(ramp(t, s["start"] + 0.1, s["start"] + 0.55))
    a_out = 1 - ramp(t, s["end"] - 0.25, s["end"])
    a2 = ease_out(ramp(t, s["start"] + 0.3, s["start"] + 0.75)) * a_out
    al = a_in * a_out
    if al <= 0:
        return
    headline(d, 250 + (1 - a_in) * 40, s["h1"], round(255 * al))
    f2 = F_H2 if d.textlength(s["h2"], font=F_H2) <= 990 else F_H2.font_variant(size=int(34 * 990 / d.textlength(s["h2"], font=F_H2)))
    d.text((W / 2, 318 + (1 - a2) * 30), s["h2"], font=f2, fill=MUTED + (round(255 * a2),), anchor="ms")
    lw = 140 * ease_out(ramp(t, s["start"] + 0.35, s["start"] + 0.9)) * a_out
    if lw > 1:
        d.rounded_rectangle([W / 2 - lw / 2, 358, W / 2 + lw / 2, 364], 3, fill=GOLD + (round(255 * al),))


def bullets(layer, t):
    """What changed, ticked off one by one under the browser (left of the phone)."""
    i, s = scene_at(t)
    if s is None or not s["bullets"]:
        return
    d = ImageDraw.Draw(layer)
    a_out = 1 - ramp(t, s["end"] - 0.3, s["end"])
    f = font("semibold", 31)
    for k, txt in enumerate(s["bullets"]):
        p = ease_out(ramp(t, s["start"] + 0.6 + k * 0.45, s["start"] + 1.1 + k * 0.45)) * a_out
        if p <= 0:
            continue
        y = 1250 + k * 120
        x = 70 - (1 - p) * 40
        d.rounded_rectangle([x, y - 40, x + 590, y + 46], 24, fill=(255, 255, 255, round(14 * p)), outline=GOLD + (round(60 * p),), width=2)
        d.ellipse([x + 22, y - 18, x + 58, y + 18], fill=GOLD + (round(255 * p),))
        d.line([(x + 31, y + 1), (x + 38, y + 9), (x + 50, y - 7)], fill=PINE_D + (round(255 * p),), width=4)
        d.text((x + 78, y + 2), txt, font=f, fill=IVORY + (round(255 * p),), anchor="lm")


def tag(d, x, y, text, fg, bg, alpha):
    f = font("extrabold", 22)
    tw = d.textlength(text, font=f)
    d.rounded_rectangle([x, y, x + tw + 36, y + 40], 20, fill=bg + (round(255 * alpha),))
    d.text((x + 18, y + 21), text, font=f, fill=fg + (round(255 * alpha),), anchor="lm")


# ---------------------------------------------------------------- devices
def taps_for(clip, segs, start, t):
    """Tap ripples: (x, y, dt) for taps near the current moment."""
    out = []
    for tt, x, y in clip.taps:
        acc = 0.0
        for a, b, sp in segs:
            if a <= tt <= b:
                out.append((x, y, t - (start + acc + (tt - a) / sp)))
            acc += (b - a) / sp
    return [o for o in out if -0.1 <= o[2] <= 0.55]


def ripple(img, x, y, dt, k):
    d = ImageDraw.Draw(img, "RGBA")
    if dt < 0:
        r = 22 * k
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 110))
        return
    p = dt / 0.55
    r = (22 + 34 * ease_out(p)) * k
    d.ellipse([x - r, y - r, x + r, y + r], outline=(231, 194, 78, round(230 * (1 - p))), width=max(2, round(4 * k)))
    r2 = 18 * k * (1 - p * 0.5)
    d.ellipse([x - r2, y - r2, x + r2, y + r2], fill=(255, 255, 255, round(110 * (1 - p))))


def desk_content(t, s):
    size = (BW, BH_CONTENT)
    if s["key"] == "wipe":
        old = CL["old_d"].frame_at(1.4, size)
        new = CL["d_hero"].frame_at(0.2, size)
        return wipe(old, new, t, s)
    if s["key"] == "brand":
        return CL["d_hero"].frame_at(4.6, size)
    name, segs = s["desk"]
    c = CL[name]
    local = clamp(t - s["start"], 0, s["dur"])
    img = c.frame_at(seg_time(segs, local), size).copy()
    for x, y, dt in taps_for(c, segs, s["start"], t):
        ripple(img, x * BW / 1260, y * BW / 1260, dt, 1.0)
    return img


def phone_content(t, s):
    size = (PW_SCR * 2, round(844 * PW_SCR / 390) * 2)
    if s["key"] == "wipe":
        img = wipe(CL["old_m"].frame_at(1.4, size), CL["m_hero"].frame_at(0.0, size), t, s)
    elif s["key"] == "brand":
        img = CL["m_hero"].frame_at(0.3, size)
    else:
        name, segs = s["phone"]
        c = CL[name]
        local = clamp(t - s["start"], 0, s["dur"])
        img = c.frame_at(seg_time(segs, local * seg_dur(segs) / s["dur"]), size).copy()
        k = size[0] / 390
        for x, y, dt in taps_for(c, [(a, b, sp * seg_dur(segs) / s["dur"]) for a, b, sp in segs], s["start"], t):
            ripple(img, x * k, y * k, dt, k / 2)
    full = Image.new("RGB", (size[0], size[1] + STATUS * size[0] // 390), PINE_D)
    full.paste(status_bar().resize((size[0], STATUS * size[0] // 390)), (0, 0))
    full.paste(img, (0, STATUS * size[0] // 390))
    return full.resize((PW_SCR, PH_SCR), Image.LANCZOS)


WIPE_A, WIPE_B = 1.7, 3.0   # local times of the before -> after wipe


def wipe(old, new, t, s):
    local = t - s["start"]
    p = ease(ramp(local, WIPE_A, WIPE_B))
    w = old.width
    x = round(w * p)
    out = old.copy()
    if p < 1:
        # the old site looks dated: slightly washed out
        out = Image.blend(out, Image.new("RGB", out.size, (200, 200, 200)), 0.08)
    if x > 0:
        out.paste(new.crop((0, 0, x, new.height)), (0, 0))
    if 0 < p < 1:
        d = ImageDraw.Draw(out)
        d.rectangle([x - 3, 0, x + 3, out.height], fill=GOLD)
    return out


def device_enter(t):
    return ease_out(ramp(t, INTRO_END - 0.6, INTRO_END + 0.5)) * (1 - ease(ramp(t, OUTRO_START, OUTRO_START + 0.7)))


def devices(frame, t):
    e = device_enter(t)
    if e <= 0:
        return
    i, s = scene_at(t)
    if s is None:
        s = TL[0] if t < OUTRO_START else TL[-1]
    # brand scene: browser zooms into the nav logo
    zoom = 0.0
    if s["key"] == "brand":
        local = t - s["start"]
        zoom = ease(ramp(local, 0.3, 1.3)) * (1 - ease(ramp(local, 3.6, 4.4)))

    chrome, pad = browser_chrome()
    win = chrome.copy()
    content = desk_content(t, s)
    if zoom > 0:
        # crop toward the top-left logo (css 0..420 x 0..100) and scale up
        cw, ch = content.size
        zw = cw * (1 - 0.62 * zoom)
        zh = zw * ch / cw
        cx0 = 10 * zoom
        cy0 = 4 * zoom
        content = content.crop((round(cx0), round(cy0), round(cx0 + zw), round(cy0 + zh))).resize((cw, ch), Image.LANCZOS)
    win.paste(content, (pad, pad + BAR), rmask(BW, BH_CONTENT, 4))
    slide = (1 - e) * 500
    win_a = win
    if e < 1:
        win_a = win.copy()
        win_a.putalpha(win.getchannel("A").point(lambda v: round(v * e)))
    frame.alpha_composite(win_a, (BX - pad, round(BY - pad + slide * 0.4)))

    # phone (hidden during the logo zoom so the logo has the stage)
    ph_hide = ease(ramp(zoom, 0.0, 0.6))
    body, ppad = phone_body()
    ph = body.copy()
    ph.paste(phone_content(t, s), (ppad + BEZ, ppad + BEZ), rmask(PW_SCR, PH_SCR, 40))
    pa = e * (1 - ph_hide)
    if pa < 1:
        ph.putalpha(ph.getchannel("A").point(lambda v: round(v * pa)))
    bob = math.sin(t * 1.4) * 6
    frame.alpha_composite(ph, (PX - ppad + round(ph_hide * 260), round(PY - ppad + (1 - e) * 700 + bob)))

    d = ImageDraw.Draw(frame)
    if s["key"] == "wipe":
        local = t - s["start"]
        a1 = ease_out(ramp(local, 0.3, 0.7)) * (1 - ramp(local, WIPE_A, WIPE_A + 0.3))
        a2 = ease_out(ramp(local, WIPE_B - 0.2, WIPE_B + 0.3)) * (1 - ramp(local, s["dur"] - 0.3, s["dur"]))
        if a1 > 0:
            tag(d, BX + 20, BY + BAR + 20, "CURRENT SITE", PINE_D, (220, 220, 214), a1)
        if a2 > 0:
            tag(d, BX + 20, BY + BAR + 20, "NEW DESIGN", PINE_D, GOLD, a2)


def brand_scene(layer, t):
    s = SC["brand"]
    if not (s["start"] <= t < s["end"] + 0.2):
        return
    local = t - s["start"]
    d = ImageDraw.Draw(layer)
    a_out = 1 - ramp(local, s["dur"] - 0.35, s["dur"])
    # favicon tile + app icon on the right of the checklist area
    p = ease_out(ramp(local, 1.2, 1.9)) * a_out
    if p > 0:
        sz = round(230 * (0.8 + 0.2 * p))
        ic = ICON.resize((sz, sz), Image.LANCZOS)
        ic.putalpha(ic.getchannel("A").point(lambda v: round(v * p)))
        gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gl.paste(Image.new("RGBA", ic.size, GOLD + (255,)), (W // 2 - sz // 2, 1260), ic.getchannel("A"))
        layer.alpha_composite(gl.filter(ImageFilter.GaussianBlur(36)))
        layer.alpha_composite(ic, (W // 2 - sz // 2, 1260))
        d.text((W / 2, 1560), "App icon and favicon", font=font("semibold", 32), fill=IVORY + (round(255 * p),), anchor="ms")
    q = ease_out(ramp(local, 1.8, 2.4)) * a_out
    if q > 0:
        x = W / 2 - 330
        for k, (txt) in enumerate(("Browser tab", "Phone home screen", "Google results")):
            x = 90 + k * 315
            d.rounded_rectangle([x, 1620, x + 285, 1680], 30, fill=(255, 255, 255, round(16 * q)), outline=GOLD + (round(90 * q),), width=2)
            d.text((x + 142, 1651), txt, font=font("semibold", 25), fill=MUTED + (round(255 * q),), anchor="mm")


# ---------------------------------------------------------------- intro / outro
def wordmark(d, y, alpha, size=104):
    f = font("extrabold", size)
    a, b = "RIGHT ", "WAY"
    tr = size * 0.12
    def width(s):
        return sum(d.textlength(ch, font=f) + tr for ch in s) - tr
    total = width(a) + tr + width(b)
    x = W / 2 - total / 2
    for ch in a + b:
        col = GOLD if x >= W / 2 - total / 2 + width(a) + tr - 1 else IVORY
        d.text((x, y), ch, font=f, fill=col + (alpha,), anchor="ls")
        x += d.textlength(ch, font=f) + tr
    f2 = font("bold", round(size * 0.27))
    sub = "DEVELOPERS AND REAL ESTATE"
    tr2 = size * 0.1
    sw = sum(d.textlength(ch, font=f2) + tr2 for ch in sub) - tr2
    x = W / 2 - sw / 2
    for ch in sub:
        d.text((x, y + size * 0.62), ch, font=f2, fill=MUTED + (alpha,), anchor="ls")
        x += d.textlength(ch, font=f2) + tr2


def mark_at(layer, w, cx, cy, p, glow=True):
    m = MARK_L.resize((w, round(w * MARK_L.height / MARK_L.width)), Image.LANCZOS)
    a = m.getchannel("A").point(lambda v: round(v * p))
    m.putalpha(a)
    gx, gy = round(cx - m.width / 2), round(cy - m.height / 2)
    if glow:
        g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        g.paste(Image.new("RGBA", m.size, GOLD + (255,)), (gx, gy), a)
        layer.alpha_composite(g.filter(ImageFilter.GaussianBlur(44)))
    layer.alpha_composite(m, (gx, gy))


def intro_outro(layer, t):
    d = ImageDraw.Draw(layer)
    if t < INTRO_END + 0.1:
        out = 1 - ramp(t, INTRO_END - 0.5, INTRO_END)
        blueprint_house(d, 0.05, t, W / 2, 760, 330, out)
        p = ease_out(ramp(t, 0.8, 1.6))
        if p > 0:
            mark_at(layer, round(360 * (0.8 + 0.2 * p)), W / 2, 760, p * out)
        q = ease_out(ramp(t, 1.2, 1.9))
        if q > 0:
            wordmark(d, 1110 + (1 - q) * 40, round(255 * q * out))
        r = ease_out(ramp(t, 1.8, 2.4))
        if r > 0:
            d.text((W / 2, 1290), "Your new website", font=serif_i(56), fill=GOLD + (round(255 * r * out),), anchor="ms")
    if t >= OUTRO_START + 0.2:
        o = OUTRO_START
        blueprint_house(d, o + 0.2, t, W / 2, 470, 250, 1.0)
        p = ease_out(ramp(t, o + 0.6, o + 1.3))
        mark_at(layer, round(280 * (0.8 + 0.2 * p)), W / 2, 470, p)
        q = ease_out(ramp(t, o + 0.9, o + 1.5))
        wordmark(d, 760 + (1 - q) * 40, round(255 * q), size=90)
        r = ease_out(ramp(t, o + 1.2, o + 1.8))
        if r > 0:
            headline(d, 930 + (1 - r) * 30, "Your new website is *ready*", round(255 * r), max_w=900)
        u = ease_out(ramp(t, o + 1.5, o + 2.2))
        if u > 0:
            pills = ["Mobile ready", "SEO ready", "Admin panel"]
            f = font("semibold", 30)
            ws = [d.textlength(x, font=f) + 56 for x in pills]
            x = W / 2 - (sum(ws) + 24 * 2) / 2
            for txt, w_ in zip(pills, ws):
                y0 = 990 + (1 - u) * 30
                d.rounded_rectangle([x, y0, x + w_, y0 + 64], 32, fill=A(PINE_L, u), outline=A((70, 120, 80), u), width=2)
                d.text((x + w_ / 2, y0 + 33), txt, font=f, fill=A(IVORY, u), anchor="mm")
                x += w_ + 24
        v = ease_out(ramp(t, o + 1.9, o + 2.6))
        if v > 0:
            bw, bh = 640, 108
            y0 = 1110 + (1 - v) * 40
            d.rounded_rectangle([W / 2 - bw / 2, y0, W / 2 + bw / 2, y0 + bh], 54, fill=A(GOLD, v))
            d.text((W / 2, y0 + bh / 2), "Ready to go live", font=font("extrabold", 42), fill=A(PINE_D, v), anchor="mm")
        c = ease_out(ramp(t, o + 2.3, o + 3.0))
        datix_credit(layer, d, 1400 + (1 - c) * 30, c, GOLD, (70, 120, 80))


# ---------------------------------------------------------------- frame
@functools.lru_cache(maxsize=1)
def scrim():
    a = Image.fromarray(np.repeat(np.linspace(170, 0, 440).astype(np.uint8)[:, None], W, axis=1))
    s = Image.new("RGBA", (W, 440), PINE_D + (255,))
    s.putalpha(a)
    return s


@functools.lru_cache(maxsize=1)
def vignette():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = ((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2
    return Image.fromarray(np.clip(v * 130, 0, 130).astype(np.uint8))


REVEAL_T = SC["wipe"]["start"] + WIPE_B


def render(t):
    pulse = max(0.0, 1 - abs(t - REVEAL_T) / 1.2) if abs(t - REVEAL_T) < 1.2 else 0.0
    frame = background(t, pulse).convert("RGBA")
    off = round((t * 14) % 60)
    frame.alpha_composite(grid_layer().crop((0, off, W, off + H)))
    devices(frame, t)
    top = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if scene_at(t)[1] is not None:
        frame.alpha_composite(scrim(), (0, 0))
    caption(top, t)
    bullets(top, t)
    brand_scene(top, t)
    intro_outro(top, t)
    frame.alpha_composite(top)
    frame = frame.convert("RGB")
    frame = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), frame, vignette())
    fade = min(ramp(t, 0, 0.35), 1 - ramp(t, DUR - 0.5, DUR))
    if fade < 1:
        frame = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), frame, fade)
    return frame


# ---------------------------------------------------------------- sound: warm, upmarket, unhurried
def synth_audio(path):
    m = Mixer(DUR, seed=21)
    # Gmaj9-ish pad: calm and premium
    m.pad([(98.0, 0.5), (196.0, 0.32), (246.9, 0.2), (293.7, 0.18), (370.0, 0.12), (440.0, 0.07)], gain=0.10, wobble=10)
    bpm = 92
    beat = 60 / bpm
    kt = np.arange(int(0.45 * 48000)) / 48000
    kick = np.sin(2 * math.pi * (44 * kt + (100 / 18) * (1 - np.exp(-18 * kt)))) * np.exp(-kt * 7)
    hat = m.noise(0.05)
    hat = (hat - Mixer.smooth(hat, 6)) * np.exp(-np.arange(len(hat)) / 48000 * 70)
    b = INTRO_END
    while b < OUTRO_START + 0.5:
        m.add(kick, b, 0.5)
        if b > SC["hero"]["start"]:
            m.add(hat, b + beat / 2, 0.14, pan=0.25)
        b += beat
    # soft plucked chord stabs on every scene change (G, D, Em, C)
    roots = [196.0, 293.7, 329.6, 261.6]
    for k, s in enumerate(TL):
        r = roots[k % 4]
        for j, f in enumerate((r, r * 1.25 if k % 4 in (0, 3) else r * 1.2, r * 1.5)):
            m.add(Mixer.tone(f, 1.2, 3.5), s["start"] + j * 0.03, 0.09)
    m.add(m.riser(1.4), INTRO_END - 1.4, 0.7)
    m.add(m.riser(1.3), REVEAL_T - 1.3, 0.6)
    m.add(m.riser(1.0), OUTRO_START - 1.0, 0.55)
    for at, g in ((INTRO_END, 0.8), (REVEAL_T, 0.75), (OUTRO_START + 0.3, 0.85)):
        m.add(m.boom(), at, g)
    # "swish" as the wipe crosses, and a shimmer for the new design
    sw = m.noise(0.9) * np.sin(np.linspace(0, math.pi, int(0.9 * 48000))) ** 2
    m.add(Mixer.smooth(sw, 12) * 0.5, SC["wipe"]["start"] + WIPE_A, 0.6)
    for k, f in enumerate((784, 988, 1175, 1568)):
        m.add(Mixer.tone(f, 1.0, 3), REVEAL_T + k * 0.09, 0.12)
    # taps
    for s in TL:
        for key in ("desk", "phone"):
            if key not in s:
                continue
            name, segs = s[key]
            c = CL[name]
            scale = seg_dur(segs) / s["dur"] if key == "phone" else 1
            for tt, _, _ in c.taps:
                acc = 0.0
                for a, b2, sp in segs:
                    if a <= tt <= b2:
                        m.add(m.click(1900), s["start"] + acc + (tt - a) / (sp * scale), 0.3)
                    acc += (b2 - a) / (sp * scale)
    # logo scene sparkle and the outro chord
    bs = SC["brand"]["start"]
    for k, f in enumerate((1175, 1397, 1760)):
        m.add(m.bell(f), bs + 1.2 + k * 0.12, 0.05)
    ot = np.arange(int(4.0 * 48000)) / 48000
    chord = sum(np.sin(2 * math.pi * f * ot) for f in (196.0, 246.9, 293.7, 392.0)) * np.exp(-ot * 0.9) * 0.12
    m.add(chord, OUTRO_START + 0.3)
    m.write(path)


def main():
    print("timeline:", ", ".join(f"{s['key']} {s['start']:.1f}-{s['end']:.1f}" for s in TL), f"| outro {OUTRO_START:.1f}")
    if "--preview" in sys.argv:
        pdir = os.path.join(HERE, "work", "preview")
        os.makedirs(pdir, exist_ok=True)
        idx = sys.argv.index("--preview")
        ts = [float(x) for x in sys.argv[idx + 1:]] or [2.2, 4.5, 7.2, 10.0, 21.0, 34.0, 41.5]
        for x in ts:
            render(x).save(os.path.join(pdir, f"t{x:05.1f}.jpg"), quality=86)
        print("preview ->", pdir)
        return
    wav = os.path.join(HERE, "work", "music.wav")
    synth_audio(wav)
    cmd = [FFMPEG, "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", wav, "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", OUT_MP4]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    total = int(DUR * FPS)
    for i in range(total):
        proc.stdin.write(render(i / FPS).tobytes())
        if i % 150 == 0:
            print(f"frame {i}/{total}", flush=True)
    proc.stdin.close()
    proc.wait()
    print("wrote", OUT_MP4)


if __name__ == "__main__":
    main()
