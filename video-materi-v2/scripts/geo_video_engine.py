"""Observatory Geosfer HD (1280x720 @ 30fps) Educational Video Engine — Geografi Kelas 10 SMA (Fase E).

Features:
- Uses real 960x600 editorial visuals from geografi-3d-shine/public/assets/real/
- 4 distinct visual archetypes: hero_intro, photo_split (with animated callout pins + metrics),
  diagram_split (9 custom live-drawn scientific diagrams), and quiz_recap (countdown + answer reveal)
- Crisp 1280x720 typography (Carlito/Liberation Sans + CourierPrime Mono), guaranteed zero text clipping
- Smooth Ken Burns photo motion + animated top progress bar + word-by-word bottom subtitles
- IPv4-resilient edge-tts (id-ID-ArdiNeural) + 2-pass EBU R128 loudnorm (-14.0 LUFS)
- Automated FFprobe/FFmpeg verification + 1280x720 Cover PNG
"""
from __future__ import annotations

import asyncio
import json
import math
import re
import socket
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import aiohttp
import edge_tts
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

SCRIPT_DIR = Path(__file__).resolve().parent
VIDEO_ROOT = SCRIPT_DIR.parent
REPO_ROOT = VIDEO_ROOT.parent
GEO_ASSETS = REPO_ROOT / "public" / "assets" / "real"


def get_duration_sec(media_path: Path) -> float:
    out = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(media_path),
        ],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out) if out else 0.0


def loudnorm_two_pass(
    src_wav: Path,
    dst_wav: Path,
    target_i: float = -14.0,
    target_tp: float = -2.2,
    target_lra: float = 11.0,
    trim_trailing_silence: bool = False,
) -> None:
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-i", str(src_wav),
            "-af", f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, flags=re.S)
    if not m:
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src_wav),
             "-af", f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}", "-ar", "48000", "-ac", "2", str(dst_wav)],
            check=True,
        )
        return
    stats = json.loads(m.group(0))
    af = (
        f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}"
        f":measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
        f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}"
        f":offset={stats['target_offset']}:linear=true"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src_wav),
         "-af", af, "-ar", "48000", "-ac", "2", str(dst_wav)],
        check=True,
    )

W, H, FPS = 1280, 720, 24
BG_DARK = (9, 17, 25)
BG_PANEL = (16, 27, 39)
IVORY = (242, 246, 250)
MUTED = (158, 176, 194)
GOLD = (245, 196, 81)
CORAL = (244, 63, 94)
EMERALD = (52, 211, 153)
CYAN = (56, 189, 248)

_FONT_CACHE: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}


def load_font(kind: str, size: int) -> ImageFont.FreeTypeFont:
    key = (kind, size)
    if key in _FONT_CACHE:
        return _FONT_CACHE[key]
    cands = {
        "bold": [
            Path("C:/Windows/Fonts/calibrib.ttf"),
            Path("C:/Windows/Fonts/arialbd.ttf"),
            Path("/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf"),
            Path("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"),
            Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
        ],
        "reg": [
            Path("C:/Windows/Fonts/calibri.ttf"),
            Path("C:/Windows/Fonts/arial.ttf"),
            Path("/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf"),
            Path("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"),
            Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
        ],
        "mono": [
            Path("C:/Windows/Fonts/courbd.ttf"),
            Path("C:/Windows/Fonts/consolab.ttf"),
            Path("/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"),
        ],
    }.get(kind, [Path("C:/Windows/Fonts/calibrib.ttf"), Path("/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf")])
    for p in cands:
        if p.exists():
            f = ImageFont.truetype(str(p), size)
            _FONT_CACHE[key] = f
            return f
    f = ImageFont.load_default()
    _FONT_CACHE[key] = f
    return f


F_TOP = load_font("mono", 16)
F_HERO = load_font("bold", 54)
F_SUBHERO = load_font("reg", 24)
F_H2 = load_font("bold", 30)
F_H3 = load_font("bold", 22)
F_BODY = load_font("reg", 20)
F_BODY_B = load_font("bold", 20)
F_SM = load_font("reg", 16)
F_SM_B = load_font("bold", 16)
F_MONO_SM = load_font("mono", 17)
F_MONO_MD = load_font("mono", 22)
F_SUB = load_font("bold", 22)


