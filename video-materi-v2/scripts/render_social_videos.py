"""Render 4 HD (1280x720) Synced Educational Videos for AntroGeoPKN10:
- Bab 2 Diferensiasi Sosial (Antropologi X)
- Bab 3 Stratifikasi Sosial (Antropologi X)
- Bab 3 Bhinneka Tunggal Ika (Pendidikan Pancasila X)
- Bab 4 NKRI & Bela Negara (Pendidikan Pancasila X)

Every scene uses edge-tts Indonesian VO with real WordBoundary timing so visuals
and highlighted bullets stay tightly aligned with spoken narration.
"""
from __future__ import annotations

import asyncio
import json
import math
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import edge_tts
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent.parent
OUT_DIR = BASE / "output"
WORK_ROOT = BASE / "work" / "social_v1"
COVER_PUBLIC_DIR = BASE.parent / "public" / "assets" / "videos"
OUT_DIR.mkdir(parents=True, exist_ok=True)
WORK_ROOT.mkdir(parents=True, exist_ok=True)
COVER_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

W, H = 1280, 720
FPS = 24
VOICE = "id-ID-ArdiNeural"

# Colors (clean high-contrast editorial observatory palette)
BG_DARK = (15, 23, 34)
CARD_BG = (22, 34, 49)
CARD_SOFT = (29, 43, 62)
IVORY = (246, 245, 240)
MUTED = (176, 189, 206)
GOLD = (245, 196, 81)
EMERALD = (52, 211, 153)
SKY = (56, 189, 248)
ROSE = (251, 113, 133)


def _load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "C:/Windows/Fonts/calibrib.ttf",
        ]
        if bold
        else [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "C:/Windows/Fonts/calibri.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


F_TOP = _load_font(15, bold=True)
F_BADGE = _load_font(14, bold=True)
F_TITLE = _load_font(34, bold=True)
F_HERO = _load_font(48, bold=True)
F_SUB = _load_font(20, bold=False)
F_BODY = _load_font(19, bold=False)
F_BODY_B = _load_font(19, bold=True)
F_CARD_T = _load_font(20, bold=True)
F_CARD_S = _load_font(16, bold=False)
F_SM = _load_font(15, bold=False)
F_SM_B = _load_font(15, bold=True)
F_BIG_NUM = _load_font(42, bold=True)
F_SUBTITLE = _load_font(22, bold=True)


def draw_wrapped(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    text: str,
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    fill: tuple[int, int, int],
    max_w: int,
    line_gap: int = 6,
    max_lines: int = 8,
) -> int:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        test = f"{cur} {w}".strip()
        bb = draw.textbbox((0, 0), test, font=font)
        if bb[2] - bb[0] <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    for line in lines[:max_lines]:
        draw.text((x, y), line, font=font, fill=fill)
        bb = draw.textbbox((0, 0), line, font=font)
        y += (bb[3] - bb[1]) + line_gap
    return y


def get_duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


async def synth_scene_tts(text: str, mp3_path: Path, words_json: Path) -> None:
    voices = [VOICE, VOICE, VOICE, "id-ID-GadisNeural"]
    last_err: Exception | None = None
    for attempt, voice_name in enumerate(voices, start=1):
        try:
            comm = edge_tts.Communicate(text, voice_name, rate="+4%", boundary="WordBoundary")
            words: list[dict[str, Any]] = []
            with open(mp3_path, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        start = chunk["offset"] / 10_000_000.0
                        dur = chunk["duration"] / 10_000_000.0
                        words.append({"word": chunk["text"], "start": start, "end": start + dur})
            if not mp3_path.exists() or mp3_path.stat().st_size < 1000:
                raise RuntimeError("Empty or truncated TTS audio received")
            words_json.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            if attempt > 1:
                print(f"  [TTS OK] {mp3_path.name} succeeded on attempt {attempt} ({voice_name})", flush=True)
            return
        except Exception as exc:
            last_err = exc
            if mp3_path.exists():
                try:
                    mp3_path.unlink()
                except OSError:
                    pass
            if attempt < len(voices):
                wait_s = attempt * 2
                print(f"  [TTS RETRY] {mp3_path.name} attempt {attempt} ({voice_name}) failed: {exc}; waiting {wait_s}s...", flush=True)
                await asyncio.sleep(wait_s)
    raise RuntimeError(f"TTS failed for {mp3_path.name} after {len(voices)} attempts: {last_err}")


def prepare_audio(cfg: dict[str, Any], work_dir: Path) -> tuple[Path, list[dict[str, Any]]]:
    parts_dir = work_dir / "tts"
    parts_dir.mkdir(parents=True, exist_ok=True)
    concat_list = work_dir / "concat.txt"
    timeline: list[dict[str, Any]] = []
    wav_paths: list[Path] = []
    t_cursor = 0.0

    for sc in cfg["scenes"]:
        sid = sc["id"]
        mp3 = parts_dir / f"{sid}.mp3"
        wjson = parts_dir / f"{sid}_words.json"
        wav = parts_dir / f"{sid}.wav"
        if not mp3.exists() or not wjson.exists() or mp3.stat().st_size < 1000:
            asyncio.run(synth_scene_tts(sc["tts"], mp3, wjson))
        if not wav.exists():
            pause = float(sc.get("pause", 0.35))
            subprocess.run(
                [
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", str(mp3),
                    "-af", f"apad=pad_dur={pause}",
                    "-ar", "48000", "-ac", "1", str(wav),
                ],
                check=True,
            )
        dur = get_duration(wav)
        raw_words = json.loads(wjson.read_text(encoding="utf-8"))
        shifted = [
            {"word": rw["word"], "start": t_cursor + float(rw["start"]), "end": t_cursor + float(rw["end"])}
            for rw in raw_words
        ]
        timeline.append({"id": sid, "start": t_cursor, "end": t_cursor + dur, "dur": dur, "words": shifted})
        wav_paths.append(wav)
        t_cursor += dur

    concat_list.write_text("\n".join(f"file '{p.resolve().as_posix()}'" for p in wav_paths), encoding="utf-8")
    merged = work_dir / "audio_merged.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_list),
            "-af", "loudnorm=I=-15:TP=-1.5:LRA=11",
            "-ar", "48000", "-ac", "2", str(merged),
        ],
        check=True,
    )
    return merged, timeline


def _norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find_cue(words: list[dict[str, Any]], cues: list[str], start_sec: float, fallback: float) -> float:
    for cue in cues:
        toks = [_norm_tok(t) for t in cue.split() if _norm_tok(t)]
        if not toks:
            continue
        nw = [_norm_tok(w["word"]) for w in words]
        for i in range(len(nw) - len(toks) + 1):
            if nw[i : i + len(toks)] == toks and words[i]["start"] >= start_sec - 0.1:
                return float(words[i]["start"])
    return fallback


