"""Precision textbook-grade scientific diagram library for Geografi Kelas 10 SMA (Bab 4, 5, 6).

Every diagram draws cleanly inside a (vw x vh) = (640 x 468) RGBA panel starting at (0, 0),
with crisp Indonesian labels, balanced spacing, and zero text overlap.
"""
from __future__ import annotations

import math
from typing import Callable
from PIL import Image, ImageDraw, ImageFont

FONT_DIR = "/usr/share/fonts/truetype/crosextra"
MONO_PATH = "/home/antigravity/atrisnicko17-ops/TikTok-Chess-Video-Studio/catur/Skandal Dunia Catur/assets/fonts/CourierPrime-Bold.ttf"


def _font(size: int, bold: bool = False, mono: bool = False) -> ImageFont.FreeTypeFont:
    from pathlib import Path
    if mono:
        cands = [
            Path("C:/Windows/Fonts/courbd.ttf"),
            Path("C:/Windows/Fonts/consolab.ttf"),
            Path("/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"),
        ]
    elif bold:
        cands = [
            Path("C:/Windows/Fonts/calibrib.ttf"),
            Path("C:/Windows/Fonts/arialbd.ttf"),
            Path(f"{FONT_DIR}/Carlito-Bold.ttf"),
        ]
    else:
        cands = [
            Path("C:/Windows/Fonts/calibri.ttf"),
            Path("C:/Windows/Fonts/arial.ttf"),
            Path(f"{FONT_DIR}/Carlito-Regular.ttf"),
        ]
    for p in cands:
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size)
            except Exception:
                pass
    return ImageFont.load_default()


F_T = _font(20, True)
F_B = _font(16, True)
F_R = _font(14, False)
F_S = _font(13, True)
F_XS = _font(12, False)
F_M = _font(13, False, mono=True)
F_BIG = _font(26, True)

IVORY = (242, 246, 250)
MUTED = (165, 184, 204)
GOLD = (245, 196, 81)
CYAN = (56, 189, 248)
TEAL = (20, 184, 166)
EMERALD = (52, 211, 153)
CORAL = (239, 98, 98)
ORANGE = (234, 118, 56)
PURPLE = (168, 120, 245)
PANEL = (13, 22, 33)
CARD = (20, 32, 46)


def _wrap(d: ImageDraw.ImageDraw, x: int, y: int, text: str, font: ImageFont.FreeTypeFont, color: tuple, max_w: int, gap: int = 3, max_lines: int = 4) -> int:
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = f"{cur} {w}".strip()
        if d.textbbox((0, 0), cand, font=font)[2] <= max_w:
            cur = cand
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    yy = y
    for ln in lines[:max_lines]:
        d.text((x, yy), ln, font=font, fill=color)
        bb = d.textbbox((0, 0), "Ag", font=font)
        yy += (bb[3] - bb[1]) + gap
    return yy


def _arrow(d: ImageDraw.ImageDraw, x1: float, y1: float, x2: float, y2: float, color: tuple, width: int = 3, head: int = 10) -> None:
    d.line([(x1, y1), (x2, y2)], fill=color, width=width)
    ang = math.atan2(y2 - y1, x2 - x1)
    p1 = (x2 - head * math.cos(ang - 0.45), y2 - head * math.sin(ang - 0.45))
    p2 = (x2 - head * math.cos(ang + 0.45), y2 - head * math.sin(ang + 0.45))
    d.polygon([(x2, y2), p1, p2], fill=color)


def _center_text(d: ImageDraw.ImageDraw, cx: float, y: float, text: str, font: ImageFont.FreeTypeFont, color: tuple) -> None:
    bb = d.textbbox((0, 0), text, font=font)
    d.text((cx - (bb[2] - bb[0]) / 2, y), text, font=font, fill=color)