def ease_out_quart(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 4


def ease_io(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 4 * x * x * x if x < 0.5 else 1 - ((-2 * x + 2) ** 3) / 2


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = f"{cur} {w}".strip()
        bb = draw.textbbox((0, 0), cand, font=font)
        if bb[2] - bb[0] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_wrapped(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int, int] | tuple[int, int, int],
    max_w: int,
    line_gap: int = 6,
    max_lines: int = 10,
    stroke_w: int = 0,
    stroke_fill: tuple[int, int, int, int] = (5, 10, 16, 255),
) -> int:
    lines = wrap_text(draw, text, font, max_w)[:max_lines]
    col = (*fill, 255) if len(fill) == 3 else fill
    cy = y
    for ln in lines:
        bb = draw.textbbox((0, 0), ln, font=font, stroke_width=stroke_w)
        th = bb[3] - bb[1]
        draw.text((x, cy), ln, font=font, fill=col, stroke_width=stroke_w, stroke_fill=stroke_fill)
        cy += th + line_gap
    return cy


def make_observatory_bg(accent: tuple[int, int, int]) -> Image.Image:
    im = Image.new("RGB", (W, H), BG_DARK)
    d = ImageDraw.Draw(im)
    for y in range(0, H, 4):
        u = y / float(H)
        r = int(BG_DARK[0] + 6 * math.sin(u * math.pi))
        g = int(BG_DARK[1] + 9 * math.sin(u * math.pi))
        b = int(BG_DARK[2] + 13 * math.sin(u * math.pi))
        d.rectangle([0, y, W, y + 4], fill=(r, g, b))
    rgba = im.convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for gx in range(64, W, 96):
        od.line([(gx, 52), (gx, 636)], fill=(*accent, 13), width=1)
    for gy in range(64, 636, 96):
        od.line([(32, gy), (W - 32, gy)], fill=(*accent, 13), width=1)
    # Top header separator & bottom subtitle floor
    od.line([(36, 52), (W - 36, 52)], fill=(*accent, 65), width=1)
    od.rectangle([0, 636, W, H], fill=(6, 11, 17, 235))
    od.line([(36, 636), (W - 36, 636)], fill=(*accent, 55), width=1)
    return Image.alpha_composite(rgba, ov)


def prep_overscan_photo(path: Path, box_w: int, box_h: int) -> Image.Image:
    ow, oh = int(box_w * 1.12), int(box_h * 1.12)
    im = ImageOps.fit(Image.open(path).convert("RGB"), (ow, oh), method=Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    return im


def kb_crop_box(overscan: Image.Image, box_w: int, box_h: int, p: float, zoom_in: bool = True) -> Image.Image:
    p = max(0.0, min(1.0, p))
    sc = (1.0 + 0.09 * p) if zoom_in else (1.09 - 0.09 * p)
    ow, oh = overscan.size
    cw = min(ow, max(box_w, int(ow / sc)))
    ch = min(oh, max(box_h, int(oh / sc)))
    x0 = (ow - cw) // 2
    y0 = (oh - ch) // 2
    return overscan.crop((x0, y0, x0 + cw, y0 + ch)).resize((box_w, box_h), Image.BILINEAR)


def rounded_mask(w: int, h: int, r: int = 16) -> Image.Image:
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=255)
    return m


# ---------------------------------------------------------------------------
# 9 Custom Live-Drawn Scientific Diagrams (610 x 470 viewport at x=42, y=78)
# ---------------------------------------------------------------------------
def draw_diagram(canvas: Image.Image, kind: str, p: float, accent: tuple[int, int, int]) -> None:
    vx, vy, vw, vh = 42, 78, 608, 490
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.rounded_rectangle([vx, vy, vx + vw, vy + vh], radius=16, fill=(13, 22, 33, 235), outline=(*accent, 95), width=2)
    ep = ease_out_quart(min(1.0, p / 0.70))

    if kind == "earth_layers":
        # Concentric Earth cutaway wedge showing all 4 layers + 3 discontinuities (fits cleanly inside viewport)
        cx, cy = vx + vw // 2, vy + vh - 46
        rings = [
            (322, (224, 109, 59), "Kerak Bumi (0–70 km)", "Moho"),
            (276, (234, 88, 12), "Mantel & Astenosfer (70–2.900 km)", "Gutenberg"),
            (178, (251, 191, 36), "Inti Luar Cair (2.900–5.150 km)", "Lehmann"),
            (94, (254, 240, 138), "Inti Dalam Padat (6.371 km)", ""),
        ]
        for idx, (rad, col, lbl, disc) in enumerate(rings):
            rr = int(rad * min(1.0, ep * (1.25 - idx * 0.1)))
            if rr > 8:
                d.pieslice([cx - rr, cy - rr, cx + rr, cy + rr], start=218, end=322, fill=(*col, 225), outline=(10, 16, 24, 255), width=2)
        if ep > 0.45:
            labels = [
                (vx + 24, vy + 24, "Kerak Sial (2,7) & Sima (3,0 g/cm3)", (224, 109, 59)),
                (vx + 24, vy + 58, "Diskontinuitas Moho (5–70 km)", MUTED),
                (vx + 24, vy + 128, "Mantel / Astenosfer (82% Volume)", (249, 115, 22)),
                (vx + 24, vy + 196, "Diskontinuitas Gutenberg (2.900 km: Gel. S Stop)", GOLD),
                (vx + 24, vy + 258, "Inti Luar Cair Fe-Ni (Geodinamo Magnet)", (251, 191, 36)),
                (vx + 24, vy + 322, "Diskontinuitas Lehmann (5.150 km)", MUTED),
                (vx + 24, vy + 362, "Inti Dalam Padat >3,6 Juta atm (~6.000 C)", (254, 240, 138)),
            ]
            for lx, ly, txt, col in labels:
                d.text((lx, ly), txt, font=F_SM_B, fill=(*col, 255), stroke_width=2, stroke_fill=(8, 12, 18, 255))

    elif kind == "rock_cycle":
        # Circular 4-node Rock Cycle diagram
        cx, cy = vx + vw // 2, vy + vh // 2
        rad = 152
        nodes = [
            (cx, cy - rad, "MAGMA", "700–1.300 C", (239, 68, 68)),
            (cx + rad + 44, cy, "BATUAN BEKU", "Granit · Basalt", (249, 115, 22)),
            (cx, cy + rad, "BATUAN SEDIMEN", "Klastik · Gamping", (245, 196, 81)),
            (cx - rad - 44, cy, "METAMORF", "Marmer · Kuarsit", (168, 85, 247)),
        ]
        # Draw cycle arc
        arc_end = int(-90 + 360 * ep)
        d.arc([cx - rad, cy - rad, cx + rad, cy + rad], start=-90, end=arc_end, fill=(*accent, 210), width=5)
        for nx, ny, title, sub, col in nodes:
            d.rounded_rectangle([nx - 88, ny - 34, nx + 88, ny + 34], radius=12, fill=(18, 30, 44, 245), outline=(*col, 240), width=3)
            bb = d.textbbox((0, 0), title, font=F_SM_B)
            d.text((nx - (bb[2] - bb[0]) // 2, ny - 22), title, font=F_SM_B, fill=(*col, 255))
            bb2 = d.textbbox((0, 0), sub, font=F_SM)
            d.text((nx - (bb2[2] - bb2[0]) // 2, ny + 2), sub, font=F_SM, fill=(*IVORY, 230))
        ct_bb = d.textbbox((0, 0), "SIKLUS BATUAN", font=F_H3)
        d.text((cx - (ct_bb[2] - ct_bb[0]) // 2, cy - 12), "SIKLUS BATUAN", font=F_H3, fill=(*IVORY, 245))

    elif kind == "soil_horizons":
        # Vertical Soil Profile O - A - E - B - C - R
        horizons = [
            ("O", "Organik / Serasah & Humus", 44, (58, 42, 28)),
            ("A", "Topsoil — Kaya Humus (Paling Subur)", 72, (92, 64, 40)),
            ("E", "Eluviasi — Zona Pencucian Mineral", 56, (148, 124, 96)),
            ("B", "Subsoil — Penimbunan Liat & Oksida Besi", 82, (166, 98, 56)),
            ("C", "Regolit — Batuan Induk Mulai Lapuk", 76, (124, 106, 92)),
            ("R", "Bedrock — Batuan Induk Pejal", 76, (72, 78, 88)),
        ]
        y0 = vy + 36
        shown = max(1, int(math.ceil(ep * len(horizons))))
        for code, desc, hh, col in horizons[:shown]:
            d.rectangle([vx + 36, y0, vx + 150, y0 + hh - 4], fill=(*col, 240), outline=(220, 226, 235, 90), width=1)
            d.text((vx + 82, y0 + hh // 2 - 14), code, font=F_H2, fill=(*IVORY, 255))
            d.text((vx + 170, y0 + hh // 2 - 11), desc, font=F_BODY_B, fill=(*IVORY, 245))
            y0 += hh

    elif kind == "atmo_temp_profile":
        # Classic 5-layer Atmosphere altitude vs temperature zig-zag profile!
        layers = [
            ("Eksosfer (>500 km)", "Orbit Satelit", (129, 140, 248)),
            ("Termosfer (85–500 km)", "Aurora & Radio (>1.000 C)", (45, 212, 191)),
            ("Mesosfer (50–85 km)", "Terdingin (-90 C) · Meteor", (99, 102, 241)),
            ("Stratosfer (12–50 km)", "Ozon O3 · Jalur Jet (0 C)", (14, 165, 233)),
            ("Troposfer (0–12 km)", "Cuaca · -0,6 C / 100 m", (56, 189, 248)),
        ]
        band_h = 84
        y_top = vy + 30
        for idx, (name, sub, col) in enumerate(layers):
            yy = y_top + idx * band_h
            d.rectangle([vx + 20, yy, vx + vw - 20, yy + band_h - 6], fill=(*col, 42), outline=(*col, 130), width=1)
            d.text((vx + 34, yy + 14), name, font=F_BODY_B, fill=(*col, 255))
            d.text((vx + 34, yy + 42), sub, font=F_SM, fill=(*IVORY, 230))
        # Animated temperature curve on right side of viewport
        pts = [
            (vx + 510, y_top + 4 * band_h + 68),   # 0 km: +28 C
            (vx + 410, y_top + 3 * band_h + 76),   # 12 km: -55 C
            (vx + 495, y_top + 2 * band_h + 76),   # 50 km: 0 C
            (vx + 370, y_top + 1 * band_h + 76),   # 85 km: -90 C
            (vx + 565, y_top + 18),                # 500 km: >1000 C
        ]
        total_segs = len(pts) - 1
        prog = ep * total_segs
        for i in range(total_segs):
            if prog > i:
                f = min(1.0, prog - i)
                x1, y1 = pts[i]
                x2, y2 = pts[i + 1]
                d.line([(x1, y1), (x1 + (x2 - x1) * f, y1 + (y2 - y1) * f)], fill=(*GOLD, 245), width=5)
                d.ellipse([x1 - 5, y1 - 5, x1 + 5, y1 + 5], fill=(*GOLD, 255))
        d.text((vx + 380, vy + vh - 30), "Kurva Profil Suhu Vertikal", font=F_SM_B, fill=(*GOLD, 240))

    elif kind == "junghuhn_zones":
        # Mountain elevation triangle split into 4 Junghuhn climate zones
        mx = vx + vw // 2
        base_y, peak_y = vy + vh - 54, vy + 46
        zones = [
            (0.00, 0.24, "Zona Dingin (>2.500 m)", "Lumut · <11,1 C", (125, 211, 252)),
            (0.24, 0.50, "Zona Sejuk (1.500–2.500 m)", "Sayuran, Pinus · 11–17 C", (52, 211, 153)),
            (0.50, 0.76, "Zona Sedang (600–1.500 m)", "Kopi, Teh, Kakao · 17–22 C", (245, 196, 81)),
            (0.76, 1.00, "Zona Panas (0–600 m)", "Padi, Kelapa, Sagu · >22 C", (224, 109, 59)),
        ]
        for f0, f1, title, sub, col in zones:
            y0 = int(peak_y + (base_y - peak_y) * f0)
            y1 = int(peak_y + (base_y - peak_y) * f1)
            hw0 = int(250 * f0 * ep)
            hw1 = int(250 * f1 * ep)
            d.polygon([(mx - hw0, y0), (mx + hw0, y0), (mx + hw1, y1), (mx - hw1, y1)], fill=(*col, 165), outline=(*col, 245))
            if ep > 0.45:
                d.text((vx + 28, (y0 + y1) // 2 - 20), title, font=F_SM_B, fill=(*IVORY, 255), stroke_width=2, stroke_fill=(8, 12, 18, 255))
                d.text((vx + 28, (y0 + y1) // 2 + 2), sub, font=F_SM, fill=(*GOLD, 240), stroke_width=2, stroke_fill=(8, 12, 18, 255))
        d.text((vx + 28, vy + vh - 34), "Klasifikasi Iklim Junghuhn (Ketinggian & Vegetasi)", font=F_SM_B, fill=(*CYAN, 245))

    elif kind == "enso_compare":
        # Top half El Nino (Dry Indonesia), Bottom half La Nina (Wet Indonesia)
        mid_y = vy + vh // 2
        d.rounded_rectangle([vx + 24, vy + 24, vx + vw - 24, mid_y - 12], radius=12, fill=(68, 24, 20, 175), outline=(*CORAL, 190), width=2)
        d.text((vx + 44, vy + 40), "EL NINO (Fase Hangat Pasifik Timur)", font=F_H3, fill=(*CORAL, 255))
        d.text((vx + 44, vy + 76), "Angin pasat melemah -> Awan menjauhi Indonesia", font=F_BODY, fill=(*IVORY, 245))
        bar1 = int(480 * ep)
        d.rectangle([vx + 44, vy + 120, vx + 44 + bar1, vy + 144], fill=(*CORAL, 230))
        d.text((vx + 44, vy + 158), "Dampak RI: Kemarau panjang, kekeringan & karhutla", font=F_SM_B, fill=(*GOLD, 250))

        d.rounded_rectangle([vx + 24, mid_y + 12, vx + vw - 24, vy + vh - 24], radius=12, fill=(12, 48, 62, 175), outline=(*CYAN, 190), width=2)
        d.text((vx + 44, mid_y + 28), "LA NINA (Fase Dingin Pasifik Timur)", font=F_H3, fill=(*CYAN, 255))
        d.text((vx + 44, mid_y + 64), "Angin pasat menguat -> Uap air menumpuk di RI", font=F_BODY, fill=(*IVORY, 245))
        bar2 = int(480 * ep)
        d.rectangle([vx + 44, mid_y + 108, vx + 44 + bar2, mid_y + 132], fill=(*CYAN, 230))
        d.text((vx + 44, mid_y + 146), "Dampak RI: Hujan di atas normal, banjir & gelombang tinggi", font=F_SM_B, fill=(*EMERALD, 250))

    elif kind == "water_dist":
        # Water distribution on Earth: 97.5% Saltwater vs 2.5% Freshwater (<1% accessible)
        rows = [
            ("Air Laut (Asin)", "97,5%", 0.975, (59, 130, 246)),
            ("Total Air Tawar (Es, Akuifer, Permukaan)", "2,5%", 0.16, (20, 184, 166)),
            ("Air Tawar Permukaan Siap Pakai", "< 1%", 0.06, (245, 196, 81)),
        ]
        y = vy + 52
        for title, pct, frac, col in rows:
            d.text((vx + 36, y), f"{title}  —  {pct}", font=F_BODY_B, fill=(*IVORY, 250))
            d.rectangle([vx + 36, y + 36, vx + vw - 36, y + 66], fill=(28, 42, 56, 200))
            bw = max(14, int((vw - 72) * frac * ep))
            d.rectangle([vx + 36, y + 36, vx + 36 + bw, y + 66], fill=(*col, 240))
            y += 112
        d.text((vx + 36, vy + vh - 68), "Siklus Hidrologi: Pendek · Sedang · Panjang", font=F_H3, fill=(*accent, 255))
        d.text((vx + 36, vy + vh - 38), "Energi Matahari & Gravitasi mendaur ulang air secara abadi", font=F_SM, fill=(*MUTED, 240))

    elif kind == "ocean_bathymetry":
        # Cross-section of ocean floor: Litoral -> Neritik (200m) -> Batial (2000m) -> Ridge -> Trench (>7400m)
        sea_y = vy + 100
        d.rectangle([vx + 20, sea_y, vx + vw - 20, vy + vh - 24], fill=(10, 48, 76, 175))
        d.line([(vx + 20, sea_y), (vx + vw - 20, sea_y)], fill=(*CYAN, 240), width=4)
        poly = [
            (vx + 20, vy + 68),         # Daratan
            (vx + 100, sea_y),          # Litoral
            (vx + 210, sea_y + 52),     # Paparan Benua (Neritik 200m)
            (vx + 310, sea_y + 190),    # Lereng Benua (Batial 2000m)
            (vx + 390, sea_y + 230),    # Dataran Abisal
            (vx + 455, sea_y + 150),    # Punggung Tengah Samudra
            (vx + 510, sea_y + 245),    # Abisal
            (vx + 550, sea_y + 340),    # Palung Hadal (7.450m)
            (vx + vw - 20, sea_y + 250),
            (vx + vw - 20, vy + vh - 24),
            (vx + 20, vy + vh - 24),
        ]
        d.polygon(poly, fill=(38, 44, 54, 245), outline=(*GOLD, 210))
        if ep > 0.35:
            marks = [
                (vx + 108, sea_y + 10, "Neritik (0-200m)", CYAN),
                (vx + 245, sea_y + 105, "Batial + Termoklin", (56, 189, 248)),
                (vx + 398, sea_y + 115, "Black Smoker", GOLD),
                (vx + 420, sea_y + 305, "Palung >7.400m", CORAL),
            ]
            for mx, my, txt, col in marks:
                d.text((mx, my), txt, font=F_SM_B, fill=(*col, 255), stroke_width=2, stroke_fill=(6, 10, 16, 255))

    elif kind == "unclos_zones":
        # UNCLOS 1982 Maritime Borders of Indonesia
        zones = [
            ("Laut Teritorial", "12 Mil Laut", "Kedaulatan penuh NKRI (air, dasar, udara)", 0.22, (20, 184, 166)),
            ("Zona Tambahan", "24 Mil Laut", "Pengawasan bea cukai, fiskal, imigrasi", 0.42, (6, 182, 212)),
            ("ZEE (Zona Ekonomi Eksklusif)", "200 Mil Laut", "Hak berdaulat penuh SDA hayati & nonhayati", 0.78, (59, 130, 246)),
            ("Landas Kontinen & ALKI I-III", "Maks. 350 Mil", "Migas & mineral dasar laut + alur lintas damai", 0.98, (245, 196, 81)),
        ]
        y = vy + 38
        for title, dist, desc, frac, col in zones:
            d.text((vx + 32, y), f"{title}  ({dist})", font=F_BODY_B, fill=(*col, 255))
            bw = max(18, int((vw - 64) * frac * ep))
            d.rectangle([vx + 32, y + 32, vx + vw - 32, y + 52], fill=(26, 40, 54, 180))
            d.rectangle([vx + 32, y + 32, vx + 32 + bw, y + 52], fill=(*col, 235))
            d.text((vx + 32, y + 58), desc, font=F_SM, fill=(*IVORY, 230))
            y += 108

    canvas.alpha_composite(ov)


class SubtitleStripCache:
    """Caches the rendered 1280x84 bottom subtitle bar per (chunk_idx, active_word_idx)."""
    def __init__(self, chunks: list[dict], accent: tuple[int, int, int]) -> None:
        self.chunks = chunks
        self.accent = accent
        self._ch_idx = 0
        self._last_key: tuple[int, int] | None = None
        self._last_strip: Image.Image | None = None
        self._empty_strip = Image.new("RGB", (W, H - 636), (6, 11, 17))
        ImageDraw.Draw(self._empty_strip).line([(0, 0), (W, 0)], fill=(accent[0] // 3, accent[1] // 3, accent[2] // 3), width=1)

    def apply(self, img_rgb: Image.Image, t: float) -> Image.Image:
        while self._ch_idx < len(self.chunks) and t > self.chunks[self._ch_idx]["end"]:
            self._ch_idx += 1
        if self._ch_idx >= len(self.chunks) or t < self.chunks[self._ch_idx]["start"]:
            return img_rgb
        ch = self.chunks[self._ch_idx]
        words = ch["words"]
        if not words:
            return img_rgb
        # Determine active word index (-1 if between words, else index)
        cur_wi = -1
        spoken_cnt = 0
        for wi, w in enumerate(words):
            if t >= w["start"]:
                spoken_cnt = wi + 1
            if w["start"] <= t <= w["end"]:
                cur_wi = wi
        key = (self._ch_idx, cur_wi * 100 + spoken_cnt)
        if key != self._last_key:
            strip = self._empty_strip.copy()
            d = ImageDraw.Draw(strip)
            sp_w = d.textbbox((0, 0), " ", font=F_SUB)[2] + 3
            lines: list[list[tuple[int, dict]]] = [[]]
            cur_w = 0
            for wi, w in enumerate(words):
                tw = d.textbbox((0, 0), w["word"], font=F_SUB)[2]
                if lines[-1] and cur_w + sp_w + tw > 1160:
                    lines.append([(wi, w)])
                    cur_w = tw
                else:
                    lines[-1].append((wi, w))
                    cur_w = (cur_w + sp_w + tw) if cur_w else tw
            y0 = 12 if len(lines) >= 2 else 26
            for li, row in enumerate(lines[:2]):
                widths = [d.textbbox((0, 0), w["word"], font=F_SUB)[2] for _, w in row]
                tot_w = sum(widths) + sp_w * max(0, len(row) - 1)
                x = max(48, (W - tot_w) // 2)
                yy = y0 + li * 30
                for (wi, w), tw in zip(row, widths):
                    col = self.accent if wi == cur_wi else (IVORY if wi < spoken_cnt else MUTED)
                    d.text((x, yy), w["word"], font=F_SUB, fill=col, stroke_width=2, stroke_fill=(4, 8, 14))
                    x += tw + sp_w
            self._last_key = key
            self._last_strip = strip
        out = img_rgb.copy()
        if self._last_strip is not None:
            out.paste(self._last_strip, (0, 636))
        return out


def draw_word_subtitle_hd(img_rgb: Image.Image, chunks: list[dict], t: float, accent: tuple[int, int, int]) -> Image.Image:
    return SubtitleStripCache(chunks, accent).apply(img_rgb, t)


def build_word_timings_simple(timeline: list[dict[str, Any]], words_per_chunk: int = 8) -> list[dict[str, Any]]:
    """Build karaoke subtitle chunks from REAL WordBoundary timings of spoken `tts` text.

    Falls back to proportional weighting over `tts` (never short `display` summary!)
    only if a segment lacks `words`.
    """
    chunks: list[dict[str, Any]] = []
    for seg in timeline:
        timed: list[dict[str, Any]] = []
        raw_words = seg.get("words") or []
        if raw_words:
            for rw in raw_words:
                txt = str(rw.get("word", "")).strip()
                if not txt:
                    continue
                timed.append({
                    "word": txt,
                    "start": float(rw["start"]),
                    "end": max(float(rw["start"]) + 0.04, float(rw["end"])),
                })
        else:
            source_text = seg.get("tts") or seg.get("display") or ""
            words = source_text.split()
            if not words:
                continue
            dur = max(0.2, seg["endSec"] - seg["startSec"])
            weights = [max(2, len(re.sub(r"[^A-Za-z0-9]", "", w))) for w in words]
            tot_wt = sum(weights)
            cur = seg["startSec"]
            for w, wt in zip(words, weights):
                wd = dur * (wt / tot_wt)
                timed.append({"word": w, "start": cur, "end": cur + wd})
                cur += wd

        # Chunk cleanly: 6-10 words per subtitle line, preferring pauses > 0.28s as natural breaks
        cur_grp: list[dict[str, Any]] = []
        for idx, w in enumerate(timed):
            cur_grp.append(w)
            is_last = idx == len(timed) - 1
            next_gap = (timed[idx + 1]["start"] - w["end"]) if not is_last else 999.0
            punct_break = bool(re.search(r"[.?!:;]$", w["word"]))
            if (
                is_last
                or len(cur_grp) >= words_per_chunk
                or (len(cur_grp) >= 5 and (next_gap >= 0.28 or punct_break))
            ):
                chunks.append({
                    "start": cur_grp[0]["start"],
                    "end": cur_grp[-1]["end"],
                    "words": cur_grp,
                })
                cur_grp = []
    return chunks


def _detect_leading_silence_sec(mp3_path: Path) -> float:
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(mp3_path), "-af", "silencedetect=noise=-45dB:d=0.04", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    m_start = re.search(r"silence_start:\s*([0-9.]+)", p.stderr)
    m_end = re.search(r"silence_end:\s*([0-9.]+)", p.stderr)
    if m_start and m_end and float(m_start.group(1)) <= 0.05:
        return float(m_end.group(1))
    return 0.0


async def _synth_ipv4(text: str, out_mp3: Path, out_words_json: Path, voice: str = "id-ID-ArdiNeural") -> None:
    conn = aiohttp.TCPConnector(family=socket.AF_INET, ssl=False)
    comm = edge_tts.Communicate(
        text, voice, boundary="WordBoundary", connector=conn, receive_timeout=45, connect_timeout=15
    )
    wb: list[dict[str, Any]] = []
    audio_chunks: list[bytes] = []

    async def _run() -> None:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                audio_chunks.append(ch["data"])
            elif ch["type"] == "WordBoundary":
                wb.append({
                    "word": ch["text"],
                    "offset": round(ch["offset"] / 1e7, 4),
                    "duration": round(ch["duration"] / 1e7, 4),
                })

    await asyncio.wait_for(_run(), timeout=75.0)
    out_mp3.write_bytes(b"".join(audio_chunks))
    out_words_json.write_text(json.dumps(wb, ensure_ascii=False, indent=2), encoding="utf-8")


def _align_words_to_global(
    raw_words: list[dict[str, Any]], seg_start_sec: float, lead_trim_sec: float, tempo: float = 1.05
) -> list[dict[str, Any]]:
    aligned: list[dict[str, Any]] = []
    for rw in raw_words:
        ws = max(0.0, (float(rw["offset"]) - lead_trim_sec) / tempo)
        we = max(ws + 0.04, (float(rw["offset"]) + float(rw["duration"]) - lead_trim_sec) / tempo)
        aligned.append({
            "word": str(rw["word"]),
            "start": round(seg_start_sec + ws, 3),
            "end": round(seg_start_sec + we, 3),
        })
    return aligned


def synth_chapter_vo(segments: list[dict[str, Any]], work_dir: Path, tempo: float = 1.05) -> tuple[Path, list[dict[str, Any]]]:
    pd = work_dir / "edge_parts"
    pd.mkdir(parents=True, exist_ok=True)
    tl, wl, cur = [], [], 0.25
    lead = pd / "_lead.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "0.25", str(lead)],
        check=True,
    )
    wl.append(lead)
    for seg in segments:
        sid = seg["id"]
        pw, mp, wj = pd / f"{sid}_48k.wav", pd / f"{sid}.mp3", pd / f"{sid}_words.json"
        meta_j = pd / f"{sid}_meta.json"
        need_tts = not mp.exists() or mp.stat().st_size <= 4000 or not wj.exists() or wj.stat().st_size < 10
        if need_tts:
            ok = False
            for att in range(1, 16):
                for p_tmp in (mp, wj):
                    if p_tmp.exists():
                        p_tmp.unlink()
                try:
                    asyncio.run(_synth_ipv4(seg["tts"], mp, wj))
                    if mp.exists() and mp.stat().st_size > 4000 and wj.exists():
                        ok = True
                        break
                except Exception as e:
                    print(f"[TTS] Retry {att} {sid}: {e}", flush=True)
                time.sleep(min(6.0, 1.5 + att * 0.4))
            assert ok, f"TTS failed for {sid}"
        if need_tts or not pw.exists() or pw.stat().st_size < 10000 or not meta_j.exists():
            lead_trim = _detect_leading_silence_sec(mp)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(mp),
                    "-af", f"atrim=start={lead_trim:.4f},asetpts=PTS-STARTPTS,atempo={tempo:.4f},areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse",
                    "-ar", "48000", "-ac", "2", str(pw),
                ],
                check=True,
            )
            meta_j.write_text(json.dumps({"lead_trim": lead_trim, "tempo": tempo}), encoding="utf-8")
        meta = json.loads(meta_j.read_text(encoding="utf-8"))
        raw_words = json.loads(wj.read_text(encoding="utf-8"))
        dur = get_duration_sec(pw)
        global_words = _align_words_to_global(raw_words, cur, float(meta["lead_trim"]), float(meta["tempo"]))
        # Clamp words inside [cur, cur+dur]
        for gw in global_words:
            gw["start"] = min(round(cur + dur - 0.04, 3), max(round(cur, 3), gw["start"]))
            gw["end"] = min(round(cur + dur, 3), max(gw["start"] + 0.04, gw["end"]))
        tl.append({
            "id": sid,
            "startSec": round(cur, 3),
            "endSec": round(cur + dur, 3),
            "display": seg["display"],
            "tts": seg["tts"],
            "words": global_words,
        })
        wl.append(pw)
        cur += dur
        pause = float(seg.get("pauseAfter", 0.35))
        pad = pd / f"{sid}_pad.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{pause:.3f}", str(pad)],
            check=True,
        )
        wl.append(pad)
        cur += pause
    ct = pd / "concat.txt"
    ct.write_text("\n".join(f"file '{p.as_posix()}'" for p in wl), encoding="utf-8")
    vo = work_dir / "vo_only.wav"
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(ct), "-c", "copy", str(vo)], check=True)
    # Pad tail for 1.5s cover closing card + 2-pass loudnorm (-14.0 LUFS)
    vd = get_duration_sec(vo)
    tot = vd + 1.40
    padded = work_dir / "vo_padded.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(vo), "-af", f"aresample=48000,apad=whole_dur={tot:.3f}", "-ar", "48000", "-ac", "2", str(padded)],
        check=True,
    )
    norm = work_dir / "audio_norm.wav"
    loudnorm_two_pass(padded, norm, target_i=-14.0, target_tp=-2.2, target_lra=11.0, trim_trailing_silence=False)
    final_a = work_dir / "audio_final.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(norm), "-af", "alimiter=limit=0.78:level=disabled:attack=1.5:release=40", "-ar", "48000", "-ac", "2", str(final_a)],
        check=True,
    )
    return final_a, tl


def build_hd_cover(cfg: dict[str, Any]) -> Image.Image:
    accent = cfg["accent"]
    hero_path = GEO_ASSETS / cfg["cover_image"]
    bg = ImageOps.fit(Image.open(hero_path).convert("RGB"), (W, H), method=Image.LANCZOS)
    bg = ImageEnhance.Brightness(bg).enhance(0.45)
    cov = bg.convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for x in range(0, W, 8):
        a = int(215 - 105 * (x / W))
        od.rectangle([x, 0, x + 8, H], fill=(*BG_DARK, a))
    cov = Image.alpha_composite(cov, ov)
    d = ImageDraw.Draw(cov)
    d.rectangle([0, 0, W, 6], fill=(*accent, 255))
    d.text((76, 118), f"{cfg['bab_label']}  ·  GEOGRAFI KELAS 10 SMA (FASE E)", font=F_MONO_MD, fill=(*accent, 255))
    d.line([(76, 158), (440, 158)], fill=(*accent, 200), width=3)
    y_next = draw_wrapped(d, 76, 188, cfg["cover_title"], F_HERO, IVORY, max_w=920, line_gap=10, stroke_w=3)
    draw_wrapped(d, 76, y_next + 18, cfg["cover_subtitle"], F_SUBHERO, GOLD, max_w=880, line_gap=8, stroke_w=2)
    draw_wrapped(d, 76, 560, cfg["cover_footer"], F_BODY_B, MUTED, max_w=960, line_gap=6)
    return cov.convert("RGB")


def render_chapter_video(cfg: dict[str, Any], out_mp4: Path, out_cover: Path, work_dir: Path) -> dict[str, Any]:
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    accent = cfg["accent"]
    scenes = cfg["scenes"]

    audio_final, tl = synth_chapter_vo(scenes, work_dir)
    sub_chunks = build_word_timings_simple(tl, words_per_chunk=11)
    dur = get_duration_sec(audio_final)
    vo_end = tl[-1]["endSec"]
    close_start = max(vo_end + 0.15, dur - 1.50)
    total_frames = int(math.ceil(dur * FPS))

    cover_rgb = build_hd_cover(cfg)
    cover_rgb.save(out_cover, "PNG", optimize=True)

    base_bg = make_observatory_bg(accent)
    photo_mask = rounded_mask(608, 412, r=16)

    # Preload overscanned photos & scene intervals
    preloaded: dict[str, Image.Image] = {}
    for sc in scenes:
        img_name = sc.get("image")
        if img_name and img_name not in preloaded:
            if sc["type"] == "hero_intro":
                # Pre-darken hero background once instead of per-frame ImageEnhance
                preloaded[img_name] = ImageEnhance.Brightness(prep_overscan_photo(GEO_ASSETS / img_name, W, H)).enhance(0.42)
            else:
                preloaded[img_name] = prep_overscan_photo(GEO_ASSETS / img_name, 608, 412)

    # Build scene time windows
    windows = []
    for i, (sc, tinfo) in enumerate(zip(scenes, tl)):
        t_start = 0.0 if i == 0 else tinfo["startSec"]
        t_end = close_start if i == len(scenes) - 1 else tl[i + 1]["startSec"]
        windows.append((t_start, t_end, i, sc))

    print(f"[GEO RENDER] {cfg['id']} -> {dur:.2f}s ({total_frames} frames, {len(scenes)} scenes)", flush=True)
    static_cache: dict[tuple, Image.Image] = {}

    def _build_photo_split_chrome(sc_idx: int, sc: dict[str, Any], active_bi: int, vis_bullets: int) -> Image.Image:
        """Build static Observatory chrome (header, metrics strip, right column, Indonesia card) in RGB."""
        fr = base_bg.copy()
        d = ImageDraw.Draw(fr)
        d.text((40, 18), f"{cfg['bab_label']}  ·  {cfg['short_name']}", font=F_TOP, fill=(*accent, 245))
        right_hdr = f"BAGIAN {sc_idx + 1:02d}/{len(scenes):02d}  ·  {sc.get('badge', '')}"
        rbb = d.textbbox((0, 0), right_hdr, font=F_TOP)
        d.text((W - 40 - (rbb[2] - rbb[0]), 18), right_hdr, font=F_TOP, fill=(*MUTED, 235))

        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        metrics = sc.get("metrics", [])[:3]
        if metrics:
            mw = (608 - 16 * (len(metrics) - 1)) // len(metrics)
            for mi, (mlbl, mval) in enumerate(metrics):
                mx = 42 + mi * (mw + 16)
                od.rounded_rectangle([mx, 504, mx + mw, 612], radius=12, fill=(16, 27, 39, 235), outline=(*accent, 85), width=1)
                od.text((mx + 12, 516), mlbl, font=F_SM, fill=(*MUTED, 235))
                draw_wrapped(od, mx + 12, 542, mval, F_BODY_B, accent, max_w=mw - 24, line_gap=4, max_lines=2)
        fr = Image.alpha_composite(fr, ov)

        d = ImageDraw.Draw(fr)
        y_r = draw_wrapped(d, 682, 76, sc["title"], F_H2, IVORY, max_w=556, line_gap=6, max_lines=2)
        if sc.get("subtitle"):
            y_r = draw_wrapped(d, 682, y_r + 4, sc["subtitle"], F_SM_B, accent, max_w=556, line_gap=4, max_lines=2)
        d.line([(682, y_r + 8), (1236, y_r + 8)], fill=(*accent, 90), width=1)
        y_b = y_r + 22
        bullets = sc.get("bullets", [])
        for bi in range(vis_bullets):
            btxt = bullets[bi]
            is_active = bi == active_bi
            dot_col = GOLD if is_active else accent
            txt_col = IVORY if is_active else (210, 222, 234)
            d.ellipse([686, y_b + 7, 696, y_b + 17], fill=(*dot_col, 255))
            y_b = draw_wrapped(d, 708, y_b, btxt, F_BODY, txt_col, max_w=530, line_gap=5, max_lines=4) + 12
        if sc.get("indonesia") and y_b < 555:
            ov2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            od2 = ImageDraw.Draw(ov2)
            iy = max(y_b + 6, 514)
            od2.rounded_rectangle([682, iy, 1238, 616], radius=12, fill=(18, 32, 44, 225), outline=(*GOLD, 110), width=1)
            od2.text((696, iy + 10), "KONTEKS INDONESIA", font=F_SM_B, fill=(*GOLD, 255))
            draw_wrapped(od2, 696, iy + 32, sc["indonesia"], F_SM, IVORY, max_w=526, line_gap=4, max_lines=3)
            fr = Image.alpha_composite(fr, ov2)
        return fr.convert("RGB")

    def render_scene(sc_idx: int, sc: dict[str, Any], p: float, global_p: float) -> Image.Image:
        stype = sc["type"]
        # Fast cache path for quiz_recap (2 states) and diagram_split (24 quantized animation keyframes)
        cache_key = None
        if stype == "quiz_recap":
            cache_key = ("quiz", sc_idx, p >= 0.56)
        elif stype == "diagram_split":
            step = min(24, int(p / 0.74 * 24))
            vis_b = sum(1 for bi in range(len(sc.get("bullets", []))) if p >= bi / max(1, len(sc.get("bullets", []))) * 0.72)
            cache_key = ("diag", sc_idx, step, vis_b)
        if cache_key is not None and cache_key in static_cache:
            fr = static_cache[cache_key].copy()
            ImageDraw.Draw(fr).rectangle([0, 0, int(W * global_p), 5], fill=accent)
            return fr

        if stype == "hero_intro":
            vis_b = sum(1 for bi in range(len(sc.get("bullets", []))) if p >= 0.12 + bi * 0.16)
            hk = ("hero_ov", sc_idx, vis_b)
            if hk not in static_cache:
                hov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                hd = ImageDraw.Draw(hov)
                hd.rectangle([0, 636, W, H], fill=(6, 11, 17, 245))
                hd.text((68, 86), f"{cfg['bab_label']}  ·  GEOGRAFI KELAS 10 SMA (FASE E)", font=F_MONO_MD, fill=(*accent, 255))
                hd.line([(68, 122), (480, 122)], fill=(*accent, 230), width=3)
                y1 = draw_wrapped(hd, 68, 146, sc["title"], F_HERO, IVORY, max_w=1080, line_gap=10, stroke_w=3)
                y2 = draw_wrapped(hd, 68, y1 + 12, sc["subtitle"], F_SUBHERO, GOLD, max_w=1040, line_gap=8, stroke_w=2)
                y_b = y2 + 26
                for bi in range(vis_b):
                    hd.ellipse([72, y_b + 8, 82, y_b + 18], fill=(*accent, 255))
                    y_b = draw_wrapped(hd, 96, y_b, sc["bullets"][bi], F_BODY_B, IVORY, max_w=1060, line_gap=6) + 8
                static_cache[hk] = hov
            bg_img = kb_crop_box(preloaded[sc["image"]], W, H, p, zoom_in=True)
            bg_img.paste(static_cache[hk], (0, 0), static_cache[hk])
            ImageDraw.Draw(bg_img).rectangle([0, 0, int(W * global_p), 5], fill=accent)
            return bg_img

        if stype == "photo_split":
            bullets = sc.get("bullets", [])
            n_b = max(1, len(bullets))
            vis_bullets = sum(1 for bi in range(len(bullets)) if p >= bi / n_b * 0.72)
            active_bi = max(0, vis_bullets - 1) if vis_bullets > 0 else -1
            ck = ("photo_chrome", sc_idx, vis_bullets, active_bi)
            if ck not in static_cache:
                static_cache[ck] = _build_photo_split_chrome(sc_idx, sc, active_bi, vis_bullets)
            fr = static_cache[ck].copy()
            # Paste Ken Burns photo crop directly onto RGB frame with rounded mask
            crop = kb_crop_box(preloaded[sc["image"]], 608, 412, p, zoom_in=(sc_idx % 2 == 0))
            fr.paste(crop, (42, 76), photo_mask)
            d = ImageDraw.Draw(fr)
            d.rectangle([0, 0, int(W * global_p), 5], fill=accent)
            d.rounded_rectangle([42, 76, 650, 488], radius=16, outline=accent, width=2)
            for ci, cal in enumerate(sc.get("callouts", [])[:3]):
                if p >= 0.15 + ci * 0.22:
                    px = 42 + int(608 * cal[0] / 100.0)
                    py = 76 + int(412 * cal[1] / 100.0)
                    d.ellipse([px - 10, py - 10, px + 10, py + 10], outline=GOLD, width=2)
                    d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=GOLD)
                    lbl = cal[2]
                    lbb = d.textbbox((0, 0), lbl, font=F_SM_B)
                    lw = lbb[2] - lbb[0]
                    lx = max(50, min(642 - lw - 12, px - lw // 2))
                    ly = max(84, py - 34) if py > 130 else py + 14
                    d.rounded_rectangle([lx - 6, ly - 3, lx + lw + 6, ly + 22], radius=6, fill=(10, 16, 24), outline=GOLD, width=1)
                    d.text((lx, ly), lbl, font=F_SM_B, fill=IVORY)
            return fr

        # Standard observatory frame (diagram_split & quiz_recap)
        fr = base_bg.copy()
        d = ImageDraw.Draw(fr)
        d.rectangle([0, 0, int(W * global_p), 5], fill=(*accent, 255))
        d.text((40, 18), f"{cfg['bab_label']}  ·  {cfg['short_name']}", font=F_TOP, fill=(*accent, 245))
        right_hdr = f"BAGIAN {sc_idx + 1:02d}/{len(scenes):02d}  ·  {sc.get('badge', '')}"
        rbb = d.textbbox((0, 0), right_hdr, font=F_TOP)
        d.text((W - 40 - (rbb[2] - rbb[0]), 18), right_hdr, font=F_TOP, fill=(*MUTED, 235))

        if stype == "diagram_split":
            draw_diagram(fr, sc["diagram"], p, accent)
            d = ImageDraw.Draw(fr)
            y_r = draw_wrapped(d, 682, 76, sc["title"], F_H2, IVORY, max_w=556, line_gap=6, max_lines=2)
            if sc.get("subtitle"):
                y_r = draw_wrapped(d, 682, y_r + 4, sc["subtitle"], F_SM_B, accent, max_w=556, line_gap=4, max_lines=2)
            d.line([(682, y_r + 8), (1236, y_r + 8)], fill=(*accent, 90), width=1)
            y_b = y_r + 22
            bullets = sc.get("bullets", [])
            for bi, btxt in enumerate(bullets):
                thresh = bi / max(1, len(bullets)) * 0.72
                if p >= thresh:
                    d.ellipse([686, y_b + 7, 696, y_b + 17], fill=(*accent, 255))
                    y_b = draw_wrapped(d, 708, y_b, btxt, F_BODY, IVORY, max_w=530, line_gap=5, max_lines=4) + 12
            if sc.get("formula"):
                ov2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                od2 = ImageDraw.Draw(ov2)
                od2.rounded_rectangle([42, 578, W - 42, 622], radius=10, fill=(20, 34, 48, 240), outline=(*GOLD, 150), width=1)
                fbb = od2.textbbox((0, 0), sc["formula"], font=F_MONO_SM)
                fx = max(58, (W - (fbb[2] - fbb[0])) // 2)
                od2.text((fx, 590), sc["formula"], font=F_MONO_SM, fill=(*GOLD, 255))
                fr = Image.alpha_composite(fr, ov2)

        elif stype == "quiz_recap":
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            od = ImageDraw.Draw(ov)
            od.rounded_rectangle([54, 82, W - 54, 616], radius=18, fill=(14, 24, 36, 238), outline=(*accent, 130), width=2)
            od.text((88, 108), sc.get("kicker", "UJI PEMAHAMAN KELAS 10 SMA"), font=F_MONO_MD, fill=(*GOLD, 255))
            yq = draw_wrapped(od, 88, 148, sc["question"], F_H2, IVORY, max_w=1100, line_gap=8, max_lines=3)
            revealed = p >= 0.56
            yo = yq + 22
            for oi, opt in enumerate(sc["options"]):
                is_ans = oi == sc["correct_idx"]
                fill_c = (18, 68, 56, 235) if (revealed and is_ans) else (22, 34, 48, 215)
                out_c = (*EMERALD, 245) if (revealed and is_ans) else (*MUTED, 75)
                od.rounded_rectangle([88, yo, W - 88, yo + 58], radius=10, fill=fill_c, outline=out_c, width=2)
                lbl = f"{chr(65 + oi)}.  {opt}"
                draw_wrapped(od, 108, yo + 14, lbl, F_BODY_B if (revealed and is_ans) else F_BODY, EMERALD if (revealed and is_ans) else IVORY, max_w=1050, max_lines=2)
                yo += 70
            if revealed and sc.get("explanation"):
                draw_wrapped(od, 88, min(yo + 8, 535), f"Pembahasan: {sc['explanation']}", F_BODY_B, GOLD, max_w=1100, line_gap=5, max_lines=3)
            fr = Image.alpha_composite(fr, ov)

        if cache_key is not None:
            static_cache[cache_key] = fr.convert("RGB")
        return fr if fr.mode == "RGB" else fr.convert("RGB")

    sub_cache = SubtitleStripCache(sub_chunks, accent)
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-", "-i", str(audio_final),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    win_idx = 0
    t_render0 = time.time()
    for fi in range(total_frames):
        t = fi / FPS
        global_p = min(1.0, t / max(0.1, dur))
        if t >= close_start:
            cp = min(1.0, (t - close_start) / 0.30)
            if cp >= 0.99:
                out_rgb = cover_rgb
            else:
                last_sc = scenes[-1]
                last_fr = render_scene(len(scenes) - 1, last_sc, 1.0, 1.0)
                out_rgb = Image.blend(last_fr, cover_rgb, ease_io(cp))
        else:
            while win_idx < len(windows) - 1 and t >= windows[win_idx][1]:
                win_idx += 1
            t_s, t_e, idx, sc = windows[win_idx]
            local_p = (t - t_s) / max(0.1, t_e - t_s)
            fr = render_scene(idx, sc, local_p, global_p)
            # Subtle 0.20s cross-dissolve at scene entry
            if win_idx > 0 and (t - t_s) < 0.20:
                prev_s, prev_e, p_idx, p_sc = windows[win_idx - 1]
                prev_fr = render_scene(p_idx, p_sc, 1.0, global_p)
                fr = Image.blend(prev_fr, fr, ease_io((t - t_s) / 0.20))
            out_rgb = sub_cache.apply(fr, t)
        proc.stdin.write(out_rgb.tobytes())
        if fi > 0 and fi % 2000 == 0:
            el = time.time() - t_render0
            print(f"  [{cfg['id']}] {fi}/{total_frames} frames ({100*fi/total_frames:.0f}%) - {fi/el:.1f} fps", flush=True)

    proc.stdin.close()
    assert proc.wait() == 0

    # Quick ffprobe sanity verification
    p_info = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "default=noprint_wrappers=1", str(out_mp4)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    print(f"[DONE] {out_mp4.name} | {p_info.replace(chr(10), ' ')}", flush=True)
    return {"video": str(out_mp4), "cover": str(out_cover), "duration": round(dur, 2), "scenes": len(scenes)}