# ── DIAGRAM RENDERER (640x456 left visual stage) ──────────────────────────────
def render_visual_panel(spec: dict[str, Any], accent: tuple[int, int, int]) -> Image.Image:
    pw, ph = 640, 456
    img = Image.new("RGB", (pw, ph), CARD_BG)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, pw - 1, ph - 1], radius=18, fill=CARD_BG, outline=(*accent, 255), width=2)

    kind = spec["kind"]
    title = spec.get("title", "")
    d.text((28, 22), title.upper(), font=F_BADGE, fill=GOLD)
    d.line([(28, 48), (pw - 28, 48)], fill=(60, 78, 102), width=1)

    if kind == "bars":
        items = spec["items"]  # [(label, val, max_val, color, suffix)]
        y = 78
        for lbl, val, max_v, col, suf in items:
            d.text((28, y), lbl, font=F_BODY_B, fill=IVORY)
            val_txt = f"{val}{suf}"
            bb = d.textbbox((0, 0), val_txt, font=F_BODY_B)
            d.text((pw - 28 - (bb[2] - bb[0]), y), val_txt, font=F_BODY_B, fill=col)
            bar_w = pw - 56
            d.rounded_rectangle([28, y + 32, 28 + bar_w, y + 54], radius=8, fill=(36, 52, 74))
            fill_w = max(14, int(bar_w * min(1.0, val / max(0.01, max_v))))
            d.rounded_rectangle([28, y + 32, 28 + fill_w, y + 54], radius=8, fill=col)
            y += 86
        if spec.get("note"):
            d.rounded_rectangle([28, ph - 66, pw - 28, ph - 20], radius=10, fill=CARD_SOFT)
            draw_wrapped(d, 42, ph - 54, spec["note"], F_SM, MUTED, pw - 84, max_lines=2)

    elif kind == "cards_grid":
        cards = spec["cards"]  # [(title, desc, color)]
        cols = 2
        gap = 16
        cw = (pw - 56 - gap) // cols
        ch = 112 if len(cards) > 4 else 156
        for i, (ct, cd, cc) in enumerate(cards):
            r, c = divmod(i, cols)
            x0 = 28 + c * (cw + gap)
            y0 = 70 + r * (ch + 14)
            d.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=12, fill=CARD_SOFT, outline=cc, width=2)
            d.rounded_rectangle([x0, y0, x0 + 8, y0 + ch], radius=4, fill=cc)
            draw_wrapped(d, x0 + 20, y0 + 14, ct, F_SM_B, IVORY, cw - 30, line_gap=3, max_lines=2)
            draw_wrapped(d, x0 + 20, y0 + 48, cd, F_SM, MUTED, cw - 30, line_gap=3, max_lines=4)

    elif kind == "pyramid":
        layers = spec["layers"]  # top to bottom [(label, sub, color)]
        n = len(layers)
        top_y = 76
        total_h = 310
        lh = total_h // n
        cx = pw // 2
        for i, (lbl, sub, col) in enumerate(layers):
            w_top = int(160 + (i / n) * 380)
            w_bot = int(160 + ((i + 1) / n) * 380)
            y0 = top_y + i * lh
            y1 = y0 + lh - 6
            pts = [(cx - w_top // 2, y0), (cx + w_top // 2, y0), (cx + w_bot // 2, y1), (cx - w_bot // 2, y1)]
            d.polygon(pts, fill=col, outline=BG_DARK)
            bb1 = d.textbbox((0, 0), lbl, font=F_BODY_B)
            d.text((cx - (bb1[2] - bb1[0]) // 2, y0 + 18), lbl, font=F_BODY_B, fill=IVORY)
            bb2 = d.textbbox((0, 0), sub, font=F_SM)
            d.text((cx - (bb2[2] - bb2[0]) // 2, y0 + 46), sub, font=F_SM, fill=(245, 245, 245))
        if spec.get("note"):
            draw_wrapped(d, 30, ph - 52, spec["note"], F_SM_B, GOLD, pw - 60, max_lines=2)

    elif kind == "compare_hv":
        # Horizontal vs Vertical diagram
        d.rounded_rectangle([28, 76, pw - 28, 224], radius=14, fill=CARD_SOFT, outline=GOLD, width=2)
        d.text((48, 92), spec.get("left_title", "HORIZONTAL (DIFERENSIASI)"), font=F_SM_B, fill=GOLD)
        labels_h = spec.get("left_items", ["Suku", "Agama", "Profesi", "Klan"])
        bx = 48
        bw = (pw - 126) // len(labels_h)
        for lbl in labels_h:
            d.rounded_rectangle([bx, 134, bx + bw - 10, 196], radius=10, fill=(140, 96, 22))
            bb = d.textbbox((0, 0), lbl, font=F_SM_B)
            d.text((bx + (bw - 10 - (bb[2] - bb[0])) // 2, 155), lbl, font=F_SM_B, fill=IVORY)
            bx += bw
        d.rounded_rectangle([28, 246, pw - 28, 424], radius=14, fill=CARD_SOFT, outline=SKY, width=2)
        d.text((48, 262), spec.get("right_title", "VERTIKAL (STRATIFIKASI)"), font=F_SM_B, fill=SKY)
        labels_v = spec.get("right_items", ["Lapisan Atas", "Lapisan Menengah", "Lapisan Bawah"])
        for i, lbl in enumerate(labels_v):
            vy = 300 + i * 38
            d.rounded_rectangle([48 + i * 24, vy, pw - 48 - i * 24, vy + 30], radius=8, fill=(26 + i * 18, 90 + i * 10, 135))
            bb = d.textbbox((0, 0), lbl, font=F_SM_B)
            d.text(((pw - (bb[2] - bb[0])) // 2, vy + 5), lbl, font=F_SM_B, fill=IVORY)

    elif kind == "stat_hero":
        stats = spec["stats"]  # [(big, label, color)]
        n = len(stats)
        gap = 18
        cw = (pw - 56 - gap * (n - 1)) // n
        for i, (big, lbl, col) in enumerate(stats):
            x0 = 28 + i * (cw + gap)
            d.rounded_rectangle([x0, 94, x0 + cw, 286], radius=16, fill=CARD_SOFT, outline=col, width=2)
            bb = d.textbbox((0, 0), big, font=F_BIG_NUM)
            d.text((x0 + (cw - (bb[2] - bb[0])) // 2, 132), big, font=F_BIG_NUM, fill=col)
            draw_wrapped(d, x0 + 18, 200, lbl, F_SM_B, IVORY, cw - 36, max_lines=3)
        if spec.get("note"):
            d.rounded_rectangle([28, 320, pw - 28, ph - 30], radius=12, fill=(18, 52, 46), outline=EMERALD, width=1)
            draw_wrapped(d, 46, 344, spec["note"], F_BODY, IVORY, pw - 92, line_gap=6, max_lines=4)

    elif kind == "map_pins":
        # Stylized Indonesia archipelago silhouette + numbered tradition/location pins
        d.rounded_rectangle([28, 68, pw - 28, 300], radius=14, fill=(13, 44, 66))
        # Abstract archipelago blobs (Sumatra, Java, Kalimantan, Sulawesi, Bali-NT, Papua)
        blobs = [
            [(72, 140), (146, 178), (156, 214), (118, 218), (62, 162)],
            [(166, 224), (274, 228), (276, 246), (168, 244)],
            [(210, 128), (298, 124), (310, 186), (222, 188)],
            [(344, 134), (382, 136), (390, 198), (350, 204)],
            [(298, 232), (392, 236), (392, 252), (298, 248)],
            [(462, 142), (574, 168), (586, 224), (504, 214), (454, 176)],
        ]
        for poly in blobs:
            d.polygon(poly, fill=(52, 108, 92), outline=(120, 190, 160))
        pins = spec["pins"]  # [(name, x, y, color, short)]
        for i, (name, px, py, col, _short) in enumerate(pins):
            d.ellipse([px - 15, py - 15, px + 15, py + 15], fill=col, outline=IVORY, width=2)
            d.text((px - 5, py - 10), str(i + 1), font=F_SM_B, fill=IVORY)
        y = 316
        for i, (name, _px, _py, col, short) in enumerate(pins):
            col_x = 30 if i % 2 == 0 else 330
            if i % 2 == 0 and i > 0:
                y += 42
            d.ellipse([col_x, y + 4, col_x + 20, y + 24], fill=col)
            d.text((col_x + 6, y + 4), str(i + 1), font=F_SM_B, fill=IVORY)
            d.text((col_x + 28, y + 2), f"{name}: {short}", font=F_SM, fill=IVORY)

    return img


def make_cover(cfg: dict[str, Any], out_png: Path, out_webp: Path) -> Image.Image:
    accent = cfg["accent"]
    img = Image.new("RGB", (W, H), BG_DARK)
    d = ImageDraw.Draw(img)
    # Subtle geometric accent frame
    d.rectangle([0, 0, W, 10], fill=accent)
    d.rectangle([0, H - 10, W, H], fill=accent)
    d.rounded_rectangle([54, 58, W - 54, H - 58], radius=24, fill=CARD_BG, outline=accent, width=3)
    # Decorative circles (flat geometric, low opacity feel)
    d.ellipse([930, 130, 1210, 410], fill=(*accent,))
    d.ellipse([960, 160, 1180, 380], fill=CARD_BG)
    d.text((995, 232), cfg["bab_code"], font=F_BIG_NUM, fill=GOLD)
    d.text((995, 286), cfg["subject_short"], font=F_CARD_T, fill=IVORY)

    d.rounded_rectangle([104, 118, 390, 158], radius=8, fill=accent)
    d.text((120, 127), f"{cfg['subject_label']}  ·  KELAS X", font=F_BADGE, fill=IVORY)
    y = draw_wrapped(d, 104, 188, cfg["cover_title"], F_HERO, IVORY, max_w=800, line_gap=10, max_lines=3)
    y = draw_wrapped(d, 104, y + 18, cfg["cover_subtitle"], F_SUB, GOLD, max_w=780, line_gap=8, max_lines=3)
    d.line([(104, y + 36), (860, y + 36)], fill=(65, 85, 110), width=2)
    draw_wrapped(d, 104, y + 58, cfg["cover_footer"], F_BODY, MUTED, max_w=780, line_gap=6, max_lines=3)
    d.text((104, H - 118), "AntroGeoPKN10 · SMA Shine High School · Kurikulum Merdeka Fase E", font=F_SM_B, fill=MUTED)

    img.save(out_png)
    img.save(out_webp, "WEBP", quality=86)
    return img


def render_video(cfg: dict[str, Any]) -> dict[str, Any]:
    vid_id = cfg["id"]
    accent = cfg["accent"]
    work_dir = WORK_ROOT / vid_id
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4 = OUT_DIR / cfg["filename"]
    out_png = OUT_DIR / cfg["cover_name"]
    out_webp = COVER_PUBLIC_DIR / cfg["cover_webp"]

    print(f"[START] {vid_id} -> {out_mp4.name}", flush=True)
    cover = make_cover(cfg, out_png, out_webp)
    audio_wav, timeline = prepare_audio(cfg, work_dir)
    total_dur = get_duration(audio_wav)
    total_frames = int(math.ceil(total_dur * FPS))

    # Build word-level subtitle chunks
    sub_chunks: list[tuple[float, float, str]] = []
    for tl_sc in timeline:
        words = tl_sc["words"]
        chunk: list[dict[str, Any]] = []
        for w in words:
            chunk.append(w)
            if len(chunk) >= 9 or w["word"].endswith((".", ",", "!", "?", ":")):
                txt = " ".join(x["word"] for x in chunk)
                sub_chunks.append((chunk[0]["start"], chunk[-1]["end"] + 0.15, txt))
                chunk = []
        if chunk:
            sub_chunks.append((chunk[0]["start"], chunk[-1]["end"] + 0.15, " ".join(x["word"] for x in chunk)))

    # Pre-render visual panels and scene base frames
    scene_frames: list[tuple[float, float, list[tuple[float, Image.Image]]]] = []
    for sc, tl_sc in zip(cfg["scenes"], timeline):
        ts, te = tl_sc["start"], tl_sc["end"]
        words = tl_sc["words"]
        bullets = sc["bullets"]
        b_times: list[float] = []
        for bi, b in enumerate(bullets):
            fallback = ts + (bi / max(1, len(bullets))) * (te - ts)
            cues = b.get("cue", [])
            bt = find_cue(words, cues, ts, fallback) if cues else fallback
            b_times.append(bt)

        # Render states per bullet index
        states: list[tuple[float, Image.Image]] = []
        vis_img = render_visual_panel(sc["visual"], accent)
        for bi, bt in enumerate(b_times):
            fr = Image.new("RGB", (W, H), BG_DARK)
            d = ImageDraw.Draw(fr)
            d.text((38, 22), f"{cfg['subject_label']}  ·  {cfg['bab_code']}", font=F_TOP, fill=accent)
            rh = sc.get("badge", "")
            bb = d.textbbox((0, 0), rh, font=F_TOP)
            d.text((W - 38 - (bb[2] - bb[0]), 22), rh, font=F_TOP, fill=MUTED)
            # Title right of diagram
            fr.paste(vis_img, (38, 72))
            rx = 708
            rw = W - rx - 38
            ty = draw_wrapped(d, rx, 76, sc["title"], F_TITLE, IVORY, max_w=rw, line_gap=6, max_lines=3)
            ty = draw_wrapped(d, rx, ty + 8, sc.get("subtitle", ""), F_SM, GOLD, max_w=rw, line_gap=4, max_lines=2)
            d.line([(rx, ty + 14), (W - 38, ty + 14)], fill=(58, 75, 98), width=1)
            by = ty + 30
            for j, b in enumerate(bullets):
                is_active = j == bi
                is_done = j < bi
                box_col = (28, 48, 70) if is_active else CARD_BG
                out_col = accent if is_active else (52, 68, 88)
                txt_col = IVORY if (is_active or is_done) else MUTED
                d.rounded_rectangle([rx, by, W - 38, by + 68], radius=12, fill=box_col, outline=out_col, width=2 if is_active else 1)
                d.ellipse([rx + 14, by + 26, rx + 26, by + 38], fill=accent if is_active else (EMERALD if is_done else (80, 96, 118)))
                draw_wrapped(d, rx + 36, by + 13, b["text"], F_SM_B if is_active else F_SM, txt_col, rw - 50, line_gap=3, max_lines=3)
                by += 80
            # Subtitle bar background
            d.rectangle([0, 560, W, H], fill=(10, 16, 25))
            d.line([(0, 560), (W, 560)], fill=(42, 56, 76), width=1)
            states.append((bt, fr))
        states.sort(key=lambda x: x[0])
        if states:
            states[0] = (ts, states[0][1])
        scene_frames.append((ts, te, states))

    # Encode via ffmpeg pipe
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-", "-i", str(audio_wav),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "27",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
        "-shortest", "-movflags", "+faststart", str(out_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    sc_idx = 0
    sub_idx = 0
    t0 = time.time()
    for fi in range(total_frames):
        t = fi / FPS
        if t < 1.2:
            frame = cover.copy()
        else:
            while sc_idx < len(scene_frames) - 1 and t >= scene_frames[sc_idx][1]:
                sc_idx += 1
            _ts, _te, states = scene_frames[sc_idx]
            active_fr = states[0][1]
            for st_t, st_img in states:
                if t >= st_t:
                    active_fr = st_img
            frame = active_fr.copy()
            d = ImageDraw.Draw(frame)
            # Progress bar
            p = min(1.0, t / max(0.1, total_dur))
            d.rectangle([0, 0, int(W * p), 6], fill=accent)
            # Active subtitle
            while sub_idx < len(sub_chunks) - 1 and t > sub_chunks[sub_idx][1]:
                sub_idx += 1
            if sub_chunks:
                ss, se, stxt = sub_chunks[sub_idx]
                if ss - 0.15 <= t <= se + 0.25:
                    bb = d.textbbox((0, 0), stxt, font=F_SUBTITLE)
                    tw = bb[2] - bb[0]
                    if tw <= W - 120:
                        d.text(((W - tw) // 2, 620), stxt, font=F_SUBTITLE, fill=IVORY)
                    else:
                        draw_wrapped(d, 70, 594, stxt, F_SUBTITLE, IVORY, W - 140, line_gap=6, max_lines=2)
        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    assert proc.wait() == 0
    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    print(f"[DONE] {out_mp4.name} | dur={total_dur:.1f}s | size={size_mb} MB | render={time.time()-t0:.1f}s", flush=True)
    return {"id": vid_id, "file": out_mp4.name, "duration": round(total_dur, 1), "size_mb": size_mb}


# ── 4 VIDEO CONFIGURATIONS ────────────────────────────────────────────────────
VIDEOS: list[dict[str, Any]] = [
    {
        "id": "ant_bab2",
        "subject_label": "ANTROPOLOGI",
        "subject_short": "ANTRO X",
        "bab_code": "BAB 2",
        "accent": (184, 128, 30),
        "filename": "4 - Bab 2 Diferensiasi Sosial (Antropologi Kelas 10 SMA).mp4",
        "cover_name": "4 - Bab 2 Diferensiasi Sosial - Cover.png",
        "cover_webp": "cover-ant2.webp",
        "cover_title": "DIFERENSIASI SOSIAL",
        "cover_subtitle": "Penggolongan horizontal: ras, suku, klan Sorong-Nusantara, agama, profesi & gender",
        "cover_footer": "Materi Lengkap Antropologi Kelas X Fase E · Berdasarkan CP/ATP & Data BPS–Kemenag 2025",
        "scenes": [
            {
                "id": "a2_s1",
                "badge": "HAKIKAT DIFERENSIASI",
                "title": "Horizontal vs Vertikal",
                "subtitle": "Membedakan perbedaan setara dari pelapisan bertingkat",
                "visual": {
                    "kind": "compare_hv",
                    "title": "Perbandingan Struktur Sosial",
                    "left_title": "HORIZONTAL · DIFERENSIASI (SETARA)",
                    "left_items": ["Ras", "Suku", "Agama", "Profesi"],
                    "right_title": "VERTIKAL · STRATIFIKASI (BERTINGKAT)",
                    "right_items": ["Lapisan Atas (Modal / Kuasa)", "Lapisan Menengah", "Lapisan Bawah"],
                },
                "bullets": [
                    {"text": "Diferensiasi sosial: penggolongan sejajar tanpa hierarki derajat.", "cue": ["penggolongan"]},
                    {"text": "3 ciri utama: ciri fisik, ciri sosial (peran), dan ciri budaya.", "cue": ["tiga ciri"]},
                    {"text": "Berbeda dari stratifikasi yang menyusun kelas atas–bawah.", "cue": ["stratifikasi"]},
                ],
                "tts": "Selamat datang di Antropologi Kelas sepuluh, Bab dua: Diferensiasi Sosial. Diferensiasi sosial adalah penggolongan anggota masyarakat secara horizontal atau sejajar, tanpa menempatkan satu golongan lebih tinggi dari lainnya. Terdapat tiga ciri utama, yaitu ciri fisik, ciri sosial seperti profesi, dan ciri budaya seperti suku serta adat. Konsep ini berbeda dengan stratifikasi sosial yang menyusun masyarakat secara vertikal bertingkat.",
            },
            {
                "id": "a2_s2",
                "badge": "RAS & BAHASA DAERAH",
                "title": "99,9% DNA Identik & 718 Bahasa",
                "subtitle": "Bukti antropologi modern & kekayaan Nusantara",
                "visual": {
                    "kind": "stat_hero",
                    "title": "Fakta Ilmiah & Data BPS / Badan Bahasa",
                    "stats": [
                        ("99,9%", "DNA manusia modern identik (AAA & AABA)", EMERALD),
                        ("1.340", "Suku bangsa tercatat BPS SP 2010", GOLD),
                        ("428", "Bahasa daerah ada di Tanah Papua", SKY),
                    ],
                    "note": "Ras adalah konstruksi sosial, bukan hierarki biologis. Indonesia memiliki 718 bahasa daerah yang wajib dihormati & dilestarikan.",
                },
                "bullets": [
                    {"text": "99,9% DNA Homo sapiens identik; warna kulit hanyalah adaptasi iklim.", "cue": ["DNA"]},
                    {"text": "Sensus BPS mencatat sekitar 1.340 suku bangsa di Nusantara.", "cue": ["seribu tiga ratus"]},
                    {"text": "428 dari 718 bahasa daerah berada di Papua (termasuk Suku Moi).", "cue": ["empat ratus"]},
                ],
                "tts": "Pernyataan resmi para ahli antropologi biologis membuktikan sembilan puluh sembilan koma sembilan persen DNA manusia modern identik. Variasi warna kulit hanyalah adaptasi iklim, bukan tanda keunggulan. Di Indonesia, Sensus BPS mencatat sekitar seribu tiga ratus empat puluh suku bangsa, dan Badan Bahasa mencatat tujuh ratus delapan belas bahasa daerah — termasuk empat ratus dua puluh delapan bahasa di Tanah Papua.",
            },
            {
                "id": "a2_s3",
                "badge": "KLAN & KEKERABATAN",
                "title": "Tiga Sistem Kekerabatan RI",
                "subtitle": "Patrilineal, Matrilineal & Parental setara",
                "visual": {
                    "kind": "cards_grid",
                    "title": "Sistem Garis Keturunan Nusantara",
                    "cards": [
                        ("Patrilineal (Ayah)", "Suku Moi (gelet Sorong), Biak (keret), Dani, Batak (marga).", GOLD),
                        ("Matrilineal (Ibu)", "Minangkabau — terbesar di dunia; mamak & Bundo Kanduang.", EMERALD),
                        ("Parental / Bilateral", "Ayah & ibu seimbang: Jawa, Sunda & warga perkotaan.", SKY),
                        ("Profesi & Gender", "Semua peran kerja & gender berkedudukan setara haknya.", ROSE),
                    ],
                },
                "bullets": [
                    {"text": "Patrilineal: garis ayah (Moi gelet di Sorong, Biak keret, Batak).", "cue": ["Patrilineal"]},
                    {"text": "Matrilineal: garis ibu di Minangkabau Sumatra Barat.", "cue": ["Matrilineal"]},
                    {"text": "Parental: garis ayah dan ibu seimbang di Jawa dan Sunda.", "cue": ["Parental"]},
                ],
                "tts": "Pada diferensiasi klan, Indonesia mengenal tiga sistem yang setara. Pertama, patrilineal melalui garis ayah seperti marga Batak, sistem gelet Suku Moi di Sorong, dan keret Suku Biak. Kedua, matrilineal melalui garis ibu pada masyarakat Minangkabau. Ketiga, parental atau bilateral yang menarik garis keturunan ayah dan ibu secara seimbang seperti di Jawa dan Sunda.",
            },
            {
                "id": "a2_s4",
                "badge": "AGAMA & IKUB 2025",
                "title": "Merawat Kebersamaan Aktif",
                "subtitle": "Putusan MK 97/2016 & skor kerukunan Kemenag",
                "visual": {
                    "kind": "bars",
                    "title": "Dimensi Indeks Kerukunan Umat Beragama (IKUB) 2025",
                    "items": [
                        ("Toleransi", 88.82, 100, EMERALD, ""),
                        ("Kesetaraan", 79.35, 100, SKY, ""),
                        ("Skor IKUB Total", 77.89, 100, GOLD, ""),
                        ("Kebersamaan", 65.49, 100, ROSE, ""),
                    ],
                    "note": "Toleransi pasif sudah tinggi, namun skor Kebersamaan masih perlu didorong lewat kerja sama aktif lintas suku & iman.",
                },
                "bullets": [
                    {"text": "Putusan MK 97/2016 melindungi hak KTP-el Penghayat Kepercayaan.", "cue": ["Mahkamah Konstitusi"]},
                    {"text": "Skor IKUB 2025 mencetak rekor 77,89 (Toleransi 88,82).", "cue": ["IKUB"]},
                    {"text": "Kebersamaan 65,49 mengajak kita berkolaborasi aktif di sekolah.", "cue": ["Kebersamaan"]},
                ],
                "tts": "Putusan Mahkamah Konstitusi nomor sembilan puluh tujuh tahun dua ribu enam belas menegaskan kesetaraan warga Penghayat Kepercayaan pada KTP elektronik. Sementara itu, IKUB Kemenag dua ribu dua puluh lima mencapai rekor tujuh puluh tujuh koma delapan sembilan dengan skor toleransi tinggi delapan puluh delapan koma delapan dua. Namun dimensi kebersamaan masih enam puluh lima koma empat sembilan — artinya kita perlu memperbanyak kolaborasi nyata lintas suku dan agama.",
            },
        ],
    },
    {
        "id": "ant_bab3",
        "subject_label": "ANTROPOLOGI",
        "subject_short": "ANTRO X",
        "bab_code": "BAB 3",
        "accent": (92, 122, 74),
        "filename": "5 - Bab 3 Stratifikasi Sosial (Antropologi Kelas 10 SMA).mp4",
        "cover_name": "5 - Bab 3 Stratifikasi Sosial - Cover.png",
        "cover_webp": "cover-ant3.webp",
        "cover_title": "STRATIFIKASI SOSIAL",
        "cover_subtitle": "4 dasar pelapisan, sifat tertutup/terbuka/campuran, mobilitas & keadilan sosial",
        "cover_footer": "Materi Lengkap Antropologi Kelas X Fase E · Memahami Pelapisan Vertikal & Empati Sosial",
        "scenes": [
            {
                "id": "a3_s1",
                "badge": "4 DASAR PELAPISAN",
                "title": "Piramida Stratifikasi Sosial",
                "subtitle": "Dari kata stratum: pelapisan masyarakat secara vertikal",
                "visual": {
                    "kind": "pyramid",
                    "title": "Empat Dasar Pembentukan Stratifikasi",
                    "layers": [
                        ("KEKUASAAN", "Jabatan & wewenang kebijakan", (45, 92, 62)),
                        ("KEKAYAAN", "Kepemilikan aset, modal & pendapatan", (65, 118, 78)),
                        ("KEHORMATAN", "Gelar adat, keturunan & keteladanan", (88, 138, 92)),
                        ("ILMU PENGETAHUAN", "Pendidikan, keahlian & sertifikasi", (112, 158, 108)),
                    ],
                    "note": "Keempat dasar ini saling menguatkan: pendidikan membuka akses jabatan & kesejahteraan.",
                },
                "bullets": [
                    {"text": "Stratifikasi membagi warga ke lapisan atas, menengah, dan bawah.", "cue": ["vertikal"]},
                    {"text": "4 dasar utama: kekayaan, kekuasaan, kehormatan, ilmu.", "cue": ["empat dasar"]},
                    {"text": "Terbentuk secara alamiah (adat) maupun sengaja (organisasi).", "cue": ["alamiah"]},
                ],
                "tts": "Selamat datang di Bab tiga Antropologi Kelas sepuluh: Stratifikasi Sosial. Stratifikasi berasal dari kata stratum yang berarti pelapisan masyarakat secara vertikal. Ada empat dasar pembentukannya, yaitu kekayaan, kekuasaan, kehormatan, dan ilmu pengetahuan. Pelapisan ini dapat tumbuh secara alamiah karena penghormatan usia atau adat, maupun sengaja disusun melalui aturan organisasi seperti birokrasi dan kepangkatan.",
            },
            {
                "id": "a3_s2",
                "badge": "SIFAT & MOBILITAS",
                "title": "Tertutup, Terbuka & Campuran",
                "subtitle": "Seberapa mudah warga berpindah lapisan sosial?",
                "visual": {
                    "kind": "cards_grid",
                    "title": "Sifat Pelapisan & Mobilitas Sosial",
                    "cards": [
                        ("Tertutup (Kasta)", "Status sejak lahir; mobilitas vertikal sangat terbatas.", ROSE),
                        ("Terbuka (Kelas)", "Status diraih lewat pendidikan, usaha, dan prestasi.", EMERALD),
                        ("Campuran", "Memadukan gelar keturunan adat dengan prestasi modern.", SKY),
                        ("3 Arah Mobilitas", "Social climbing (naik), sinking (turun), & horizontal (setara).", GOLD),
                    ],
                },
                "bullets": [
                    {"text": "Tertutup: ditentukan sejak lahir; pahami wangsa Bali secara emik.", "cue": ["tertutup"]},
                    {"text": "Terbuka: pendidikan menjadi saluran utama social climbing.", "cue": ["terbuka"]},
                    {"text": "Campuran: kombinasi unsur keturunan adat dan usaha pribadi.", "cue": ["campuran"]},
                ],
                "tts": "Berdasarkan sifatnya, stratifikasi terbagi tiga. Pertama sistem tertutup, di mana kedudukan ditentukan sejak lahir seperti kasta kaku. Kedua sistem terbuka, tempat warga naik lapisan atau social climbing melalui pendidikan dan prestasi. Ketiga sistem campuran yang menggabungkan kehormatan keturunan dengan peluang usaha modern. Mobilitas sosial dapat bergerak vertikal naik, vertikal turun akibat kebangkrutan, maupun horizontal di lapisan setara.",
            },
            {
                "id": "a3_s3",
                "badge": "KLASIFIKASI & SEJARAH RI",
                "title": "Ekonomi, Sosial & Politik",
                "subtitle": "Dari kerajaan feodal hingga masyarakat digital modern",
                "visual": {
                    "kind": "bars",
                    "title": "Tipe Stratifikasi Politik & Akses Kesempatan",
                    "items": [
                        ("Demokratis (Pemilu Terbuka)", 92, 100, EMERALD, "%"),
                        ("Campuran / Perlu Pengawasan", 58, 100, GOLD, "%"),
                        ("Oligarkis (Elite Kecil)", 30, 100, ROSE, "%"),
                        ("Kasta Politik (Keturunan)", 12, 100, (148, 163, 184), "%"),
                    ],
                    "note": "Di Indonesia: Kerajaan (feodal) → Kolonial (ras) → Kemerdekaan (kelas menengah) → Kontemporer (kesenjangan digital).",
                },
                "bullets": [
                    {"text": "Kriteria sosial: kasta, feodal (kerajaan), dan kelas modern.", "cue": ["feodal"]},
                    {"text": "Kriteria politik: kasta, oligarkis, dan demokratis.", "cue": ["oligarkis"]},
                    {"text": "Kesenjangan kota–desa & digital jadi tantangan kontemporer.", "cue": ["digital"]},
                ],
                "tts": "Stratifikasi diklasifikasikan menurut ekonomi, sosial seperti feodal dan kelas modern, serta politik yang mencakup tipe kasta, oligarkis, dan demokratis. Dalam sejarah Indonesia, pelapisan berubah dari sistem feodal kerajaan, segregasi rasial masa kolonial, bangkitnya kelas menengah pasca kemerdekaan, hingga tantangan akses digital pada era kontemporer.",
            },
            {
                "id": "a3_s4",
                "badge": "KEADILAN & EMPATI",
                "title": "Menghapus Hambatan Tak Adil",
                "subtitle": "Keadilan kesempatan & etika kajian sosial inklusif",
                "visual": {
                    "kind": "stat_hero",
                    "title": "Aksi Nyata Sekolah Inklusif",
                    "stats": [
                        ("100%", "Hormati privasi narasumber riset", EMERALD),
                        ("3", "Saluran: beasiswa, dialog, tutor sebaya", GOLD),
                        ("0", "Diskriminasi atas latar keluarga", SKY),
                    ],
                    "note": "Keadilan sosial berarti menghapus hambatan tidak adil agar setiap anak memiliki kesempatan layak meraih cita-cita.",
                },
                "bullets": [
                    {"text": "Hambatan mobilitas: biaya pendidikan, diskriminasi, jaringan.", "cue": ["hambatan"]},
                    {"text": "Keadilan sosial = kesetaraan kesempatan, bukan hasil sama persis.", "cue": ["keadilan"]},
                    {"text": "Jaga anonimitas & persetujuan warga dalam projek observasi.", "cue": ["anonimitas"]},
                ],
                "tts": "Mempelajari stratifikasi bukan untuk menilai status teman, melainkan menumbuhkan empati. Hambatan mobilitas seperti biaya pendidikan dan terbatasnya jaringan dapat dikurangi lewat beasiswa serta pendampingan belajar. Keadilan sosial berarti menghapus hambatan tidak adil. Dalam tugas observasi sosial, selalu jaga anonimitas dan privasi setiap narasumber.",
            },
        ],
    },
    {
        "id": "pkn_bab3",
        "subject_label": "PENDIDIKAN PANCASILA",
        "subject_short": "PKN X",
        "bab_code": "BAB 3",
        "accent": (185, 28, 28),
        "filename": "6 - Bab 3 Bhinneka Tunggal Ika (Pendidikan Pancasila Kelas 10 SMA).mp4",
        "cover_name": "6 - Bab 3 Bhinneka Tunggal Ika - Cover.png",
        "cover_webp": "cover-pkn3.webp",
        "cover_title": "BHINNEKA TUNGGAL IKA",
        "cover_subtitle": "Makna semboyan, toleransi keberagaman, gotong royong & ekonomi kekeluargaan",
        "cover_footer": "Materi Lengkap Pendidikan Pancasila Kelas X Fase E · Berdasarkan CP/ATP & UU No. 24 Tahun 2009",
        "scenes": [
            {
                "id": "p3_s1",
                "badge": "SEJARAH & MAKNA",
                "title": "Dari Sutasoma ke Garuda",
                "subtitle": "Dasar hukum semboyan persatuan Indonesia",
                "visual": {
                    "kind": "stat_hero",
                    "title": "Makna Tanggal Proklamasi pada Garuda Pancasila",
                    "stats": [
                        ("17", "Bulu sayap (tanggal)", (185, 28, 28)),
                        ("8", "Bulu ekor (Agustus)", GOLD),
                        ("19/45", "Pangkal ekor & leher (1945)", SKY),
                    ],
                    "note": "Ditulis Mpu Tantular di Kitab Sutasoma, dirancang Sultan Hamid II, dan ditegaskan Pasal 24 Ayat (4) UU No. 24 Tahun 2009.",
                },
                "bullets": [
                    {"text": "Berasal dari Kitab Sutasoma karya Mpu Tantular (Majapahit).", "cue": ["Sutasoma"]},
                    {"text": "Diangkat M. Yamin di BPUPK; masuk lambang Garuda Sultan Hamid II.", "cue": ["Sultan Hamid"]},
                    {"text": "Diatur resmi dalam Pasal 24 Ayat (4) UU No. 24 Tahun 2009.", "cue": ["dua puluh empat"]},
                ],
                "tts": "Selamat datang di Pendidikan Pancasila Kelas sepuluh, Bab tiga: Bhinneka Tunggal Ika. Semboyan ini ditulis pujangga Majapahit Mpu Tantular dalam Kitab Sutasoma. Pada sidang pertama BPUPK, Mohammad Yamin mengangkatnya kembali hingga diusulkan Soekarno masuk dalam lambang Garuda Pancasila rancangan Sultan Hamid dua. Kedudukan hukumnya ditegaskan Pasal dua puluh empat ayat empat Undang-Undang Nomor dua puluh empat tahun dua ribu sembilan.",
            },
            {
                "id": "p3_s2",
                "badge": "GOTONG ROYONG NUSANTARA",
                "title": "5 Tradisi Kerja Sama Daerah",
                "subtitle": "Kerelaan dan keikhlasan tanpa pamrih di seluruh pulau",
                "visual": {
                    "kind": "map_pins",
                    "title": "Peta Tradisi Gotong Royong Indonesia",
                    "pins": [
                        ("Marsiadapari", 110, 178, (185, 28, 28), "Sumut"),
                        ("Sambatan", 220, 234, GOLD, "Jawa"),
                        ("Subak", 308, 240, EMERALD, "Bali"),
                        ("Mapalus", 370, 162, SKY, "Sulut"),
                        ("Bakar Batu", 522, 184, (92, 122, 74), "Papua"),
                    ],
                },
                "bullets": [
                    {"text": "Marsiadapari (Sumut), Sambatan (Jawa), dan Subak (Bali).", "cue": ["Marsiadapari"]},
                    {"text": "Mapalus di Minahasa serta Bakar Batu di Papua.", "cue": ["Mapalus"]},
                    {"text": "Berbeda dari kerja sama kontrak: gotong royong tanpa pamrih.", "cue": ["tanpa pamrih"]},
                ],
                "tts": "Nusantara memiliki kekayaan tradisi gotong royong seperti Marsiadapari di Sumatra Utara, Sambatan di Jawa, Subak di Bali, Mapalus di Minahasa Sulawesi Utara, serta Bakar Batu di Papua. Berbeda dengan kerja sama biasa yang terikat kontrak bisnis, gotong royong menekankan kerelaan, keikhlasan, kepercayaan, dan tolong-menolong tanpa pamrih.",
            },
            {
                "id": "p3_s3",
                "badge": "KOENTJARANINGRAT",
                "title": "4 Jenis Gotong Royong",
                "subtitle": "Penerapan nyata di masyarakat & lingkungan sekolah",
                "visual": {
                    "kind": "cards_grid",
                    "title": "Klasifikasi Gotong Royong Koentjaraningrat",
                    "cards": [
                        ("1. Pertanian", "Menanam dan memanen bersama secara bergiliran.", EMERALD),
                        ("2. Rumah Tangga", "Kerja bakti memperbaiki rumah & lingkungan desa.", GOLD),
                        ("3. Upacara / Pesta", "Membantu persiapan hajatan, adat, & perayaan.", SKY),
                        ("4. Bencana & Duka", "Evakuasi korban, posko bantuan & santunan sukarela.", ROSE),
                    ],
                },
                "bullets": [
                    {"text": "Meliputi pertanian, rumah tangga, upacara, dan bencana.", "cue": ["empat jenis"]},
                    {"text": "Di sekolah: piket kelas, kerja bakti, dan diskusi harmonis.", "cue": ["piket"]},
                    {"text": "Tolak isu SARA agar ruang digital dan sekolah tetap rukun.", "cue": ["SARA"]},
                ],
                "tts": "Antropolog Koentjaraningrat membagi empat jenis gotong royong di masyarakat, yaitu pada kegiatan pertanian, sekitar rumah tangga, persiapan upacara atau pesta, serta saat terjadi bencana atau kedukaan. Di sekolah, siswa mewujudkannya lewat piket kelas sukarela, kerja bakti, serta menolak penyebaran isu SARA yang provokatif.",
            },
            {
                "id": "p3_s4",
                "badge": "EKONOMI PANCASILA",
                "title": "Koperasi & Asas Kekeluargaan",
                "subtitle": "Menjaga kemakmuran bersama & lingkungan sehat",
                "visual": {
                    "kind": "compare_hv",
                    "title": "Asas Kekeluargaan vs Persaingan Bebas",
                    "left_title": "EKONOMI PANCASILA (KOPERASI)",
                    "left_items": ["Solidaritas", "Adil", "Rukun", "Sehat"],
                    "right_title": "DAMPAK PERSAINGAN BEBAS TANPA BATAS",
                    "right_items": ["Monopoli Segelintir Pihak", "Kesenjangan Ekonomi Lebar", "Abaikan Hak Lingkungan"],
                },
                "bullets": [
                    {"text": "Mohammad Hatta: koperasi dibangun atas tolong-menolong.", "cue": ["Mohammad Hatta"]},
                    {"text": "Menolak persaingan bebas yang memicu ketimpangan sosial.", "cue": ["persaingan bebas"]},
                    {"text": "Wajib menghormati hak warga atas lingkungan bersih & sehat.", "cue": ["lingkungan"]},
                ],
                "tts": "Dalam bidang ekonomi, Bapak Koperasi Mohammad Hatta menekankan koperasi sebagai usaha bersama berdasarkan asas kekeluargaan dan tolong-menolong. Prinsip ini menolak persaingan bebas yang menindas kelompok lemah, serta menuntut kegiatan ekonomi menghormati hak dasar manusia termasuk lingkungan yang bersih dan sehat.",
            },
        ],
    },
    {
        "id": "pkn_bab4",
        "subject_label": "PENDIDIKAN PANCASILA",
        "subject_short": "PKN X",
        "bab_code": "BAB 4",
        "accent": (51, 65, 85),
        "filename": "7 - Bab 4 NKRI dan Bela Negara (Pendidikan Pancasila Kelas 10 SMA).mp4",
        "cover_name": "7 - Bab 4 NKRI dan Bela Negara - Cover.png",
        "cover_webp": "cover-pkn4.webp",
        "cover_title": "NKRI & BELA NEGARA",
        "cover_subtitle": "Hak-kewajiban warga, asas kewarganegaraan, Pasal 27–30 UUD 1945 & peran pelajar",
        "cover_footer": "Materi Lengkap Pendidikan Pancasila Kelas X Fase E · Berdasarkan CP/ATP & UU No. 12 Tahun 2006",
        "scenes": [
            {
                "id": "p4_s1",
                "badge": "HAK & KEWAJIBAN",
                "title": "Keseimbangan di 3 Lingkungan",
                "subtitle": "Sekolah, masyarakat, dan negara saling terkait",
                "visual": {
                    "kind": "cards_grid",
                    "title": "Peta Hak & Kewajiban Warga",
                    "cards": [
                        ("Sekolah", "Hak belajar aman (tolak bullying); kewajiban patuh tata tertib.", SKY),
                        ("Masyarakat", "Hak ketertiban & ibadah; kewajiban kerja bakti kolektif.", EMERALD),
                        ("Negara", "Hak kesetaraan hukum; kewajiban bayar pajak & bela negara.", GOLD),
                        ("Pasal 27 Ayat (1)", "Semua warga bersamaan kedudukannya di dalam hukum.", ROSE),
                    ],
                },
                "bullets": [
                    {"text": "Hak = yang diperoleh; kewajiban = yang wajib dijalankan.", "cue": ["diperoleh"]},
                    {"text": "Keseimbangan hak–kewajiban menjaga lingkungan tetap harmonis.", "cue": ["keseimbangan"]},
                    {"text": "Pasal 27 Ayat (1): taat hukum & lalu lintas tanpa kecuali.", "cue": ["lalu lintas"]},
                ],
                "tts": "Selamat datang di Bab empat Pendidikan Pancasila Kelas sepuluh: Negara Kesatuan Republik Indonesia. Hak adalah sesuatu yang seharusnya diperoleh, sedangkan kewajiban adalah sesuatu yang wajib dijalankan. Keseimbangan keduanya penting di sekolah, masyarakat, dan negara. Pasal dua puluh tujuh ayat satu UUD seribu sembilan ratus empat puluh lima menegaskan kesetaraan warga di dalam hukum, seperti kewajiban menaati lalu lintas.",
            },
            {
                "id": "p4_s2",
                "badge": "KEWARGANEGARAAN",
                "title": "Asas Ius Sanguinis & Ius Soli",
                "subtitle": "Memahami Apatride, Bipatride & Naturalisasi (UU 12/2006)",
                "visual": {
                    "kind": "cards_grid",
                    "title": "Empat Konsep Hukum Kewarganegaraan",
                    "cards": [
                        ("Ius Sanguinis", "Status ditentukan keturunan / darah orang tua (dianut RI).", EMERALD),
                        ("Ius Soli", "Status ditentukan tempat atau negara kelahiran.", SKY),
                        ("Apatride", "Tanpa kewarganegaraan (hak sipil menjadi terbatas).", ROSE),
                        ("Bipatride", "Memiliki dua kewarganegaraan sekaligus.", GOLD),
                    ],
                },
                "bullets": [
                    {"text": "Ius sanguinis (keturunan) vs ius soli (tempat lahir).", "cue": ["sanguinis"]},
                    {"text": "Apatride = tanpa negara; Bipatride = dwi-kewarganegaraan.", "cue": ["Apatride"]},
                    {"text": "Naturalisasi memperkuat persatuan sesuai UU No. 12/2006.", "cue": ["Naturalisasi"]},
                ],
                "tts": "Undang-Undang Nomor dua belas tahun dua ribu enam mengatur asas kewarganegaraan. Ius sanguinis berdasarkan keturunan orang tua, sedangkan ius soli berdasarkan tempat lahir. Perbedaan asas antarnegara dapat menimbulkan apatride atau tidak punya kewarganegaraan, dan bipatride atau dua kewarganegaraan. Indonesia juga mengenal naturalisasi bagi warga asing yang berkontribusi bagi bangsa.",
            },
            {
                "id": "p4_s3",
                "badge": "PERAN & KONSTITUSI",
                "title": "Peran Positif, Negatif & Pasal 28",
                "subtitle": "Warga aktif dalam demokrasi & pelayanan publik",
                "visual": {
                    "kind": "compare_hv",
                    "title": "Wujud Peran Warga Negara Indonesia",
                    "left_title": "PERAN POSITIF & PASAL 28",
                    "left_items": ["Layanan", "OSIS", "Aspirasi", "Kritik"],
                    "right_title": "RUANG KEBEBASAN BERTANGGUNG JAWAB",
                    "right_items": ["Peran Negatif: Bebas Memilih Agama", "Bebas Berpendapat Secara Santun", "Wajib Jaga Hak Orang Lain"],
                },
                "bullets": [
                    {"text": "Peran positif: meminta layanan listrik, kesehatan & pendidikan.", "cue": ["positif"]},
                    {"text": "Peran negatif: kebebasan memilih agama tanpa paksaan.", "cue": ["negatif"]},
                    {"text": "Pasal 28: diwujudkan siswa lewat OSIS dan saran konstruktif.", "cue": ["OSIS"]},
                ],
                "tts": "Dalam kehidupan bernegara, peran positif terlihat saat warga meminta pelayanan kesejahteraan seperti listrik dan kesehatan. Peran negatif menjamin kebebasan menentukan pilihan seperti memeluk agama. Adapun Pasal dua puluh delapan menjamin kemerdekaan berserikat dan berpendapat — di sekolah dapat diwujudkan dengan aktif di OSIS serta menyampaikan saran yang santun.",
            },
            {
                "id": "p4_s4",
                "badge": "BELA NEGARA & PASAL 30",
                "title": "Peran Pelajar, Profesi & TNI/Polri",
                "subtitle": "Menjaga kedaulatan dari ancaman militer & non-militer",
                "visual": {
                    "kind": "pyramid",
                    "title": "Komponen Pertahanan & Bela Negara RI",
                    "layers": [
                        ("TNI & POLRI", "Menjaga perbatasan & kamtibmas (Pasal 30)", (185, 28, 28)),
                        ("PENGABDIAN PROFESI", "Dokter, psikolog bencana, guru & teknisi", (51, 65, 85)),
                        ("KETAHANAN LINGKUNGAN", "Cegah polusi & jaga ruang hidup rakyat", (13, 122, 111)),
                        ("PERAN PELAJAR", "PPKn, Pramuka, LDKS & cintai produk lokal", (154, 107, 22)),
                    ],
                    "note": "Bela negara bukan hanya angkat senjata; menjaga lingkungan & berprestasi sesuai keahlian juga bela negara!",
                },
                "bullets": [
                    {"text": "TNI menjaga kedaulatan perbatasan; Polri menjaga kamtibmas.", "cue": ["perbatasan"]},
                    {"text": "Ancaman non-militer termasuk polusi dan kerusakan lingkungan.", "cue": ["lingkungan"]},
                    {"text": "Bela negara pelajar: belajar PPKn, Pramuka, dan LDKS.", "cue": ["Pramuka"]},
                ],
                "tts": "Terakhir, bela negara merupakan hak dan kewajiban seluruh warga sesuai Pasal dua puluh tujuh ayat tiga dan Pasal tiga puluh. TNI menjaga kedaulatan perbatasan dan Polri memelihara keamanan. Warga sipil turut membela negara sesuai profesinya, misalnya psikolog memulihkan korban bencana serta menjaga ketahanan lingkungan dari polusi. Sebagai pelajar, wujud bela negara dimulai dari belajar Pendidikan Pancasila, aktif di Pramuka, dan mengikuti LDKS.",
            },
        ],
    },
]


def main() -> None:
    targets = set(sys.argv[1:]) if len(sys.argv) > 1 else {v["id"] for v in VIDEOS}
    results = []
    for cfg in VIDEOS:
        if cfg["id"] in targets:
            results.append(render_video(cfg))
    print(json.dumps(results, indent=2, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