# ===========================================================================
# LITOSFER DIAGRAMS (Bab 4)
# ===========================================================================
def d_earth_layers(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    cx, cy = int(vw * 0.50), vh - 46
    rings = [
        (332, (224, 109, 59)),
        (288, (234, 88, 12)),
        (190, (251, 191, 36)),
        (102, (254, 240, 138)),
    ]
    for rad, col in rings:
        d.pieslice([cx - rad, cy - rad, cx + rad, cy + rad], start=216, end=324, fill=col, outline=(10, 16, 24), width=2)
    labels = [
        (24, 52, "Kerak Bumi (0–70 km)", "Sial 2,7 g/cm³ · Sima 3,0 g/cm³", (224, 109, 59)),
        (24, 102, "Diskontinuitas Moho", "Batas Kerak ↔ Mantel", MUTED),
        (24, 158, "Mantel / Astenosfer", "70–2.900 km · 82% Volume Bumi", (249, 135, 52)),
        (24, 224, "Diskontinuitas Gutenberg (2.900 km)", "Gelombang S BERHENTI (Batas Cair!)", GOLD),
        (24, 286, "Inti Luar Cair (Fe–Ni)", "2.900–5.150 km · Geodinamo Magnet", (251, 191, 36)),
        (24, 344, "Diskontinuitas Lehmann (5.150 km)", "Batas Cair ↔ Inti Dalam Padat", MUTED),
        (24, 396, "Inti Dalam Padat (6.371 km)", "Suhu ~6.000 °C · Tekanan >3,6 juta atm", (254, 240, 138)),
    ]
    for lx, ly, t1, t2, col in labels:
        d.text((lx, ly), t1, font=F_S, fill=col, stroke_width=2, stroke_fill=(8, 12, 18))
        d.text((lx, ly + 17), t2, font=F_XS, fill=IVORY, stroke_width=2, stroke_fill=(8, 12, 18))


def d_seismic_waves(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Gelombang Seismik P & S Membongkar Isi Bumi", F_B, GOLD)
    cx, cy, r_earth = vw // 2, 260, 158
    d.ellipse([cx - r_earth, cy - r_earth, cx + r_earth, cy + r_earth], fill=(64, 42, 30), outline=accent, width=3)
    d.ellipse([cx - 110, cy - 110, cx + 110, cy + 110], fill=(180, 95, 24), outline=ORANGE, width=2)
    d.ellipse([cx - 66, cy - 66, cx + 66, cy + 66], fill=(245, 196, 81), outline=GOLD, width=2)
    d.ellipse([cx - 28, cy - 28, cx + 28, cy + 28], fill=(254, 245, 175), outline=IVORY, width=2)
    # Epicenter top
    ex, ey = cx, cy - r_earth
    d.ellipse([ex - 8, ey - 8, ex + 8, ey + 8], fill=CORAL, outline=IVORY, width=2)
    _center_text(d, ex, ey - 28, "Sumber Gempa (Episentrum)", F_XS, CORAL)
    # P-wave path through outer core (solid/liquid!)
    _arrow(d, ex - 6, ey + 8, cx - 44, cy + 146, EMERALD, 3, 9)
    _arrow(d, ex + 6, ey + 8, cx + 44, cy + 146, EMERALD, 3, 9)
    # S-wave stops at outer core boundary (2900 km)!
    d.line([(ex - 10, ey + 10), (cx - 62, cy - 22)], fill=CORAL, width=3)
    d.line([(ex + 10, ey + 10), (cx + 62, cy - 22)], fill=CORAL, width=3)
    for sx, sy in [(cx - 62, cy - 22), (cx + 62, cy - 22)]:
        d.line([(sx - 7, sy - 7), (sx + 7, sy + 7)], fill=CORAL, width=3)
        d.line([(sx - 7, sy + 7), (sx + 7, sy - 7)], fill=CORAL, width=3)
    # Bottom legend cards
    d.rounded_rectangle([26, 428, 306, 456], radius=6, fill=(14, 52, 42), outline=EMERALD, width=1)
    d.text((38, 434), "Gel. P (Primer): Tembus Padat & Cair", font=F_XS, fill=EMERALD)
    d.rounded_rectangle([324, 428, vw - 26, 456], radius=6, fill=(64, 24, 26), outline=CORAL, width=1)
    d.text((336, 434), "Gel. S: STOP di 2.900 km (Inti Luar Cair)", font=F_XS, fill=CORAL)


def d_sial_vs_sima(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Perbandingan Kerak Benua (Sial) vs Samudra (Sima)", F_B, GOLD)
    # Left card: Sial
    d.rounded_rectangle([28, 92, 308, 360], radius=12, fill=CARD, outline=ORANGE, width=2)
    _center_text(d, 168, 108, "KERAK BENUA (SIAL)", F_B, ORANGE)
    d.rectangle([58, 144, 278, 224], fill=(166, 118, 86), outline=IVORY, width=1)
    _center_text(d, 168, 174, "GRANIT (Terang)", F_S, IVORY)
    d.text((46, 242), "• Unsur: Silisium + Aluminium", font=F_R, fill=IVORY)
    d.text((46, 270), "• Tebal: 30 – 70 km (Tebal)", font=F_R, fill=IVORY)
    d.text((46, 298), "• Massa Jenis: 2,7 g/cm³", font=F_S, fill=EMERALD)
    d.text((46, 326), "• Sifat: Lebih Ringan (Terapung)", font=F_XS, fill=MUTED)
    # Right card: Sima
    d.rounded_rectangle([332, 92, vw - 28, 360], radius=12, fill=CARD, outline=CYAN, width=2)
    _center_text(d, 472, 108, "KERAK SAMUDRA (SIMA)", F_B, CYAN)
    d.rectangle([362, 172, 582, 210], fill=(52, 72, 92), outline=CYAN, width=1)
    _center_text(d, 472, 182, "BASALT (Gelap)", F_S, IVORY)
    d.text((350, 242), "• Unsur: Silisium + Magnesium", font=F_R, fill=IVORY)
    d.text((350, 270), "• Tebal: 5 – 10 km (Tipis)", font=F_R, fill=IVORY)
    d.text((350, 298), "• Massa Jenis: 3,0 g/cm³", font=F_S, fill=GOLD)
    d.text((350, 326), "• Sifat: Lebih Berat (Menunjam)", font=F_XS, fill=MUTED)
    # Bottom rule banner
    d.rounded_rectangle([28, 382, vw - 28, 444], radius=10, fill=(24, 38, 52), outline=GOLD, width=2)
    _center_text(d, vw / 2, 394, "SAAT BERTUMBUKAN: Sima (3,0) MENUNJAM ke bawah Sial (2,7)", F_S, GOLD)
    _center_text(d, vw / 2, 418, "→ Terbentuk Zona Subduksi, Palung Jawa & Busur Gunung Api", F_XS, IVORY)


def d_convection_geodynamo(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Arus Konveksi Astenosfer & Efek Geodinamo", F_B, GOLD)
    # Top half: Convection cells moving plates
    d.rounded_rectangle([26, 86, vw - 26, 260], radius=12, fill=CARD, outline=ORANGE, width=2)
    d.text((42, 98), "1. Astenosfer (100–400 km): Mesin Penggerak Lempeng", font=F_S, fill=ORANGE)
    # Two plates moving apart
    d.rectangle([60, 134, 296, 158], fill=(120, 88, 68), outline=IVORY, width=1)
    d.rectangle([344, 134, 580, 158], fill=(120, 88, 68), outline=IVORY, width=1)
    _arrow(d, 260, 126, 140, 126, GOLD, 3, 9)
    _arrow(d, 380, 126, 500, 126, GOLD, 3, 9)
    # Rising plume & convection loops
    _arrow(d, 320, 238, 320, 142, CORAL, 4, 10)
    d.arc([160, 166, 305, 240], start=0, end=300, fill=ORANGE, width=3)
    d.arc([335, 166, 480, 240], start=240, end=180, fill=ORANGE, width=3)
    _center_text(d, 160, 238, "Indo-Australia: ~7 cm/thn (Utara)", F_XS, IVORY)
    _center_text(d, 480, 238, "Pasifik: ~10 cm/thn (Barat)", F_XS, IVORY)
    # Bottom half: Geodynamo magnetic shield
    d.rounded_rectangle([26, 278, vw - 26, 448], radius=12, fill=CARD, outline=CYAN, width=2)
    d.text((42, 290), "2. Inti Luar Cair (Fe–Ni): Efek Geodinamo Magnet Bumi", font=F_S, fill=CYAN)
    cx, cy = 220, 378
    for rr in [68, 52]:
        d.arc([cx - rr * 1.4, cy - rr, cx + rr * 1.4, cy + rr], start=0, end=360, fill=CYAN, width=2)
    d.ellipse([cx - 28, cy - 28, cx + 28, cy + 28], fill=(245, 196, 81), outline=IVORY, width=2)
    d.text((cx - 16, cy - 8), "Fe-Ni", font=F_XS, fill=(10, 16, 24))
    _arrow(d, 58, 355, 128, 365, GOLD, 3, 9)
    _arrow(d, 58, 398, 128, 388, GOLD, 3, 9)
    d.text((345, 336), "Badai Matahari dibelokkan", font=F_S, fill=GOLD)
    d.text((345, 360), "oleh Magnetosfer sehingga", font=F_R, fill=IVORY)
    d.text((345, 382), "atmosfer Bumi tetap aman!", font=F_R, fill=EMERALD)


def d_rock_cycle(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    cx, cy = vw // 2, vh // 2 + 12
    rad = 148
    nodes = [
        (cx, cy - rad, "MAGMA", "700–1.300 °C", CORAL),
        (cx + rad + 52, cy, "BATUAN BEKU", "Granit · Basalt", ORANGE),
        (cx, cy + rad, "BATUAN SEDIMEN", "Pasir · Gamping", GOLD),
        (cx - rad - 52, cy, "METAMORF", "Marmer · Kuarsit", PURPLE),
    ]
    d.arc([cx - rad, cy - rad, cx + rad, cy + rad], start=-90, end=270, fill=accent, width=4)
    # Process arrows / labels
    _center_text(d, cx + 115, cy - 110, "Pendinginan", F_XS, ORANGE)
    _center_text(d, cx + 118, cy + 92, "Pelapukan/Litifikasi", F_XS, GOLD)
    _center_text(d, cx - 120, cy + 92, "Suhu & Tekanan", F_XS, PURPLE)
    _center_text(d, cx - 110, cy - 110, "Pelelehan (Melt)", F_XS, CORAL)
    for nx, ny, title, sub, col in nodes:
        d.rounded_rectangle([nx - 88, ny - 32, nx + 88, ny + 32], radius=12, fill=CARD, outline=col, width=3)
        _center_text(d, nx, ny - 20, title, F_S, col)
        _center_text(d, nx, ny + 4, sub, F_XS, IVORY)
    _center_text(d, cx, cy - 10, "SIKLUS BATUAN", F_B, IVORY)


def d_rock_types(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Klasifikasi 3 Kelompok Batuan Utama", F_B, GOLD)
    cols = [
        ("BATUAN BEKU", ORANGE, ["• Beku Dalam (Plutonik):\n  Granit, Gabro", "• Beku Korok (Gang):\n  Porfir, Diabas", "• Beku Luar (Ekstrusif):\n  Basalt, Andesit, Obsidian"]),
        ("BATUAN SEDIMEN", GOLD, ["• Klastik (Mekanik):\n  Konglomerat, Batu Pasir", "• Kimiawi (Pelarutan):\n  Stalaktit, Stalagmit", "• Organik (Biogenik):\n  Gamping, Batu Bara"]),
        ("BATUAN METAMORF", PURPLE, ["• Kontak (Suhu Tinggi):\n  Gamping → Marmer\n  Pasir → Kuarsit", "• Dinamo (Tekanan):\n  Sabak (Slate)", "• Regional: Genes, Sekis"]),
    ]
    cw = 186
    for i, (title, col, items) in enumerate(cols):
        x0 = 26 + i * (cw + 15)
        d.rounded_rectangle([x0, 92, x0 + cw, 434], radius=12, fill=CARD, outline=col, width=2)
        _center_text(d, x0 + cw / 2, 110, title, F_S, col)
        d.line([(x0 + 16, 138), (x0 + cw - 16, 138)], fill=col, width=1)
        yy = 158
        for it in items:
            for ln in it.split("\n"):
                d.text((x0 + 14, yy), ln, font=F_XS, fill=IVORY)
                yy += 20
            yy += 16


def d_epirogenesa(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Epirogenesa: Gerak Lambat di Wilayah Luas", F_B, GOLD)
    # Positif
    d.rounded_rectangle([26, 92, 308, 432], radius=12, fill=CARD, outline=CORAL, width=2)
    _center_text(d, 167, 110, "EPIROGENESA POSITIF", F_S, CORAL)
    d.rectangle([48, 198, 286, 290], fill=(14, 72, 108))
    d.rectangle([48, 240, 178, 330], fill=(128, 92, 66), outline=IVORY, width=1)
    _arrow(d, 112, 164, 112, 232, CORAL, 4, 10)
    _center_text(d, 230, 182, "Laut tampak", F_XS, CYAN)
    _center_text(d, 230, 198, "NAIK", F_S, CYAN)
    _wrap(d, 44, 346, "Daratan TURUN perlahan sehingga garis pantai bergeser ke darat.\nContoh: Maluku Barat Daya.", F_XS, IVORY, 250, 4, 4)
    # Negatif
    d.rounded_rectangle([332, 92, vw - 26, 432], radius=12, fill=CARD, outline=EMERALD, width=2)
    _center_text(d, 473, 110, "EPIROGENESA NEGATIF", F_S, EMERALD)
    d.rectangle([354, 234, 592, 290], fill=(14, 72, 108))
    d.rectangle([354, 182, 484, 330], fill=(128, 92, 66), outline=IVORY, width=1)
    _arrow(d, 418, 252, 418, 172, EMERALD, 4, 10)
    _center_text(d, 536, 212, "Laut tampak", F_XS, CYAN)
    _center_text(d, 536, 228, "SURUT", F_S, CYAN)
    _wrap(d, 350, 346, "Daratan NAIK perlahan membentuk teras pantai bertingkat.\nContoh: Pulau Buton & Timor.", F_XS, IVORY, 250, 4, 4)


def d_seisme_tsunami(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Seisme, 4 Syarat Tsunami & Mitigasi Gempa", F_B, GOLD)
    # Top: Hiposentrum -> Episentrum visual
    d.rounded_rectangle([26, 86, vw - 26, 240], radius=12, fill=CARD, outline=ORANGE, width=2)
    d.rectangle([42, 126, vw - 42, 226], fill=(64, 52, 44))
    d.line([(42, 126), (vw - 42, 126)], fill=EMERALD, width=3)
    cx = vw // 2 - 40
    # Concentric wave rings
    for r in [18, 36, 54]:
        d.ellipse([cx - r, 194 - r, cx + r, 194 + r], outline=GOLD, width=2)
    d.ellipse([cx - 7, 187, cx + 7, 201], fill=CORAL)
    d.ellipse([cx - 7, 119, cx + 7, 133], fill=CYAN)
    _arrow(d, cx, 186, cx, 134, IVORY, 2, 8)
    d.text((cx + 18, 102), "EPISENTRUM (Titik Permukaan)", font=F_XS, fill=CYAN)
    d.text((cx + 62, 184), "HIPOSENTRUM (Pusat Gempa)", font=F_XS, fill=CORAL)
    # Bottom left: 4 syarat tsunami
    d.rounded_rectangle([26, 256, 330, 444], radius=12, fill=(46, 22, 24), outline=CORAL, width=2)
    d.text((42, 270), "4 SYARAT TSUNAMI TEKTONIK:", font=F_S, fill=CORAL)
    for i, s in enumerate(["1. Episentrum di dasar laut", "2. Kedalaman dangkal (< 60 km)", "3. Magnitudo besar (>= M 7,0)", "4. Jenis patahan vertikal (naik/turun)"]):
        d.text((42, 304 + i * 30), s, font=F_R, fill=IVORY)
    # Bottom right: Drop Cover Hold On
    d.rounded_rectangle([346, 256, vw - 26, 444], radius=12, fill=(14, 46, 42), outline=EMERALD, width=2)
    d.text((362, 270), "SAAT GEMPA (RESPON CEPAT):", font=F_S, fill=EMERALD)
    for i, (t, desc) in enumerate([("DROP", "Merunduk ke lantai"), ("COVER", "Lindungi kepala di bawah meja"), ("HOLD ON", "Berpegangan sampai reda")]):
        d.text((362, 306 + i * 42), f"• {t}:", font=F_S, fill=GOLD)
        d.text((442, 307 + i * 42), desc, font=F_XS, fill=IVORY)


def d_eksogen_weathering(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Tenaga Eksogen: Pelapukan & 4 Jenis Erosi", F_B, GOLD)
    d.rounded_rectangle([26, 86, vw - 26, 240], radius=12, fill=CARD, outline=ORANGE, width=2)
    d.text((42, 100), "A. PELAPUKAN (Weathering — Hancur di Tempat / in situ)", font=F_S, fill=ORANGE)
    cards = [("FISIK / MEKANIS", "Perubahan suhu,\npembekuan air", CYAN), ("KIMIAWI", "Pelarutan batu kapur\n(gua karst & stalaktit)", GOLD), ("BIOLOGIS", "Akar pohon & lumut\nmeretakkan batuan", EMERALD)]
    for i, (t, s, c) in enumerate(cards):
        x0 = 42 + i * 190
        d.rounded_rectangle([x0, 134, x0 + 174, 224], radius=8, fill=(14, 22, 32), outline=c, width=1)
        _center_text(d, x0 + 87, 146, t, F_XS, c)
        _center_text(d, x0 + 87, 174, s.split("\n")[0], F_XS, IVORY)
        _center_text(d, x0 + 87, 192, s.split("\n")[1], F_XS, MUTED)

    d.rounded_rectangle([26, 256, vw - 26, 444], radius=12, fill=CARD, outline=CYAN, width=2)
    d.text((42, 270), "B. EROSI (Pengikisan + Pemindahan Material)", font=F_S, fill=CYAN)
    er = [("ABLASI", "Air Sungai", "Lembah V / Ngarai", CYAN), ("ABRASI", "Ombak Laut", "Tebing Curam (Cliff)", TEAL), ("DEFLASI", "Angin", "Batu Jamur / Gurun", GOLD), ("EKSARASI", "Gletser Es", "Lembah Huruf U", PURPLE)]
    for i, (nm, ag, res, c) in enumerate(er):
        x0 = 42 + (i % 2) * 284
        y0 = 304 + (i // 2) * 66
        d.rounded_rectangle([x0, y0, x0 + 270, y0 + 54], radius=8, fill=(14, 22, 32), outline=c, width=1)
        d.text((x0 + 14, y0 + 8), f"{nm}  ·  {ag}", font=F_S, fill=c)
        d.text((x0 + 14, y0 + 30), f"Hasil: {res}", font=F_XS, fill=IVORY)


def d_soil_horizons(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 40, "Profil Vertikal Horizon Tanah (O – A – E – B – C – R)", F_B, GOLD)
    horizons = [
        ("O", "Organik / Serasah Daun & Humus", 44, (58, 42, 28)),
        ("A", "Topsoil — Kaya Humus (Paling Subur)", 66, (96, 66, 40)),
        ("E", "Eluviasi — Zona Pencucian Mineral", 52, (148, 124, 96)),
        ("B", "Subsoil — Penimbunan Liat & Oksida Fe", 76, (166, 98, 56)),
        ("C", "Regolit — Batuan Induk Mulai Lapuk", 66, (124, 106, 92)),
        ("R", "Bedrock — Batuan Induk Pejal", 66, (72, 78, 88)),
    ]
    y0 = 78
    for code, desc, hh, col in horizons:
        d.rectangle([38, y0, 146, y0 + hh - 4], fill=col, outline=(220, 226, 235), width=1)
        _center_text(d, 92, y0 + hh // 2 - 14, code, F_BIG, IVORY)
        d.text((168, y0 + hh // 2 - 10), desc, font=F_B, fill=IVORY)
        y0 += hh


def d_soil_factors_types(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "5 Faktor Pedogenesis & Jenis Tanah Utama Indonesia", F_B, GOLD)
    # 5 Jenny factors strip
    d.rounded_rectangle([26, 82, vw - 26, 174], radius=10, fill=CARD, outline=GOLD, width=2)
    d.text((42, 92), "5 FAKTOR HANS JENNY:  Iklim · Organisme · Bahan Induk · Topografi · Waktu", font=F_XS, fill=GOLD)
    # Composition bars
    comp = [("Mineral 45%", 0.45, ORANGE), ("Air 25%", 0.25, CYAN), ("Udara 25%", 0.25, MUTED), ("Humus 5%", 0.05, EMERALD)]
    bx = 42
    for lbl, f, c in comp:
        bw = int((vw - 84) * f)
        d.rectangle([bx, 122, bx + bw - 2, 154], fill=c)
        if bw > 56:
            _center_text(d, bx + bw / 2, 130, lbl, F_XS, (10, 16, 24))
        bx += bw
    # 4 Soil types Indonesia
    types = [
        ("ANDOSOL (Vulkanik)", "Abu gunung api · Sangat subur\n(Jawa, Bali, Sumatera, Halmahera)", ORANGE),
        ("ALUVIAL (Endapan)", "Lumpur sungai di dataran rendah\n& delta · Ideal untuk persawahan", CYAN),
        ("PODSOLIK MERAH KUNING", "Curah hujan tinggi (leaching) → masam\n(Papua, Kalimantan, Sumatera)", CORAL),
        ("GAMBUT (Organosol)", "Rawa tergenang · Penyimpan karbon\nalami raksasa (rentan karhutla)", EMERALD),
    ]
    for i, (t, desc, c) in enumerate(types):
        x0 = 26 + (i % 2) * 300
        y0 = 196 + (i // 2) * 124
        d.rounded_rectangle([x0, y0, x0 + 286, y0 + 108], radius=10, fill=CARD, outline=c, width=2)
        d.text((x0 + 14, y0 + 14), t, font=F_S, fill=c)
        _wrap(d, x0 + 14, y0 + 44, desc, F_XS, IVORY, 258, 4, 3)


def d_soil_conservation_agencies(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Konservasi Tanah & Lembaga Data Geologi RI", F_B, GOLD)
    items = [
        ("VEGETATIF", "Reboisasi, rumput vetiver,\ntanaman penutup (cover crop)", EMERALD),
        ("MEKANIK", "Terasering lereng, biopori,\ncontour plowing & check dam", CYAN),
        ("KIMIAWI", "Pengapuran dolomit untuk\nmenetralkan pH tanah masam", GOLD),
    ]
    for i, (t, desc, c) in enumerate(items):
        x0 = 26 + i * 200
        d.rounded_rectangle([x0, 96, x0 + 188, 250], radius=12, fill=CARD, outline=c, width=2)
        _center_text(d, x0 + 94, 118, t, F_B, c)
        d.line([(x0 + 18, 150), (x0 + 170, 150)], fill=c, width=1)
        _wrap(d, x0 + 16, 168, desc, F_XS, IVORY, 156, 5, 4)
    # Agencies
    d.rounded_rectangle([26, 274, vw - 26, 434], radius=12, fill=(18, 30, 44), outline=accent, width=2)
    d.text((42, 290), "LEMBAGA RESMI PEMETAAN & KEBENCANAAN GEOLOGI:", font=F_S, fill=accent)
    ag = [
        ("PVMBG & Badan Geologi ESDM", "Peta KRB Gunung Api & aplikasi MAGMA Indonesia"),
        ("BIG (Badan Informasi Geospasial)", "Peta Rupa Bumi Indonesia (RBI) & data DEMNAS"),
        ("BMKG & BNPB", "Peringatan dini gempa/tsunami & koordinasi evakuasi"),
    ]
    for i, (n, r) in enumerate(ag):
        d.text((42, 326 + i * 32), f"• {n}:", font=F_S, fill=GOLD)
        d.text((294, 327 + i * 32), r, font=F_XS, fill=IVORY)


# ===========================================================================
# ATMOSFER DIAGRAMS (Bab 5)
# ===========================================================================
def d_air_composition(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Komposisi Gas Udara Kering Atmosfer Bumi", F_B, GOLD)
    gases = [
        ("Nitrogen (N₂)", "78,08%", 0.7808, CYAN, "Pengencer oksigen & nutrisi tanaman"),
        ("Oksigen (O₂)", "20,95%", 0.2095, EMERALD, "Respirasi makhluk hidup & pembakaran"),
        ("Argon (Ar)", "0,93%", 0.05, PURPLE, "Gas mulia inert pelindung reaksi"),
        ("CO₂ & Gas Lain", "0,04%", 0.025, CORAL, "Fotosintesis & pengatur efek rumah kaca"),
    ]
    y = 104
    for nm, pct, frac, c, desc in gases:
        d.text((34, y), f"{nm}  —  {pct}", font=F_B, fill=c)
        d.rectangle([34, y + 28, vw - 34, y + 52], fill=(24, 38, 52))
        d.rectangle([34, y + 28, 34 + max(12, int((vw - 68) * frac)), y + 52], fill=c)
        d.text((34, y + 56), desc, font=F_XS, fill=IVORY)
        y += 88


def d_atmo_temp_profile(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    layers = [
        ("Eksosfer (>500 km)", "Orbit Satelit Himawari / GPS", (129, 140, 248)),
        ("Termosfer (85–500 km)", "Ionosfer Radio & Aurora (>1.000 °C)", (45, 212, 191)),
        ("Mesosfer (50–85 km)", "Terdingin (-90 °C) · Ablasi Meteor", (99, 102, 241)),
        ("Stratosfer (12–50 km)", "Ozon O₃ · Jalur Jet (0 °C)", (14, 165, 233)),
        ("Troposfer (0–12 km)", "Cuaca Harian · -0,6 °C / 100 m", (56, 189, 248)),
    ]
    band_h, y_top = 74, 48
    for idx, (name, sub, col) in enumerate(layers):
        yy = y_top + idx * band_h
        d.rectangle([24, yy, vw - 24, yy + band_h - 4], fill=(col[0] // 5, col[1] // 5, col[2] // 5), outline=col, width=1)
        d.text((38, yy + 12), name, font=F_B, fill=col)
        d.text((38, yy + 38), sub, font=F_XS, fill=IVORY)
    pts = [(520, y_top + 4 * band_h + 58), (420, y_top + 3 * band_h + 66), (505, y_top + 2 * band_h + 66), (380, y_top + 1 * band_h + 66), (570, y_top + 14)]
    for i in range(len(pts) - 1):
        d.line([pts[i], pts[i + 1]], fill=GOLD, width=5)
        d.ellipse([pts[i][0] - 5, pts[i][1] - 5, pts[i][0] + 5, pts[i][1] + 5], fill=GOLD)
    d.text((380, vh - 36), "Kurva Profil Suhu Vertikal (Zig-Zag)", font=F_XS, fill=GOLD)


def d_weather_6_elements(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "6 Unsur Cuaca & Alat Ukur Meteorologi", F_B, GOLD)
    items = [
        ("SUHU UDARA", "Termometer", "Satuan: °C / °F", CORAL),
        ("TEKANAN UDARA", "Barometer", "Satuan: milibar (mb)", GOLD),
        ("KELEMBAPAN", "Higrometer", "Satuan: persen (%)", CYAN),
        ("ANGIN (KEC.)", "Anemometer", "Satuan: knot / m/s", TEAL),
        ("TUTUPAN AWAN", "Oktas / Satelit", "Skala 0–8 oktas", MUTED),
        ("CURAH HUJAN", "Ombrometer", "Satuan: mm / bulan", EMERALD),
    ]
    for i, (el, tool, unit, c) in enumerate(items):
        x0 = 26 + (i % 2) * 300
        y0 = 96 + (i // 2) * 114
        d.rounded_rectangle([x0, y0, x0 + 286, y0 + 96], radius=12, fill=CARD, outline=c, width=2)
        d.text((x0 + 18, y0 + 14), el, font=F_XS, fill=MUTED)
        d.text((x0 + 18, y0 + 36), tool, font=F_B, fill=c)
        d.text((x0 + 18, y0 + 66), unit, font=F_XS, fill=IVORY)


def d_cloud_4_families(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "4 Keluarga Awan Berdasarkan Ketinggian", F_B, GOLD)
    bands = [
        ("Awan Tinggi (>6 km)", "Cirrus · Cirrostratus (Kristal Es)", 86, 170, MUTED),
        ("Awan Menengah (2–6 km)", "Altostratus · Altocumulus", 178, 258, CYAN),
        ("Awan Rendah (<2 km)", "Stratus · Nimbostratus (Hujan Merata)", 266, 356, TEAL),
    ]
    for t, sub, y0, y1, c in bands:
        d.rounded_rectangle([26, y0, 412, y1], radius=10, fill=CARD, outline=c, width=2)
        d.text((42, y0 + 16), t, font=F_S, fill=c)
        d.text((42, y0 + 44), sub, font=F_XS, fill=IVORY)
    # Right side: Cumulonimbus towering vertically!
    d.rounded_rectangle([430, 86, vw - 26, 424], radius=12, fill=(38, 26, 42), outline=CORAL, width=2)
    # Anvil cloud silhouette
    d.polygon([(452, 134), (596, 134), (566, 178), (558, 300), (488, 300), (480, 178)], fill=(190, 202, 218))
    d.line([(486, 306), (486, 336)], fill=CYAN, width=3)
    d.line([(520, 306), (520, 342)], fill=CYAN, width=3)
    d.line([(554, 306), (554, 334)], fill=CYAN, width=3)
    _center_text(d, 522, 354, "CUMULONIMBUS", F_S, CORAL)
    _center_text(d, 522, 376, "Tumbuh Vertikal 1–12 km", F_XS, IVORY)
    _center_text(d, 522, 396, "Badai Petir & Wind Shear", F_XS, GOLD)
    d.text((26, 386), "Awan Vertikal = Tumbuh menembus 3 zona ketinggian", font=F_XS, fill=GOLD)


def d_rain_muson_fohn(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "3 Jenis Hujan, Angin Muson & Angin Fohn RI", F_B, GOLD)
    rains = [("ZENITAL / KONVEKTIF", "Pemanasan kuat ekuator", CYAN), ("OROGRAFIS", "Udara naik lereng gunung", EMERALD), ("FRONTAL", "Udara panas ↔ dingin", PURPLE)]
    for i, (nm, desc, c) in enumerate(rains):
        x0 = 26 + i * 200
        d.rounded_rectangle([x0, 86, x0 + 188, 176], radius=10, fill=CARD, outline=c, width=2)
        _center_text(d, x0 + 94, 104, nm, F_XS, c)
        _center_text(d, x0 + 94, 134, desc, F_XS, IVORY)
    # Muson
    d.rounded_rectangle([26, 194, vw - 26, 302], radius=10, fill=CARD, outline=CYAN, width=2)
    d.text((42, 208), "ANGIN MUSON INDONESIA (2 MUSIM):", font=F_S, fill=CYAN)
    d.text((42, 238), "• Muson Barat (Okt – Apr): Asia → Australia  =  MUSIM HUJAN", font=F_XS, fill=EMERALD)
    d.text((42, 266), "• Muson Timur (Apr – Okt): Australia → Asia  =  MUSIM KEMARAU", font=F_XS, fill=GOLD)
    # Fohn
    d.rounded_rectangle([26, 320, vw - 26, 434], radius=10, fill=(46, 26, 22), outline=ORANGE, width=2)
    d.text((42, 334), "ANGIN FOHN LOKAL (PANAS & KERING MENURUNI LERENG):", font=F_S, fill=ORANGE)
    fohn = [("Bahorok", "Deli, Sumut"), ("Kumbang", "Cirebon, Jabar"), ("Brubu", "Makassar, Sulsel"), ("Wambrau", "Biak, Papua")]
    for i, (fn, loc) in enumerate(fohn):
        x0 = 42 + i * 142
        d.text((x0, 368), fn, font=F_S, fill=GOLD)
        d.text((x0, 392), loc, font=F_XS, fill=IVORY)


def d_ionosphere_exosphere(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Ionosfer (Radio & ISS) dan Eksosfer (Satelit)", F_B, GOLD)
    d.rounded_rectangle([26, 86, vw - 26, 264], radius=12, fill=CARD, outline=TEAL, width=2)
    d.text((42, 100), "TERMOSFER / IONOSFER (85 – 500 km)", font=F_S, fill=TEAL)
    # Curved radio reflection
    _arrow(d, 90, 236, 260, 142, GOLD, 3, 9)
    _arrow(d, 260, 142, 430, 236, GOLD, 3, 9)
    _center_text(d, 260, 120, "Pantulan Gelombang Radio HF", F_XS, GOLD)
    d.text((42, 236), "Stasiun A", font=F_XS, fill=IVORY)
    d.text((405, 236), "Stasiun B", font=F_XS, fill=IVORY)
    d.rounded_rectangle([476, 134, 596, 200], radius=8, fill=(24, 54, 64), outline=CYAN, width=1)
    _center_text(d, 536, 146, "ORBIT ISS", F_S, CYAN)
    _center_text(d, 536, 170, "~408 km", F_XS, IVORY)

    d.rounded_rectangle([26, 282, vw - 26, 438], radius=12, fill=CARD, outline=PURPLE, width=2)
    d.text((42, 298), "EKSOSFER (>500 km — Ambang Ruang Angkasa)", font=F_S, fill=PURPLE)
    sats = [("GPS / Navigasi", "Orbit MEO ~20.200 km", CYAN), ("SATRIA-1", "Internet Nusantara", EMERALD), ("Himawari-9", "Satelit Cuaca BMKG", GOLD)]
    for i, (nm, desc, c) in enumerate(sats):
        x0 = 42 + i * 190
        d.rounded_rectangle([x0, 336, x0 + 174, 416], radius=8, fill=(14, 22, 34), outline=c, width=1)
        _center_text(d, x0 + 87, 350, nm, F_S, c)
        _center_text(d, x0 + 87, 380, desc, F_XS, IVORY)


def d_climate_matahari_koppen(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Iklim Matahari (Lintang) & Iklim Köppen RI", F_B, GOLD)
    d.rounded_rectangle([26, 86, vw - 26, 244], radius=12, fill=CARD, outline=CYAN, width=2)
    d.text((42, 98), "1. IKLIM MATAHARI (Berdasarkan Garis Lintang)", font=F_S, fill=CYAN)
    zones = [("Kutub (66,5°–90°)", CYAN), ("Sedang (40°–66,5°)", EMERALD), ("Subtropis (23,5°–40°)", GOLD), ("Tropis (0°–23,5°)", ORANGE)]
    for i, (lbl, c) in enumerate(zones):
        y0 = 130 + i * 26
        d.rectangle([42, y0, 260, y0 + 20], fill=c)
        d.text((274, y0 + 2), lbl, font=F_XS, fill=IVORY)
    d.rounded_rectangle([26, 262, vw - 26, 440], radius=12, fill=CARD, outline=EMERALD, width=2)
    d.text((42, 276), "2. IKLIM KÖPPEN DI INDONESIA (Suhu & Curah Hujan)", font=F_S, fill=EMERALD)
    k = [("Af", "Hutan Hujan Tropis", "Papua, Kalimantan", EMERALD), ("Am", "Tropis Muson", "Jawa Barat, Sumatera", CYAN), ("Aw", "Sabana Tropis", "NTT, Merauke", GOLD), ("EF", "Salju Abadi", "Puncak Jaya Papua", IVORY)]
    for i, (code, nm, loc, c) in enumerate(k):
        x0 = 42 + (i % 2) * 284
        y0 = 310 + (i // 2) * 60
        d.rounded_rectangle([x0, y0, x0 + 270, y0 + 48], radius=8, fill=(14, 22, 34), outline=c, width=1)
        d.text((x0 + 14, y0 + 12), code, font=F_B, fill=c)
        d.text((x0 + 58, y0 + 6), nm, font=F_XS, fill=IVORY)
        d.text((x0 + 58, y0 + 26), loc, font=F_XS, fill=MUTED)


def d_climate_sf_oldeman(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Schmidt–Ferguson (Perkebunan) & Oldeman (Padi)", F_B, GOLD)
    d.rounded_rectangle([26, 92, vw - 26, 264], radius=12, fill=CARD, outline=GOLD, width=2)
    d.text((42, 108), "3. SCHMIDT–FERGUSON (Tipe Iklim A s.d. H)", font=F_S, fill=GOLD)
    d.rounded_rectangle([42, 142, vw - 42, 186], radius=8, fill=(14, 22, 34), outline=GOLD, width=1)
    _center_text(d, vw / 2, 154, "Q  =  ( Bulan Kering <60 mm  ÷  Bulan Basah >100 mm )  ×  100%", F_M, GOLD)
    d.text((42, 202), "• Nilai Q kecil (<14,3%)  →  Tipe A (Sangat Basah / Hutan Lebat)", font=F_XS, fill=EMERALD)
    d.text((42, 226), "• Nilai Q besar (>300%)   →  Tipe H (Luar Biasa Kering / Sabana)", font=F_XS, fill=CORAL)

    d.rounded_rectangle([26, 286, vw - 26, 434], radius=12, fill=CARD, outline=EMERALD, width=2)
    d.text((42, 302), "4. OLDEMAN (Pertanian & Jadwal Tanam Padi)", font=F_S, fill=EMERALD)
    _wrap(d, 42, 336, "Mengelompokkan iklim berdasarkan jumlah BULAN BASAH BERTURUT-TURUT (>200 mm/bulan).", F_R, IVORY, vw - 84, 5, 2)
    d.text((42, 392), "→ Tipe A (>9 bln basah): Panen padi terus  |  Tipe E (<3 bln): Palawija", font=F_XS, fill=GOLD)


def d_junghuhn_zones(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 34, "5. Klasifikasi Iklim Junghuhn (Ketinggian & Vegetasi)", F_S, CYAN)
    mx, base_y, peak_y = int(vw * 0.62), vh - 46, 68
    zones = [
        (0.00, 0.24, "Dingin (>2.500 m)", "Lumut · <11,1 °C", (125, 211, 252)),
        (0.24, 0.50, "Sejuk (1.500–2.500 m)", "Sayuran, Pinus · 11–17 °C", EMERALD),
        (0.50, 0.76, "Sedang (600–1.500 m)", "Kopi, Teh, Kakao · 17–22 °C", GOLD),
        (0.76, 1.00, "Panas (0–600 m)", "Padi, Kelapa, Sagu · >22 °C", ORANGE),
    ]
    for f0, f1, title, sub, col in zones:
        y0 = int(peak_y + (base_y - peak_y) * f0)
        y1 = int(peak_y + (base_y - peak_y) * f1)
        hw0, hw1 = int(205 * f0), int(205 * f1)
        d.polygon([(mx - hw0, y0), (mx + hw0, y0), (mx + hw1, y1), (mx - hw1, y1)], fill=col, outline=(14, 22, 32))
        ym = (y0 + y1) // 2 - 18
        d.text((28, ym), title, font=F_S, fill=col)
        d.text((28, ym + 19), sub, font=F_XS, fill=IVORY)


def d_enso_compare(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "ENSO: El Niño vs La Niña di Indonesia", F_B, GOLD)
    d.rounded_rectangle([26, 86, vw - 26, 250], radius=12, fill=(58, 22, 22), outline=CORAL, width=2)
    d.text((44, 102), "EL NIÑO (Fase Hangat Pasifik Timur)", font=F_B, fill=CORAL)
    d.text((44, 134), "Angin pasat melemah  →  Awan hujan bergeser ke Pasifik Timur", font=F_R, fill=IVORY)
    _arrow(d, 100, 178, 520, 178, CORAL, 6, 14)
    d.text((44, 206), "Dampak Indonesia: Kemarau panjang, kekeringan & karhutla", font=F_S, fill=GOLD)

    d.rounded_rectangle([26, 268, vw - 26, 434], radius=12, fill=(14, 48, 62), outline=CYAN, width=2)
    d.text((44, 284), "LA NIÑA (Fase Dingin Pasifik Timur)", font=F_B, fill=CYAN)
    d.text((44, 316), "Angin pasat menguat  →  Uap air menumpuk di perairan Indonesia", font=F_R, fill=IVORY)
    _arrow(d, 520, 360, 100, 360, CYAN, 6, 14)
    d.text((44, 388), "Dampak Indonesia: Hujan di atas normal, banjir & gelombang tinggi", font=F_S, fill=EMERALD)


def d_iod_compare(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Indian Ocean Dipole (IOD) — Samudra Hindia", F_B, GOLD)
    d.rounded_rectangle([26, 94, 308, 412], radius=12, fill=(56, 24, 22), outline=CORAL, width=2)
    _center_text(d, 167, 114, "IOD POSITIF (+)", F_B, CORAL)
    _center_text(d, 167, 152, "Barat Sumatera: LEBIH DINGIN", F_S, CYAN)
    _center_text(d, 167, 180, "Afrika Timur: Lebih Hangat", F_XS, IVORY)
    _arrow(d, 250, 232, 82, 232, CORAL, 4, 10)
    _center_text(d, 167, 260, "Awan menjauhi RI Barat", F_XS, MUTED)
    _center_text(d, 167, 308, "DAMPAK: KEKERINGAN", F_S, GOLD)
    _center_text(d, 167, 336, "(memperparah El Niño)", F_XS, IVORY)

    d.rounded_rectangle([332, 94, vw - 26, 412], radius=12, fill=(14, 48, 60), outline=EMERALD, width=2)
    _center_text(d, 473, 114, "IOD NEGATIF (−)", F_B, EMERALD)
    _center_text(d, 473, 152, "Barat Sumatera: LEBIH HANGAT", F_S, ORANGE)
    _center_text(d, 473, 180, "Afrika Timur: Lebih Dingin", F_XS, IVORY)
    _arrow(d, 390, 232, 558, 232, CYAN, 4, 10)
    _center_text(d, 473, 260, "Uap air menuju RI Barat", F_XS, MUTED)
    _center_text(d, 473, 308, "DAMPAK: HUJAN LEBAT", F_S, EMERALD)
    _center_text(d, 473, 336, "(menambah pasokan hujan)", F_XS, IVORY)


def d_greenhouse_effect(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Mekanisme Efek Rumah Kaca & Krisis Iklim", F_B, GOLD)
    # Atmospheric layer
    d.arc([-100, 120, vw + 100, 560], start=190, end=350, fill=CYAN, width=6)
    d.text((220, 134), "Selubung Gas Rumah Kaca (CO₂ · CH₄ · N₂O)", font=F_XS, fill=CYAN)
    # Ground
    d.rectangle([26, 360, vw - 26, 434], fill=(42, 68, 52))
    _center_text(d, vw / 2, 388, "PERMUKAAN BUMI (Suhu Meningkat)", F_S, IVORY)
    # Incoming sun ray
    _arrow(d, 130, 82, 230, 354, GOLD, 4, 11)
    d.text((48, 180), "Radiasi\nMatahari", font=F_XS, fill=GOLD)
    # Trapped IR rays bouncing back
    _arrow(d, 260, 354, 340, 178, CORAL, 4, 11)
    _arrow(d, 346, 182, 430, 354, CORAL, 4, 11)
    d.text((386, 200), "Panas Inframerah\nTERPERANGKAP!", font=F_XS, fill=CORAL)


def d_climate_actions_bmkg(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Aksi Rendah Karbon & Lembaga Resmi Cuaca RI", F_B, GOLD)
    d.rounded_rectangle([26, 90, vw - 26, 236], radius=12, fill=(14, 46, 40), outline=EMERALD, width=2)
    d.text((42, 106), "AKSI PELAJAR RENDAH KARBON:", font=F_S, fill=EMERALD)
    acts = ["Hemat listrik & AC", "Bawa tumbler & kotak makan", "Jalan kaki / bersepeda", "Tanam & rawat pohon"]
    for i, a in enumerate(acts):
        d.text((42 + (i % 2) * 280, 142 + (i // 2) * 38), f"✓  {a}", font=F_R, fill=IVORY)
    d.rounded_rectangle([26, 258, vw - 26, 434], radius=12, fill=CARD, outline=CYAN, width=2)
    d.text((42, 276), "LEMBAGA DATA RESMI (CEK SEBELUM SEBAR!):", font=F_S, fill=CYAN)
    ags = [("BMKG", "Aplikasi InfoBMKG, peringatan dini cuaca, maritim & penerbangan"), ("BRIN", "Riset atmosfer, ionosfer & pemantauan satelit"), ("KLHK", "Indeks kualitas udara (ISPU) & pengendalian emisi")]
    for i, (k, v) in enumerate(ags):
        d.text((42, 316 + i * 36), f"• {k}:", font=F_S, fill=GOLD)
        d.text((126, 317 + i * 36), v, font=F_XS, fill=IVORY)


# ===========================================================================
# HIDROSFER DIAGRAMS (Bab 6)
# ===========================================================================
def d_water_dist(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Distribusi Air di Planet Bumi", F_B, GOLD)
    rows = [
        ("Air Laut (Asin)", "97,5%", 0.975, (59, 130, 246)),
        ("Total Air Tawar (Es, Akuifer, Permukaan)", "2,5%", 0.14, TEAL),
        ("Air Tawar Permukaan Siap Pakai", "< 1%", 0.05, GOLD),
    ]
    y = 104
    for title, pct, frac, col in rows:
        d.text((34, y), f"{title}  —  {pct}", font=F_B, fill=IVORY)
        d.rectangle([34, y + 32, vw - 34, y + 60], fill=(28, 42, 56))
        d.rectangle([34, y + 32, 34 + max(14, int((vw - 68) * frac)), y + 60], fill=col)
        y += 108


def d_hydrologic_3_cycles(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 44, "3 Lintasan Siklus Hidrologi", F_B, GOLD)
    # Sea & land & mountain
    d.rectangle([26, 300, 250, 396], fill=(14, 72, 118))
    d.polygon([(250, 300), (430, 300), (540, 180), (614, 300), (614, 396), (250, 396)], fill=(64, 92, 62))
    d.polygon([(516, 206), (540, 180), (562, 206)], fill=IVORY)  # snow peak!
    # 1. Short cycle
    _arrow(d, 100, 294, 100, 198, CYAN, 3, 9)
    _arrow(d, 146, 198, 146, 294, CYAN, 3, 9)
    _center_text(d, 124, 166, "PENDEK", F_XS, CYAN)
    # 2. Medium cycle
    _arrow(d, 190, 286, 190, 146, TEAL, 3, 9)
    _arrow(d, 190, 146, 370, 146, TEAL, 3, 9)
    _arrow(d, 370, 146, 370, 292, TEAL, 3, 9)
    _center_text(d, 280, 122, "SEDANG (Adveksi → Sungai)", F_XS, TEAL)
    # 3. Long cycle
    _arrow(d, 230, 112, 540, 112, GOLD, 3, 9)
    _arrow(d, 540, 112, 540, 174, GOLD, 3, 9)
    _center_text(d, 405, 88, "PANJANG (Salju & Gletser)", F_XS, GOLD)
    # Bottom labels
    d.text((40, 412), "Evaporasi + Transpirasi  →  Kondensasi  →  Adveksi  →  Presipitasi  →  Runoff / Infiltrasi", font=F_XS, fill=GOLD)


def d_river_profile(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Profil Hulu – Tengah – Hilir Sungai", F_B, GOLD)
    # Slope profile curve
    pts = [(42, 110), (190, 224), (390, 292), (598, 314)]
    d.line(pts, fill=CYAN, width=6)
    cols = [
        (26, "HULU", CORAL, ["• Lereng curam", "• Arus deras", "• Lembah huruf V", "• Erosi vertikal", "• Air terjun"]),
        (228, "TENGAH", GOLD, ["• Lereng landai", "• Erosi lateral", "• Lembah melebar", "• Mulai berkelok", "• Transpor sedimen"]),
        (430, "HILIR", TEAL, ["• Arus sangat lambat", "• Kelokan Meander", "• Oxbow Lake", "• Dataran banjir", "• Delta di muara"]),
    ]
    for x0, nm, c, lines in cols:
        d.rounded_rectangle([x0, 240 if nm == "HULU" else 318 if nm == "TENGAH" else 326, x0 + 184, 444], radius=10, fill=CARD, outline=c, width=2)
        yy = (252 if nm == "HULU" else 330 if nm == "TENGAH" else 338)
        d.text((x0 + 14, yy), nm, font=F_S, fill=c)
        yy += 24
        for ln in lines[:4]:
            d.text((x0 + 14, yy), ln, font=F_XS, fill=IVORY)
            yy += 18


def d_river_5_patterns(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "5 Pola Aliran Sungai (Struktur Geologi)", F_B, GOLD)
    pats = [
        ("1. DENDRITIK", "Ranting pohon\nDataran datar", CYAN),
        ("2. RADIAL", "Menyebar / memusat\nGunung api / danau", CORAL),
        ("3. TRELLIS", "Tulang daun\nDaerah lipatan", EMERALD),
        ("4. REKTANGULAR", "Belok siku-siku\nJalur patahan", GOLD),
        ("5. ANULAR", "Melingkar\nKubah (dome)", PURPLE),
    ]
    for i, (nm, desc, c) in enumerate(pats):
        x0 = 26 + (i % 3) * 200
        y0 = 90 + (i // 3) * 176
        if i == 3:
            x0 = 126
        elif i == 4:
            x0 = 326
        d.rounded_rectangle([x0, y0, x0 + 184, y0 + 158], radius=10, fill=CARD, outline=c, width=2)
        _center_text(d, x0 + 92, y0 + 12, nm, F_XS, c)
        cx, cy = x0 + 92, y0 + 68
        # Mini schematic icon
        if i == 0:  # Dendritic
            d.line([(cx, cy - 30), (cx, cy + 28)], fill=c, width=3)
            for dy in [-12, 4, 18]:
                d.line([(cx, cy + dy), (cx - 28, cy + dy - 16)], fill=c, width=2)
                d.line([(cx, cy + dy), (cx + 26, cy + dy - 14)], fill=c, width=2)
        elif i == 1:  # Radial
            d.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=c)
            for ang in range(0, 360, 45):
                ra = math.radians(ang)
                d.line([(cx + 10 * math.cos(ra), cy + 10 * math.sin(ra)), (cx + 30 * math.cos(ra), cy + 30 * math.sin(ra))], fill=c, width=2)
        elif i == 2:  # Trellis
            d.line([(cx, cy - 28), (cx, cy + 28)], fill=c, width=3)
            for dy in [-16, 0, 16]:
                d.line([(cx - 32, cy + dy), (cx + 32, cy + dy)], fill=c, width=2)
        elif i == 3:  # Rectangular
            d.line([(cx - 34, cy - 20), (cx - 10, cy - 20), (cx - 10, cy + 6), (cx + 14, cy + 6), (cx + 14, cy + 24), (cx + 34, cy + 24)], fill=c, width=3)
        else:  # Annular
            d.ellipse([cx - 28, cy - 24, cx + 28, cy + 24], outline=c, width=2)
            d.ellipse([cx - 14, cy - 12, cx + 14, cy + 12], outline=c, width=2)
        _center_text(d, x0 + 92, y0 + 110, desc.split("\n")[0], F_XS, IVORY)
        _center_text(d, x0 + 92, y0 + 128, desc.split("\n")[1], F_XS, MUTED)


def d_aquifer_freatik_artesis(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 44, "Air Tanah Freatik vs Artesis & Intrusi Air Laut", F_B, GOLD)
    # Cross section layers
    d.rectangle([28, 86, vw - 28, 134], fill=(64, 96, 62))   # Surface
    d.rectangle([28, 134, vw - 28, 198], fill=(38, 128, 166)) # Freatik aquifer
    d.rectangle([28, 198, vw - 28, 240], fill=(78, 72, 68))   # Impermeable 1
    d.rectangle([28, 240, vw - 28, 308], fill=(22, 92, 148))  # Artesis aquifer
    d.rectangle([28, 308, vw - 28, 344], fill=(58, 52, 48))   # Impermeable 2
    # Wells
    d.line([(160, 86), (160, 178)], fill=GOLD, width=5)
    d.text((78, 154), "AIR FREATIK (Dangkal)", font=F_S, fill=IVORY)
    d.text((78, 174), "Mudah terisi · Rawan tercemar", font=F_XS, fill=GOLD)
    d.line([(360, 86), (360, 286)], fill=EMERALD, width=5)
    d.text((196, 260), "AIR ARTESIS (Tertekan 2 Lapisan Kedap)", font=F_S, fill=EMERALD)
    d.text((196, 280), "Lebih bersih · Bertekanan tinggi", font=F_XS, fill=IVORY)
    d.text((400, 210), "Lapisan Kedap Air", font=F_XS, fill=MUTED)
    # Bottom anti-intrusion bar
    d.rounded_rectangle([28, 366, vw - 28, 440], radius=10, fill=(46, 26, 26), outline=CORAL, width=2)
    d.text((44, 380), "INTRUSI AIR LAUT (Sumur Pesisir Jadi Asin):", font=F_S, fill=CORAL)
    d.text((44, 408), "Solusi: Lubang Biopori · Sumur Resapan · Panen Air Hujan", font=F_XS, fill=EMERALD)


def d_ocean_transgresi_ingresi(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 48, "Klasifikasi Laut: Transgresi vs Ingresi", F_B, GOLD)
    d.rounded_rectangle([26, 94, 308, 420], radius=12, fill=CARD, outline=TEAL, width=2)
    _center_text(d, 167, 114, "LAUT TRANSGRESI", F_B, TEAL)
    d.rectangle([48, 176, 286, 244], fill=(20, 116, 138))
    d.rectangle([48, 244, 286, 286], fill=(92, 78, 66))
    _center_text(d, 167, 200, "Dangkal (< 200 m)", F_S, IVORY)
    _wrap(d, 46, 306, "Es Zaman Purba mencair menggenangi paparan benua.\n\nContoh RI: Laut Jawa & Laut Arafuru.", F_XS, IVORY, 246, 4, 5)

    d.rounded_rectangle([332, 94, vw - 26, 420], radius=12, fill=CARD, outline=CYAN, width=2)
    _center_text(d, 473, 114, "LAUT INGRESI", F_B, CYAN)
    d.polygon([(354, 176), (592, 176), (592, 240), (510, 286), (430, 286), (354, 240)], fill=(12, 48, 96))
    _center_text(d, 473, 210, "Sangat Dalam", F_S, IVORY)
    _wrap(d, 352, 306, "Dasar laut amblas akibat patahan tektonik (sesar).\n\nContoh RI: Laut Banda & Laut Sulawesi.", F_XS, IVORY, 246, 4, 5)


def d_ocean_bathymetry(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 34, "4 Zona Kedalaman & Morfologi Dasar Laut", F_S, CYAN)
    sea_y = 98
    d.rectangle([24, sea_y, vw - 24, vh - 34], fill=(10, 48, 76))
    d.line([(24, sea_y), (vw - 24, sea_y)], fill=CYAN, width=4)
    poly = [(24, 68), (98, sea_y), (220, sea_y + 46), (326, sea_y + 178), (404, sea_y + 216), (468, sea_y + 138), (528, sea_y + 234), (568, sea_y + 318), (vw - 24, sea_y + 228), (vw - 24, vh - 34), (24, vh - 34)]
    d.polygon(poly, fill=(38, 44, 54), outline=GOLD)
    for mx, my, txt, col in [
        (98, sea_y + 8, "Neritik (0–200 m)", CYAN),
        (232, sea_y + 106, "Batial (Termoklin)", (100, 200, 255)),
        (406, sea_y + 104, "Punggung Samudra", GOLD),
        (430, sea_y + 286, "Palung >7.400 m", CORAL),
    ]:
        d.text((mx, my), txt, font=F_XS, fill=col, stroke_width=2, stroke_fill=(6, 10, 16))


def d_coastal_domino(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Efek Domino 3 Benteng Ekosistem Pesisir", F_B, GOLD)
    steps = [
        ("1. HUTAN MANGROVE", "Menyaring lumpur sungai & menahan abrasi", EMERALD),
        ("2. PADANG LAMUN", "Menstabilkan pasir & tempat asuhan ikan", TEAL),
        ("3. TERUMBU KARANG", "Rumah 25% biota laut (Zona Fotik jernih)", CYAN),
    ]
    y = 92
    for i, (t, desc, c) in enumerate(steps):
        d.rounded_rectangle([38, y, vw - 38, y + 66], radius=10, fill=CARD, outline=c, width=2)
        d.text((56, y + 10), t, font=F_S, fill=c)
        d.text((56, y + 36), desc, font=F_XS, fill=IVORY)
        if i < 2:
            _arrow(d, vw / 2, y + 68, vw / 2, y + 86, CORAL, 4, 9)
        y += 88
    d.rounded_rectangle([28, 366, vw - 28, 440], radius=10, fill=(56, 22, 24), outline=CORAL, width=2)
    _center_text(d, vw / 2, 380, "JIKA MANGROVE DITEBANG → EFEK DOMINO!", F_S, CORAL)
    _center_text(d, vw / 2, 408, "Lumpur lolos → Lamun tertimbun → Air keruh → Karang MATI", F_XS, GOLD)


def d_marine_pollution(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Ancaman Pencemaran Laut (>80% dari Darat)", F_B, GOLD)
    items = [
        ("MIKROPLASTIK (< 5 mm)", "Masuk ke rantai makanan ikan (bioakumulasi) hingga kembali ke piring manusia.", CORAL),
        ("EUTROFIKASI", "Limbah pupuk & detergen (fosfat–nitrat) memicu ledakan alga & hipoksia (kurang O₂).", GOLD),
        ("TUMPAHAN MINYAK", "Menutup permukaan laut, menghalangi oksigen & sinar matahari bagi biota pesisir.", ORANGE),
    ]
    y = 96
    for t, desc, c in items:
        d.rounded_rectangle([28, y, vw - 28, y + 82], radius=10, fill=CARD, outline=c, width=2)
        d.text((46, y + 12), t, font=F_S, fill=c)
        _wrap(d, 46, y + 38, desc, F_XS, IVORY, vw - 92, 3, 2)
        y += 98
    d.rounded_rectangle([28, 394, vw - 28, 444], radius=10, fill=(14, 52, 42), outline=EMERALD, width=2)
    _center_text(d, vw / 2, 408, "SOLUSI: Ekonomi Biru · Kurangi Plastik 3R · Jaga Raja Ampat", F_S, EMERALD)


def d_salinity_arlindo_upwelling(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 40, "Salinitas, Arlindo & Upwelling Laut Indonesia", F_B, GOLD)
    # Top card: Salinitas
    d.rounded_rectangle([26, 80, vw - 26, 178], radius=12, fill=CARD, outline=CYAN, width=2)
    d.text((44, 92), "SALINITAS RATA-RATA: 35‰ (35 g garam / 1 kg air laut)", font=F_S, fill=CYAN)
    # Salinity bar comparison
    bars = [
        ("Muara Sungai Besar", "< 25‰", 0.48, TEAL),
        ("Laut Dunia Rata-rata", "35‰", 0.70, CYAN),
        ("Penguapan Kuat (Laut Merah)", "> 40‰", 0.88, GOLD),
    ]
    by = 116
    for lbl, val, frac, col in bars:
        d.text((44, by), lbl, font=F_XS, fill=IVORY)
        bx0, bx1 = 232, 540
        d.rectangle([bx0, by + 3, bx1, by + 15], fill=(26, 40, 56))
        d.rectangle([bx0, by + 3, bx0 + int((bx1 - bx0) * frac), by + 15], fill=col)
        d.text((550, by), val, font=F_XS, fill=col)
        by += 20

    # Middle-left card: Arlindo
    d.rounded_rectangle([26, 196, 308, 434], radius=12, fill=CARD, outline=TEAL, width=2)
    _center_text(d, 167, 210, "ARLINDO", F_B, TEAL)
    _center_text(d, 167, 232, "(Arus Lintas Indonesia)", F_XS, MUTED)
    d.rounded_rectangle([46, 260, 288, 294], radius=8, fill=(14, 58, 76), outline=CYAN, width=1)
    _center_text(d, 167, 269, "Samudra Pasifik (Tinggi)", F_XS, CYAN)
    _arrow(d, 167, 298, 167, 338, GOLD, 5, 11)
    d.text((180, 308), "Selat Makassar", font=F_XS, fill=GOLD)
    d.text((180, 323), "& Laut Banda", font=F_XS, fill=GOLD)
    d.rounded_rectangle([46, 342, 288, 376], radius=8, fill=(14, 48, 62), outline=EMERALD, width=1)
    _center_text(d, 167, 351, "Samudra Hindia (Rendah)", F_XS, EMERALD)
    _wrap(d, 44, 388, "Membawa massa air hangat & mengatur iklim global.", F_XS, IVORY, 250, 3, 2)

    # Middle-right card: Upwelling
    d.rounded_rectangle([332, 196, vw - 26, 434], radius=12, fill=CARD, outline=EMERALD, width=2)
    _center_text(d, 473, 210, "UPWELLING", F_B, EMERALD)
    _center_text(d, 473, 232, "(Pengangkatan Air Dalam)", F_XS, MUTED)
    d.rectangle([354, 262, 592, 300], fill=(16, 92, 128))
    d.rectangle([354, 300, 592, 376], fill=(10, 42, 74))
    _arrow(d, 420, 366, 420, 272, EMERALD, 4, 10)
    _arrow(d, 473, 366, 473, 272, EMERALD, 4, 10)
    _arrow(d, 526, 366, 526, 272, EMERALD, 4, 10)
    _center_text(d, 473, 274, "Kaya Nutrien & Plankton", F_XS, GOLD)
    _center_text(d, 473, 344, "Air Dingin Dasar Laut", F_XS, CYAN)
    _wrap(d, 350, 388, "Surga ikan tuna & cakalang di perairan Maluku–Papua.", F_XS, IVORY, 248, 3, 2)


def d_tides_spring_neap(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "Pasang Purnama (Spring) vs Pasang Perbani (Neap)", F_B, GOLD)
    # Top: Spring tide (aligned)
    d.rounded_rectangle([26, 86, vw - 26, 250], radius=12, fill=CARD, outline=CYAN, width=2)
    d.text((42, 100), "PASANG PURNAMA (Spring Tide — Tertinggi)", font=F_S, fill=CYAN)
    # Sun - Earth - Moon in a line
    d.ellipse([66, 152, 126, 212], fill=GOLD)
    _center_text(d, 96, 218, "Matahari", F_XS, GOLD)
    d.ellipse([268, 158, 368, 206], outline=CYAN, width=3) # bulge
    d.ellipse([288, 156, 348, 208], fill=(32, 118, 178))
    _center_text(d, 318, 218, "Bumi", F_XS, IVORY)
    d.ellipse([470, 166, 504, 200], fill=MUTED)
    _center_text(d, 487, 218, "Bulan", F_XS, MUTED)
    _center_text(d, vw / 2, 128, "Posisi SEGARIS (Bulan Baru / Purnama) → Gaya gravitasi bergabung", F_XS, EMERALD)
    # Bottom: Neap tide (90 deg)
    d.rounded_rectangle([26, 268, vw - 26, 438], radius=12, fill=CARD, outline=GOLD, width=2)
    d.text((42, 282), "PASANG PERBANI (Neap Tide — Terendah)", font=F_S, fill=GOLD)
    d.ellipse([66, 346, 126, 406], fill=GOLD)
    d.ellipse([288, 350, 348, 402], fill=(32, 118, 178))
    d.ellipse([301, 298, 335, 332], fill=MUTED)
    _center_text(d, 470, 364, "Sudut 90° → Gravitasi", F_XS, IVORY)
    _center_text(d, 470, 384, "saling melemahkan", F_XS, MUTED)


def d_unclos_zones(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 42, "Batas Hukum Laut Indonesia (UNCLOS 1982)", F_B, GOLD)
    zones = [
        ("Laut Teritorial", "12 Mil Laut", "Kedaulatan penuh NKRI (air, dasar, udara)", 0.22, TEAL),
        ("Zona Tambahan", "24 Mil Laut", "Pengawasan bea cukai, fiskal, imigrasi", 0.42, CYAN),
        ("ZEE (Zona Ekonomi Eksklusif)", "200 Mil Laut", "Hak berdaulat penuh SDA hayati & nonhayati", 0.78, (59, 130, 246)),
        ("Landas Kontinen & ALKI I–III", "Maks. 350 Mil", "Migas & mineral dasar laut + alur lintas damai", 0.98, GOLD),
    ]
    y = 84
    for title, dist, desc, frac, col in zones:
        d.text((30, y), f"{title}  ({dist})", font=F_S, fill=col)
        bw = max(18, int((vw - 60) * frac))
        d.rectangle([30, y + 26, vw - 30, y + 46], fill=(26, 40, 54))
        d.rectangle([30, y + 26, 30 + bw, y + 46], fill=col)
        d.text((30, y + 52), desc, font=F_XS, fill=IVORY)
        y += 90


def d_alki_agencies(d: ImageDraw.ImageDraw, vw: int, vh: int, accent: tuple) -> None:
    _center_text(d, vw / 2, 46, "3 Jalur ALKI & Lembaga Pengelola Air/Laut RI", F_B, GOLD)
    d.rounded_rectangle([26, 88, vw - 26, 224], radius=12, fill=CARD, outline=GOLD, width=2)
    d.text((42, 102), "ALUR LAUT KEPULAUAN INDONESIA (ALKI):", font=F_S, fill=GOLD)
    alki = ["ALKI I: Selat Sunda – Karimata – Laut Natuna", "ALKI II: Selat Lombok – Selat Makassar – Laut Sulawesi", "ALKI III: Laut Sawu / Timor – Banda – Maluku – Pasifik"]
    for i, a in enumerate(alki):
        d.text((42, 136 + i * 28), f"→  {a}", font=F_XS, fill=IVORY)
    d.rounded_rectangle([26, 244, vw - 26, 438], radius=12, fill=CARD, outline=TEAL, width=2)
    d.text((42, 260), "4 LEMBAGA RESMI HIDROLOGI & MARITIM:", font=F_S, fill=TEAL)
    ags = [
        ("Kementerian PUPR", "Pengelolaan DAS, bendungan & pengendalian banjir"),
        ("BIG", "Pemetaan garis pantai, pulau & wilayah pesisir"),
        ("KKP", "Konservasi laut, perikanan lestari & Ekonomi Biru"),
        ("PUSHIDROSAL TNI AL", "Survei batimetri & Peta Laut Resmi Indonesia"),
    ]
    for i, (k, v) in enumerate(ags):
        d.text((42, 296 + i * 33), f"• {k}:", font=F_S, fill=CYAN)
        d.text((224, 297 + i * 33), v, font=F_XS, fill=IVORY)


DIAGRAMS: dict[str, Callable[[ImageDraw.ImageDraw, int, int, tuple], None]] = {
    # Litosfer
    "earth_layers": d_earth_layers,
    "seismic_waves": d_seismic_waves,
    "sial_vs_sima": d_sial_vs_sima,
    "convection_geodynamo": d_convection_geodynamo,
    "rock_cycle": d_rock_cycle,
    "rock_types": d_rock_types,
    "epirogenesa": d_epirogenesa,
    "seisme_tsunami": d_seisme_tsunami,
    "eksogen_weathering": d_eksogen_weathering,
    "soil_horizons": d_soil_horizons,
    "soil_factors_types": d_soil_factors_types,
    "soil_conservation_agencies": d_soil_conservation_agencies,
    # Atmosfer
    "air_composition": d_air_composition,
    "atmo_temp_profile": d_atmo_temp_profile,
    "weather_6_elements": d_weather_6_elements,
    "cloud_4_families": d_cloud_4_families,
    "rain_muson_fohn": d_rain_muson_fohn,
    "ionosphere_exosphere": d_ionosphere_exosphere,
    "climate_matahari_koppen": d_climate_matahari_koppen,
    "climate_sf_oldeman": d_climate_sf_oldeman,
    "junghuhn_zones": d_junghuhn_zones,
    "enso_compare": d_enso_compare,
    "iod_compare": d_iod_compare,
    "greenhouse_effect": d_greenhouse_effect,
    "climate_actions_bmkg": d_climate_actions_bmkg,
    # Hidrosfer
    "water_dist": d_water_dist,
    "hydrologic_3_cycles": d_hydrologic_3_cycles,
    "river_profile": d_river_profile,
    "river_5_patterns": d_river_5_patterns,
    "aquifer_freatik_artesis": d_aquifer_freatik_artesis,
    "ocean_transgresi_ingresi": d_ocean_transgresi_ingresi,
    "ocean_bathymetry": d_ocean_bathymetry,
    "coastal_domino": d_coastal_domino,
    "marine_pollution": d_marine_pollution,
    "salinity_arlindo_upwelling": d_salinity_arlindo_upwelling,
    "tides_spring_neap": d_tides_spring_neap,
    "unclos_zones": d_unclos_zones,
    "alki_agencies": d_alki_agencies,
}


def render_diagram_panel(name: str, accent: tuple[int, int, int], vw: int = 640, vh: int = 468) -> Image.Image:
    img = Image.new("RGB", (vw, vh), PANEL)
    d = ImageDraw.Draw(img)
    # Subtle grid
    for gx in range(0, vw, 40):
        d.line([(gx, 0), (gx, vh)], fill=(20, 32, 46), width=1)
    for gy in range(0, vh, 40):
        d.line([(0, gy), (vw, gy)], fill=(20, 32, 46), width=1)
    fn = DIAGRAMS.get(name)
    if fn is not None:
        fn(d, vw, vh, accent)
    d.rounded_rectangle([1, 1, vw - 2, vh - 2], radius=14, outline=accent, width=2)
    return img
