"""Render 4 Long-Form HD (1280x720) Synced Educational Videos for AntroGeoPKN10 (v2):
- Bab 2 Diferensiasi Sosial (Antropologi X) — 12 scenes (~5-6 min)
- Bab 3 Stratifikasi Sosial (Antropologi X) — 12 scenes (~5-6 min)
- Bab 3 Bhinneka Tunggal Ika (Pendidikan Pancasila X) — 12 scenes (~5-6 min)
- Bab 4 NKRI & Bela Negara (Pendidikan Pancasila X) — 12 scenes (~5-6 min)

Audio policy: STRICTLY ONE UNIFORM MALE VOICE (id-ID-ArdiNeural) across EVERY scene.
No fallback to female voice. Uses 8x retry with progressive backoff and polite delay.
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
WORK_ROOT = BASE / "work" / "social_v2"
COVER_PUBLIC_DIR = BASE.parent / "public" / "assets" / "videos"
OUT_DIR.mkdir(parents=True, exist_ok=True)
WORK_ROOT.mkdir(parents=True, exist_ok=True)
COVER_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

W, H = 1280, 720
FPS = 20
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
F_TITLE = _load_font(32, bold=True)
F_HERO = _load_font(46, bold=True)
F_SUB = _load_font(20, bold=False)
F_BODY = _load_font(18, bold=False)
F_BODY_B = _load_font(18, bold=True)
F_CARD_T = _load_font(20, bold=True)
F_SM = _load_font(15, bold=False)
F_SM_B = _load_font(15, bold=True)
F_BIG_NUM = _load_font(40, bold=True)
F_SUBTITLE = _load_font(21, bold=True)


def draw_wrapped(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    text: str,
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    fill: tuple[int, int, int],
    max_w: int,
    line_gap: int = 5,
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
    backoffs = [2, 4, 6, 10, 14, 18, 22]
    last_err: Exception | None = None
    for attempt in range(1, 9):
        try:
            comm = edge_tts.Communicate(text, VOICE, rate="+2%", boundary="WordBoundary")
            words: list[dict[str, Any]] = []
            with open(mp3_path, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        start = chunk["offset"] / 10_000_000.0
                        dur = chunk["duration"] / 10_000_000.0
                        words.append({"word": chunk["text"], "start": start, "end": start + dur})
            if not mp3_path.exists() or mp3_path.stat().st_size < 1500:
                raise RuntimeError("Empty or truncated TTS audio received")
            words_json.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            if attempt > 1:
                print(f"  [TTS OK] {mp3_path.name} succeeded on attempt {attempt} ({VOICE})", flush=True)
            return
        except Exception as exc:
            last_err = exc
            if mp3_path.exists():
                try:
                    mp3_path.unlink()
                except OSError:
                    pass
            if attempt <= len(backoffs):
                wait_s = backoffs[attempt - 1]
                print(f"  [TTS RETRY] {mp3_path.name} attempt {attempt}/8 ({VOICE}) failed: {exc}; waiting {wait_s}s...", flush=True)
                await asyncio.sleep(wait_s)
    raise RuntimeError(f"STRICT MALE VOICE TTS failed for {mp3_path.name} after 8 attempts: {last_err}")


def prepare_audio(cfg: dict[str, Any], work_dir: Path) -> tuple[Path, list[dict[str, Any]]]:
    parts_dir = work_dir / "tts"
    parts_dir.mkdir(parents=True, exist_ok=True)
    concat_list = work_dir / "concat.txt"
    timeline: list[dict[str, Any]] = []
    wav_paths: list[Path] = []
    t_cursor = 0.0

    for idx, sc in enumerate(cfg["scenes"]):
        sid = sc["id"]
        mp3 = parts_dir / f"{sid}.mp3"
        wjson = parts_dir / f"{sid}_words.json"
        wav = parts_dir / f"{sid}.wav"
        if not mp3.exists() or not wjson.exists() or mp3.stat().st_size < 1500:
            if idx > 0:
                time.sleep(0.7)
            asyncio.run(synth_scene_tts(sc["tts"], mp3, wjson))
        if not wav.exists():
            pause = float(sc.get("pause", 0.45))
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
        items = spec["items"]
        y = 74
        step = min(84, (ph - 150) // max(1, len(items)))
        for lbl, val, max_v, col, suf in items:
            d.text((28, y), lbl, font=F_BODY_B, fill=IVORY)
            val_txt = f"{val}{suf}"
            bb = d.textbbox((0, 0), val_txt, font=F_BODY_B)
            d.text((pw - 28 - (bb[2] - bb[0]), y), val_txt, font=F_BODY_B, fill=col)
            bar_w = pw - 56
            d.rounded_rectangle([28, y + 30, 28 + bar_w, y + 50], radius=8, fill=(36, 52, 74))
            fill_w = max(14, int(bar_w * min(1.0, val / max(0.01, max_v))))
            d.rounded_rectangle([28, y + 30, 28 + fill_w, y + 50], radius=8, fill=col)
            y += step
        if spec.get("note"):
            d.rounded_rectangle([28, ph - 68, pw - 28, ph - 18], radius=10, fill=CARD_SOFT)
            draw_wrapped(d, 42, ph - 57, spec["note"], F_SM, MUTED, pw - 84, max_lines=2)

    elif kind == "cards_grid":
        cards = spec["cards"]
        cols = 2
        gap = 16
        cw = (pw - 56 - gap) // cols
        rows = math.ceil(len(cards) / cols)
        ch = min(158, (ph - 102 - gap * (rows - 1)) // max(1, rows))
        for i, (ct, cd, cc) in enumerate(cards):
            r, c = divmod(i, cols)
            x0 = 28 + c * (cw + gap)
            y0 = 68 + r * (ch + gap)
            d.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=12, fill=CARD_SOFT, outline=cc, width=2)
            d.rounded_rectangle([x0, y0, x0 + 8, y0 + ch], radius=4, fill=cc)
            draw_wrapped(d, x0 + 20, y0 + 14, ct, F_SM_B, IVORY, cw - 30, line_gap=3, max_lines=2)
            draw_wrapped(d, x0 + 20, y0 + 48, cd, F_SM, MUTED, cw - 30, line_gap=3, max_lines=4)

    elif kind == "pyramid":
        layers = spec["layers"]
        n = len(layers)
        top_y = 74
        total_h = 304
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
            d.text((cx - (bb1[2] - bb1[0]) // 2, y0 + 14), lbl, font=F_BODY_B, fill=IVORY)
            bb2 = d.textbbox((0, 0), sub, font=F_SM)
            d.text((cx - (bb2[2] - bb2[0]) // 2, y0 + 40), sub, font=F_SM, fill=(245, 245, 245))
        if spec.get("note"):
            draw_wrapped(d, 30, ph - 54, spec["note"], F_SM_B, GOLD, pw - 60, max_lines=2)

    elif kind == "compare_hv":
        d.rounded_rectangle([28, 72, pw - 28, 224], radius=14, fill=CARD_SOFT, outline=GOLD, width=2)
        d.text((48, 88), spec.get("left_title", "HORIZONTAL"), font=F_SM_B, fill=GOLD)
        labels_h = spec.get("left_items", [])
        bx = 48
        bw = (pw - 126) // max(1, len(labels_h))
        for lbl in labels_h:
            d.rounded_rectangle([bx, 130, bx + bw - 10, 196], radius=10, fill=(138, 96, 24))
            bb = d.textbbox((0, 0), lbl, font=F_SM_B)
            d.text((bx + (bw - 10 - (bb[2] - bb[0])) // 2, 152), lbl, font=F_SM_B, fill=IVORY)
            bx += bw
        d.rounded_rectangle([28, 246, pw - 28, 424], radius=14, fill=CARD_SOFT, outline=SKY, width=2)
        d.text((48, 262), spec.get("right_title", "VERTIKAL"), font=F_SM_B, fill=SKY)
        labels_v = spec.get("right_items", [])
        for i, lbl in enumerate(labels_v):
            vy = 298 + i * 38
            d.rounded_rectangle([48 + i * 22, vy, pw - 48 - i * 22, vy + 30], radius=8, fill=(26 + i * 18, 88 + i * 10, 132))
            bb = d.textbbox((0, 0), lbl, font=F_SM_B)
            d.text(((pw - (bb[2] - bb[0])) // 2, vy + 5), lbl, font=F_SM_B, fill=IVORY)

    elif kind == "stat_hero":
        stats = spec["stats"]
        n = len(stats)
        gap = 18
        cw = (pw - 56 - gap * (n - 1)) // max(1, n)
        for i, (big, lbl, col) in enumerate(stats):
            x0 = 28 + i * (cw + gap)
            d.rounded_rectangle([x0, 90, x0 + cw, 282], radius=16, fill=CARD_SOFT, outline=col, width=2)
            bb = d.textbbox((0, 0), big, font=F_BIG_NUM)
            d.text((x0 + (cw - (bb[2] - bb[0])) // 2, 128), big, font=F_BIG_NUM, fill=col)
            draw_wrapped(d, x0 + 16, 196, lbl, F_SM_B, IVORY, cw - 32, max_lines=3)
        if spec.get("note"):
            d.rounded_rectangle([28, 314, pw - 28, ph - 26], radius=12, fill=(18, 52, 46), outline=EMERALD, width=1)
            draw_wrapped(d, 46, 336, spec["note"], F_BODY, IVORY, pw - 92, line_gap=5, max_lines=4)

    elif kind == "map_pins":
        d.rounded_rectangle([28, 68, pw - 28, 296], radius=14, fill=(13, 44, 66))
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
        pins = spec["pins"]
        for i, (_name, px, py, col, _short) in enumerate(pins):
            d.ellipse([px - 14, py - 14, px + 14, py + 14], fill=col, outline=IVORY, width=2)
            d.text((px - 5, py - 10), str(i + 1), font=F_SM_B, fill=IVORY)
        y = 314
        for i, (name, _px, _py, col, short) in enumerate(pins):
            col_x = 30 if i % 2 == 0 else 330
            if i % 2 == 0 and i > 0:
                y += 40
            d.ellipse([col_x, y + 4, col_x + 20, y + 24], fill=col)
            d.text((col_x + 6, y + 4), str(i + 1), font=F_SM_B, fill=IVORY)
            d.text((col_x + 28, y + 3), f"{name}: {short}", font=F_SM, fill=IVORY)

    elif kind == "timeline_steps":
        steps = spec["steps"]  # [(tag, desc, color)] or [(tag, heading, desc, color)]
        n = len(steps)
        step_h = (ph - 92) // max(1, n)
        line_x = 58
        d.line([(line_x, 86), (line_x, 86 + step_h * (n - 1))], fill=(72, 92, 118), width=3)
        for i, item in enumerate(steps):
            if len(item) == 4:
                tag, head, desc, col = item
                title_txt = f"{tag}  ·  {head}"
            else:
                tag, desc, col = item
                title_txt = str(tag)
            sy = 70 + i * step_h
            d.ellipse([line_x - 16, sy + 6, line_x + 16, sy + 38], fill=col, outline=IVORY, width=2)
            bb = d.textbbox((0, 0), str(i + 1), font=F_SM_B)
            d.text((line_x - (bb[2] - bb[0]) // 2, sy + 12), str(i + 1), font=F_SM_B, fill=IVORY)
            d.rounded_rectangle([92, sy, pw - 28, sy + step_h - 12], radius=10, fill=CARD_SOFT, outline=(56, 74, 98), width=1)
            d.text((108, sy + 8), title_txt, font=F_SM_B, fill=GOLD)
            draw_wrapped(d, 108, sy + 30, desc, F_SM, MUTED, pw - 150, line_gap=2, max_lines=2)

    elif kind == "case_study":
        d.rounded_rectangle([28, 70, pw - 28, 178], radius=12, fill=CARD_SOFT, outline=accent, width=2)
        d.text((46, 84), "STUDI KASUS NYATA", font=F_BADGE, fill=GOLD)
        draw_wrapped(d, 46, 110, spec["scenario"], F_BODY, IVORY, pw - 92, line_gap=4, max_lines=3)
        # Wrong box
        d.rounded_rectangle([28, 200, pw // 2 - 10, ph - 28], radius=12, fill=(58, 24, 30), outline=ROSE, width=2)
        d.text((44, 218), "KURANG TEPAT", font=F_BADGE, fill=ROSE)
        draw_wrapped(d, 44, 246, spec["wrong"], F_SM, IVORY, pw // 2 - 80, line_gap=4, max_lines=7)
        # Right box
        d.rounded_rectangle([pw // 2 + 10, 200, pw - 28, ph - 28], radius=12, fill=(18, 52, 42), outline=EMERALD, width=2)
        d.text((pw // 2 + 26, 218), "SIKAP TEPAT", font=F_BADGE, fill=EMERALD)
        draw_wrapped(d, pw // 2 + 26, 246, spec["right"], F_SM, IVORY, pw // 2 - 80, line_gap=4, max_lines=7)

    elif kind == "summary_checklist":
        items = spec["items"]  # [(label, detail)]
        step_h = (ph - 100) // max(1, len(items))
        for i, (lbl, det) in enumerate(items):
            sy = 72 + i * step_h
            d.rounded_rectangle([28, sy, pw - 28, sy + step_h - 10], radius=10, fill=CARD_SOFT, outline=(60, 82, 108), width=1)
            d.rounded_rectangle([42, sy + 16, 68, sy + 42], radius=6, fill=EMERALD)
            d.text((49, sy + 18), "✓", font=F_SM_B, fill=BG_DARK)
            d.text((84, sy + 10), lbl, font=F_BODY_B, fill=IVORY)
            draw_wrapped(d, 84, sy + 34, det, F_SM, MUTED, pw - 130, line_gap=2, max_lines=2)

    return img


def make_cover(cfg: dict[str, Any], out_png: Path, out_webp: Path) -> Image.Image:
    accent = cfg["accent"]
    img = Image.new("RGB", (W, H), BG_DARK)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 10], fill=accent)
    d.rectangle([0, H - 10, W, H], fill=accent)
    d.rounded_rectangle([54, 58, W - 54, H - 58], radius=24, fill=CARD_BG, outline=accent, width=3)
    d.ellipse([930, 130, 1210, 410], fill=accent)
    d.ellipse([960, 160, 1180, 380], fill=CARD_BG)
    d.text((995, 232), cfg["bab_code"], font=F_BIG_NUM, fill=GOLD)
    d.text((995, 286), cfg["subject_short"], font=F_CARD_T, fill=IVORY)

    d.rounded_rectangle([104, 118, 420, 158], radius=8, fill=accent)
    d.text((120, 127), f"{cfg['subject_label']}  ·  EDISI LENGKAP", font=F_BADGE, fill=IVORY)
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

    print(f"[START] {vid_id} ({len(cfg['scenes'])} scenes, STRICT {VOICE}) -> {out_mp4.name}", flush=True)
    cover = make_cover(cfg, out_png, out_webp)
    audio_wav, timeline = prepare_audio(cfg, work_dir)
    total_dur = get_duration(audio_wav)
    total_frames = int(math.ceil(total_dur * FPS))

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

    scene_frames: list[tuple[float, float, list[tuple[float, Image.Image]]]] = []
    for sc_i, (sc, tl_sc) in enumerate(zip(cfg["scenes"], timeline)):
        ts, te = tl_sc["start"], tl_sc["end"]
        words = tl_sc["words"]
        bullets = sc["bullets"]
        b_times: list[float] = []
        for bi, b in enumerate(bullets):
            fallback = ts + (bi / max(1, len(bullets))) * (te - ts)
            cues = b.get("cue", [])
            bt = find_cue(words, cues, ts, fallback) if cues else fallback
            b_times.append(bt)

        states: list[tuple[float, Image.Image]] = []
        vis_img = render_visual_panel(sc["visual"], accent)
        for bi, bt in enumerate(b_times):
            fr = Image.new("RGB", (W, H), BG_DARK)
            d = ImageDraw.Draw(fr)
            d.text((38, 22), f"{cfg['subject_label']}  ·  {cfg['bab_code']}  ·  {sc_i+1}/{len(cfg['scenes'])}", font=F_TOP, fill=accent)
            rh = sc.get("badge", "")
            bb = d.textbbox((0, 0), rh, font=F_TOP)
            d.text((W - 38 - (bb[2] - bb[0]), 22), rh, font=F_TOP, fill=MUTED)
            fr.paste(vis_img, (38, 72))
            rx = 708
            rw = W - rx - 38
            ty = draw_wrapped(d, rx, 76, sc["title"], F_TITLE, IVORY, max_w=rw, line_gap=5, max_lines=3)
            ty = draw_wrapped(d, rx, ty + 8, sc.get("subtitle", ""), F_SM, GOLD, max_w=rw, line_gap=4, max_lines=2)
            d.line([(rx, ty + 14), (W - 38, ty + 14)], fill=(58, 75, 98), width=1)
            by = ty + 28
            for j, b in enumerate(bullets):
                is_active = j == bi
                is_done = j < bi
                box_col = (28, 48, 70) if is_active else CARD_BG
                out_col = accent if is_active else (52, 68, 88)
                txt_col = IVORY if (is_active or is_done) else MUTED
                d.rounded_rectangle([rx, by, W - 38, by + 72], radius=12, fill=box_col, outline=out_col, width=2 if is_active else 1)
                d.ellipse([rx + 14, by + 28, rx + 26, by + 40], fill=accent if is_active else (EMERALD if is_done else (80, 96, 118)))
                draw_wrapped(d, rx + 36, by + 13, b["text"], F_SM_B if is_active else F_SM, txt_col, rw - 50, line_gap=3, max_lines=3)
                by += 84
            d.rectangle([0, 560, W, H], fill=(10, 16, 25))
            d.line([(0, 560), (W, 560)], fill=(42, 56, 76), width=1)
            states.append((bt, fr))
        states.sort(key=lambda x: x[0])
        if states:
            states[0] = (ts, states[0][1])
        scene_frames.append((ts, te, states))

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
        if t < 1.3:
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
            p = min(1.0, t / max(0.1, total_dur))
            d.rectangle([0, 0, int(W * p), 6], fill=accent)
            while sub_idx < len(sub_chunks) - 1 and t > sub_chunks[sub_idx][1]:
                sub_idx += 1
            if sub_chunks:
                ss, se, stxt = sub_chunks[sub_idx]
                if ss - 0.15 <= t <= se + 0.25:
                    bb = d.textbbox((0, 0), stxt, font=F_SUBTITLE)
                    tw = bb[2] - bb[0]
                    if tw <= W - 120:
                        d.text(((W - tw) // 2, 622), stxt, font=F_SUBTITLE, fill=IVORY)
                    else:
                        draw_wrapped(d, 70, 594, stxt, F_SUBTITLE, IVORY, W - 140, line_gap=5, max_lines=2)
        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    assert proc.wait() == 0
    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    print(f"[DONE] {out_mp4.name} | dur={total_dur:.1f}s ({int(total_dur//60):02d}:{int(total_dur%60):02d}) | size={size_mb} MB | render={time.time()-t0:.1f}s", flush=True)
    return {"id": vid_id, "file": out_mp4.name, "duration": round(total_dur, 1), "size_mb": size_mb}


# ── 4 LONG-FORM VIDEO CONFIGURATIONS (12 SCENES EACH, ~5-6 MIN) ──────────────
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
        "cover_subtitle": "Materi lengkap penggolongan horizontal: ras, suku, klan Nusantara, profesi, gender & IKUB 2025",
        "cover_footer": "12 Segmen Mendalam · Berdasarkan CP/ATP Antropologi Kelas X & Data BPS–Kemenag 2025",
        "scenes": [
            {
                "id": "a2_s01", "badge": "1 · PENDAHULUAN", "title": "Peta Materi Diferensiasi",
                "subtitle": "Memahami keberagaman masyarakat Indonesia secara ilmiah",
                "visual": {"kind": "summary_checklist", "title": "Yang Akan Kita Pelajari di Bab 2", "items": [
                    ("Hakikat & Ciri", "Perbedaan penggolongan horizontal vs stratifikasi vertikal."),
                    ("Ras, Suku & Bahasa", "Fakta 99,9% DNA identik, 1.340 suku, dan 718 bahasa daerah."),
                    ("Klan & Kekerabatan", "Patrilineal (Moi, Biak, Batak), matrilineal, dan parental."),
                    ("Agama, Gender & IKUB", "Putusan MK 97/2016, IKUB 2025, dan anti-etnosentrisme."),
                ]},
                "bullets": [
                    {"text": "Kelas X Fase E: memahami keberagaman secara adil & empatik.", "cue": ["empatik"]},
                    {"text": "Berbasis fakta ilmiah antropologi & statistik resmi Indonesia.", "cue": ["statistik resmi"]},
                    {"text": "Relevan langsung dengan kehidupan multikultural di Sorong & Nusantara.", "cue": ["Sorong"]},
                ],
                "tts": "Selamat datang di edisi lengkap Antropologi Kelas sepuluh SMA Fase E, Bab dua: Diferensiasi Sosial. Dalam beberapa menit ke depan, kita akan membedah tuntas cara ilmu antropologi membaca keberagaman manusia secara objektif dan empatik. Kita akan mulai dari konsep dasar horizontal dan vertikal, fakta genetik ras dan statistik resmi suku serta bahasa daerah Indonesia, sistem kekerabatan Nusantara dari Tanah Papua hingga Sumatra Barat, sampai pada peran agama, gender, dan indeks kerukunan umat beragama terbaru. Semua materi ini dekat sekali dengan keseharian kita di lingkungan sekolah multikultural, termasuk di Sorong dan berbagai wilayah Nusantara.",
            },
            {
                "id": "a2_s02", "badge": "2 · KONSEP DASAR", "title": "Horizontal vs Vertikal",
                "subtitle": "Perbedaan sejajar tanpa menempatkan satu kelompok di atas lainnya",
                "visual": {"kind": "compare_hv", "title": "Dua Cara Menggolongkan Masyarakat", "left_title": "HORIZONTAL · DIFERENSIASI (SETARA)", "left_items": ["Ras", "Suku", "Agama", "Profesi"], "right_title": "VERTIKAL · STRATIFIKASI (BERTINGKAT)", "right_items": ["Lapisan Atas (Kuasa / Modal Besar)", "Lapisan Menengah", "Lapisan Bawah"]},
                "bullets": [
                    {"text": "Diferensiasi sosial: penggolongan sejajar tanpa hierarki derajat.", "cue": ["sejajar"]},
                    {"text": "Tidak ada suku, agama, atau ras yang lebih tinggi martabatnya.", "cue": ["martabat"]},
                    {"text": "Berbeda dengan stratifikasi yang menyusun tingkatan atas–bawah.", "cue": ["stratifikasi"]},
                ],
                "tts": "Mari kita pegang satu prinsip fundamental. Diferensiasi sosial adalah penggolongan warga masyarakat secara horizontal atau sejajar. Artinya, perbedaan seperti suku bangsa, bahasa, agama, warna kulit, dan profesi tidak menempatkan satu kelompok lebih tinggi atau lebih mulia daripada kelompok lainnya. Semuanya setara dalam martabat kemanusiaan dan kedudukan hukum. Konsep ini berbeda tajam dari stratifikasi sosial yang akan kita pelajari di bab tiga, yaitu pelapisan masyarakat secara vertikal ke dalam kelas atas, menengah, dan bawah berdasarkan kekayaan, kekuasaan, kehormatan, atau ilmu pengetahuan.",
            },
            {
                "id": "a2_s03", "badge": "3 · CIRI & JENIS", "title": "3 Ciri & 3 Bentuk Kemunculan",
                "subtitle": "Fisik, sosial, dan budaya dalam kehidupan sehari-hari",
                "visual": {"kind": "cards_grid", "title": "Klasifikasi Ciri Diferensiasi Sosial", "cards": [
                    ("Ciri Fisik", "Warna kulit, bentuk rambut, postur tubuh — adaptasi iklim biologis.", GOLD),
                    ("Ciri Sosial", "Spesialisasi peran dan profesi: guru, nelayan, dokter, petani.", EMERALD),
                    ("Ciri Budaya", "Adat istiadat, bahasa daerah, seni, dan sistem kepercayaan.", SKY),
                    ("Fungsional, Adat & Kemajemukan", "Tiga jenis proses lahirnya penggolongan di masyarakat.", ROSE),
                ]},
                "bullets": [
                    {"text": "Ciri fisik tampak kasatmata, namun tidak menentukan kecerdasan.", "cue": ["ciri fisik"]},
                    {"text": "Ciri sosial timbul karena pembagian kerja yang saling menopang.", "cue": ["ciri sosial"]},
                    {"text": "Ciri budaya memperkaya identitas lokal dan pengetahuan tradisional.", "cue": ["ciri budaya"]},
                ],
                "tts": "Sosiologi dan antropologi memetakan tiga ciri utama diferensiasi. Pertama ciri fisik, seperti warna kulit, tinggi badan, dan tekstur rambut yang muncul karena adaptasi biologis manusia terhadap lingkungan. Kedua ciri sosial, yakni perbedaan peran atau pekerjaan yang kita jalankan di masyarakat agar kehidupan bersama tetap berjalan. Ketiga ciri budaya, yang tampak dari adat istiadat, tata krama, musik, dan bahasa daerah. Sementara berdasarkan prosesnya, muncul diferensiasi fungsional dari pembagian kerja, diferensiasi adat dari aturan lokal komunitas, serta diferensiasi kemajemukan akibat bertemunya banyak budaya di satu wilayah.",
            },
            {
                "id": "a2_s04", "badge": "4 · FAKTA ILMIAH RAS", "title": "99,9% DNA Manusia Identik",
                "subtitle": "Pernyataan resmi AAA dan AABA tentang konsep ras",
                "visual": {"kind": "stat_hero", "title": "Bukti Antropologi Biologis Modern", "stats": [
                    ("99,9%", "Kesamaan genetik seluruh Homo sapiens", EMERALD),
                    ("0,1%", "Variasi kecil adaptasi iklim & migrasi", GOLD),
                    ("0", "Dasar ilmiah hierarki keunggulan ras", SKY),
                ], "note": "Variasi warna kulit berubah secara gradual mengikuti intensitas sinar matahari (melanin), bukan pembeda kecerdasan."},
                "bullets": [
                    {"text": "Seluruh manusia modern tergolong satu spesies: Homo sapiens.", "cue": ["Homo sapiens"]},
                    {"text": "Kadar melanin tinggi melindungi kulit di wilayah tropis.", "cue": ["melanin"]},
                    {"text": "Ras adalah konstruksi sosial, bukan ukuran keunggulan biologis.", "cue": ["konstruksi sosial"]},
                ],
                "tts": "Salah satu miskonsepsi paling berbahaya adalah anggapan bahwa satu ras lebih unggul dari ras lainnya. Pernyataan resmi American Anthropological Association dan para ahli antropologi biologis membuktikan secara mutlak bahwa sembilan puluh sembilan koma sembilan persen DNA seluruh manusia modern adalah identik. Kita semua berasal dari satu spesies yang sama, yaitu Homo sapiens. Hanya nol koma satu persen variasi yang berkaitan dengan adaptasi lingkungan. Warna kulit gelap atau terang terbentuk karena jumlah pigmen melanin sebagai perlindungan terhadap sinar matahari. Karena itu, hierarki ras hanyalah konstruksi sosial masa lalu yang tidak memiliki dasar ilmiah sedikit pun.",
            },
            {
                "id": "a2_s05", "badge": "5 · PERSEBARAN RAS RI", "title": "Tidak Ada Ras Murni di Nusantara",
                "subtitle": "Perpaduan migrasi maritim di jalur perdagangan kuno",
                "visual": {"kind": "cards_grid", "title": "Kelompok Ras Utama di Indonesia", "cards": [
                    ("Malayan Mongoloid", "Tersebar luas di Sumatra, Jawa, Bali, Kalimantan & Sulawesi.", GOLD),
                    ("Papua Melanesoid", "Mendiami Papua, Kepulauan Aru, Kai & sebagian Maluku.", EMERALD),
                    ("Asiatic Mongoloid", "Warga keturunan Tionghoa, Jepang & Korea yang menetap di RI.", SKY),
                    ("Weddoid & Kaukasoid", "Jejak suku Kubu/Sakai serta percampuran keturunan Arab–India–Eropa.", ROSE),
                ]},
                "bullets": [
                    {"text": "Posisi silang Nusantara mendorong percampuran antarpopulasi.", "cue": ["posisi silang"]},
                    {"text": "Malayan Mongoloid dan Papua Melanesoid adalah dua corak besar.", "cue": ["Melanesoid"]},
                    {"text": "Tidak satu pun kelompok di Indonesia yang benar-benar terisolasi.", "cue": ["terisolasi"]},
                ],
                "tts": "Bagaimana corak ras di Indonesia? Karena posisi silang kepulauan Nusantara yang berada di jalur perdagangan dunia selama ribuan tahun, terjadi perjumpaan dan percampuran migrasi terus-menerus. Para ahli mencatat beberapa corak besar, di antaranya Malayan Mongoloid yang dominan di wilayah barat dan tengah, Papua Melanesoid di Tanah Papua serta kepulauan Maluku bagian timur, Asiatic Mongoloid pada warga keturunan Asia Timur, serta unsur Weddoid dan Kaukasoid. Fakta pentingnya, tidak ada satu pun ras murni di Indonesia. Keberagaman wajah Nusantara justru menjadi bukti keterbukaan dan persaudaraan sejarah bangsa kita.",
            },
            {
                "id": "a2_s06", "badge": "6 · SUKU & BAHASA", "title": "1.340 Suku & 718 Bahasa Daerah",
                "subtitle": "Kekayaan etnolinguistik terbesar di kawasan timur Indonesia",
                "visual": {"kind": "stat_hero", "title": "Statistik Resmi BPS & Badan Bahasa", "stats": [
                    ("1.340", "Suku bangsa tercatat Sensus BPS 2010", GOLD),
                    ("718", "Bahasa daerah terpetakan Badan Bahasa", SKY),
                    ("428", "Bahasa daerah berada di Tanah Papua", EMERALD),
                ], "note": "Bahasa ibu menyimpan pengetahuan lokal tentang obat herbal, cuaca, navigasi laut, dan pelestarian hutan adat."},
                "bullets": [
                    {"text": "Lebih dari 1.340 suku hidup berdampingan dari Sabang sampai Merauke.", "cue": ["seribu tiga ratus"]},
                    {"text": "428 dari 718 bahasa daerah berada di Tanah Papua.", "cue": ["empat ratus"]},
                    {"text": "Menjaga bahasa ibu berarti menjaga kearifan lokal leluhur.", "cue": ["kearifan lokal"]},
                ],
                "tts": "Mari melihat data resmi bangsa kita. Menurut Sensus Penduduk dua ribu sepuluh oleh Badan Pusat Statistik, Indonesia memiliki sekitar seribu tiga ratus empat puluh suku bangsa. Selain itu, peta bahasa dari Badan Pengembangan dan Pembinaan Bahasa mencatat tujuh ratus delapan belas bahasa daerah yang masih hidup. Yang sangat mengagumkan, empat ratus dua puluh delapan bahasa daerah berada di Tanah Papua. Artinya, kawasan timur Indonesia adalah salah satu laboratorium keberagaman bahasa terkaya di dunia. Setiap bahasa daerah bukan sekadar alat bicara, tetapi menyimpan arsip kearifan lokal tentang alam, laut, tanaman obat, dan cara hidup lestari.",
            },
            {
                "id": "a2_s07", "badge": "7 · KLAN PATRILINEAL", "title": "Garis Keturunan Ayah (Patrilineal)",
                "subtitle": "Dari gelet Suku Moi, keret Suku Biak, hingga marga Batak",
                "visual": {"kind": "map_pins", "title": "Contoh Masyarakat Patrilineal Indonesia", "pins": [
                    ("Batak", 105, 174, GOLD, "Marga (Sumut)"),
                    ("Bali", 308, 240, ROSE, "Wangsa/Dadya"),
                    ("Biak", 490, 152, SKY, "Keret (Papua)"),
                    ("Moi", 464, 182, EMERALD, "Gelet (Sorong)"),
                    ("Dani", 548, 198, (184, 128, 30), "Klan Pegunungan"),
                ]},
                "bullets": [
                    {"text": "Nama klan/marga diwariskan kepada anak melalui garis ayah.", "cue": ["garis ayah"]},
                    {"text": "Di Sorong, Suku Moi mengenal sistem gelet dan hak ulayat adat.", "cue": ["gelet"]},
                    {"text": "Suku Biak mengenal keret; Suku Batak mengenal ratusan marga.", "cue": ["keret"]},
                ],
                "tts": "Selanjutnya kita bahas diferensiasi klan atau kesatuan kerabat luas yang mengakui satu leluhur bersama. Sistem pertama adalah patrilineal, yang menarik garis keturunan melalui pihak ayah. Di Tanah Papua, kita bisa mengamati langsung sistem gelet pada Suku Moi di wilayah Sorong yang mengatur identitas marga sekaligus tanggung jawab adat atas hutan dan tanah ulayat. Ada pula sistem keret pada Suku Biak yang menyatukan keluarga besar dalam tradisi persaudaraan. Sementara di Sumatra Utara, masyarakat Batak mewariskan marga melalui garis ayah sebagai identitas asal-usul dan pedoman tata krama adat dalam sistem Dalihan Na Tolu.",
            },
            {
                "id": "a2_s08", "badge": "8 · MATRILINEAL & PARENTAL", "title": "Matrilineal Ibu & Parental Seimbang",
                "subtitle": "Semua sistem kekerabatan Nusantara berkedudukan setara",
                "visual": {"kind": "cards_grid", "title": "Perbandingan Tiga Sistem Kekerabatan", "cards": [
                    ("Patrilineal (Ayah)", "Contoh: Moi, Biak, Dani, Batak, Bali. Identitas klan dari ayah.", GOLD),
                    ("Matrilineal (Ibu)", "Contoh: Minangkabau — terbesar di dunia. Peran mamak & Bundo Kanduang.", EMERALD),
                    ("Parental / Bilateral", "Contoh: Jawa, Sunda, Bugis, perkotaan. Ayah dan ibu seimbang.", SKY),
                    ("Kesimpulan Antropologi", "Tidak ada sistem yang lebih tinggi; semua lahir sesuai adaptasi lokal.", ROSE),
                ]},
                "bullets": [
                    {"text": "Minangkabau adalah masyarakat matrilineal terbesar di dunia.", "cue": ["Minangkabau"]},
                    {"text": "Harta pusaka tinggi dikelola kaum ibu; paman disebut mamak.", "cue": ["mamak"]},
                    {"text": "Parental menempatkan kerabat ayah dan ibu secara sejajar.", "cue": ["sejajar"]},
                ],
                "tts": "Di samping patrilineal, Nusantara memiliki sistem matrilineal yang menarik garis keturunan dari pihak ibu. Contoh paling terkenal bahkan terbesar di dunia adalah masyarakat Minangkabau di Sumatra Barat. Dalam adat Minangkabau, harta pusaka tinggi diwariskan lewat garis ibu demi menjamin ketahanan keluarga, sementara paman dari pihak ibu atau mamak bertugas membimbing kemenakan. Sistem ketiga adalah parental atau bilateral, di mana hubungan keluarga dari pihak ayah maupun ibu dipandang sejajar, seperti pada masyarakat Jawa dan Sunda. Ketiga sistem ini setara dan sama-sama berfungsi menjaga harmoni sosial.",
            },
            {
                "id": "a2_s09", "badge": "9 · PROFESI & GENDER", "title": "Diferensiasi Fungsional & Gender",
                "subtitle": "Membedakan kodrat biologis dari peran sosial budaya",
                "visual": {"kind": "case_study", "title": "Menilai Profesi & Peran Gender Secara Adil", "scenario": "Di kelas sepuluh, seorang siswi mendaftar menjadi ketua tim robotik, sementara temannya berpendapat bidang teknik lebih cocok untuk laki-laki dan pekerjaan rumah untuk perempuan.", "wrong": "Menyepakati stereotip kaku bahwa kecerdasan teknik, kepemimpinan, atau profesi tertentu hanya milik satu jenis kelamin saja.", "right": "Membedakan jenis kelamin biologis dari gender (peran sosial). Setiap siswa berhak meraih prestasi & profesi sesuai bakat dan usaha."},
                "bullets": [
                    {"text": "Profesi (guru, petani, nelayan, dokter) saling melengkapi setara.", "cue": ["saling melengkapi"]},
                    {"text": "Gender dibentuk budaya dan dapat berubah seiring zaman.", "cue": ["gender"]},
                    {"text": "Menghapus stereotip gender membuka peluang prestasi bagi semua.", "cue": ["stereotip"]},
                ],
                "tts": "Diferensiasi fungsional muncul dari pembagian profesi di masyarakat. Pekerjaan seorang nelayan, petani, montir, guru, dan dokter tidak boleh dinilai tinggi rendah martabat kemanusiaannya, sebab semuanya saling membutuhkan. Hal serupa berlaku pada pemahaman gender. Kita wajib membedakan jenis kelamin sebagai ciri biologis bawaan dari gender sebagai peran sosial yang dibentuk budaya. Anggapan bahwa siswi tidak cocok memimpin tim teknologi atau bahwa siswa laki-laki tidak pantas membantu pekerjaan rumah adalah stereotip. Kesetaraan gender memberi ruang adil bagi setiap individu untuk mengembangkan potensi terbaiknya.",
            },
            {
                "id": "a2_s10", "badge": "10 · AGAMA & HUKUM RI", "title": "Kebebasan Beriman & Putusan MK 97/2016",
                "subtitle": "Jaminan konstitusi bagi seluruh warga negara Indonesia",
                "visual": {"kind": "timeline_steps", "title": "Payung Hukum Kesetaraan Keyakinan", "steps": [
                    ("UUD 1945", "Pasal 29 Ayat (2) menjamin kemerdekaan beragama & beribadah.", GOLD),
                    ("UU Adminduk", "Mengatur pencatatan sipil & layanan KTP elektronik bagi warga.", SKY),
                    ("MK 97/2016", "Menegaskan hak kolom KTP-el bagi Penghayat Kepercayaan.", EMERALD),
                    ("Sikap Pelajar", "Menghormati teman yang beribadah tanpa memaksa atau mengejek.", ROSE),
                ]},
                "bullets": [
                    {"text": "Pasal 29 Ayat (2) UUD 1945 menjamin kebebasan beribadah.", "cue": ["Pasal dua puluh sembilan"]},
                    {"text": "Putusan MK 97/2016 melindungi hak sipil Penghayat Kepercayaan.", "cue": ["sembilan puluh tujuh"]},
                    {"text": "Layanan negara tidak boleh membedakan warga karena keyakinan.", "cue": ["keyakinan"]},
                ],
                "tts": "Dalam kehidupan beragama dan berkeyakinan, negara Indonesia berdiri di atas jaminan konstitusi. Pasal dua puluh sembilan ayat dua Undang-Undang Dasar seribu sembilan ratus empat puluh lima menjamin kemerdekaan tiap penduduk untuk memeluk agamanya dan beribadah menurut agama serta kepercayaannya. Pada tahun dua ribu enam belas, Mahkamah Konstitusi mengeluarkan Putusan penting nomor sembilan puluh tujuh tahun dua ribu enam belas yang menegaskan hak warga Penghayat Kepercayaan terhadap Tuhan Yang Maha Esa untuk dicantumkan secara resmi pada kolom kartu tanda penduduk elektronik. Ini merupakan langkah nyata kesetaraan sipil.",
            },
            {
                "id": "a2_s11", "badge": "11 · DATA IKUB 2025", "title": "Grafik Kerukunan Umat Beragama",
                "subtitle": "Dari toleransi pasif menuju kebersamaan yang aktif",
                "visual": {"kind": "bars", "title": "Dimensi IKUB Kementerian Agama RI 2025", "items": [
                    ("Toleransi", 88.82, 100, EMERALD, ""),
                    ("Kesetaraan", 79.35, 100, SKY, ""),
                    ("Skor IKUB Total", 77.89, 100, GOLD, ""),
                    ("Kebersamaan", 65.49, 100, ROSE, ""),
                ], "note": "PR bersama kita: meningkatkan dimensi Kebersamaan lewat kerja kelompok & proyek sosial lintas suku dan agama."},
                "bullets": [
                    {"text": "Skor total IKUB 2025 mencapai rekor tertinggi 77,89.", "cue": ["tujuh puluh tujuh"]},
                    {"text": "Toleransi (88,82) tinggi: kita sudah terbiasa hidup berdampingan.", "cue": ["Toleransi"]},
                    {"text": "Kebersamaan (65,49) mengajak kita lebih aktif berkolaborasi.", "cue": ["Kebersamaan"]},
                ],
                "tts": "Sekarang perhatikan grafik Indeks Kerukunan Umat Beragama atau IKUB Kementerian Agama tahun dua ribu dua puluh lima. Skor total nasional berhasil mencetak rekor tertinggi, yaitu tujuh puluh tujuh koma delapan sembilan. Dimensi toleransi sangat kuat di angka delapan puluh delapan koma delapan dua, dan kesetaraan berada di tujuh puluh sembilan koma tiga lima. Namun perhatikan batang paling bawah: dimensi kebersamaan masih berada di angka enam puluh lima koma empat sembilan. Pesannya jelas bagi generasi kita. Jangan berhenti pada toleransi pasif sekadar tidak mengganggu, melainkan naikkan menjadi kebersamaan aktif melalui kolaborasi nyata lintas suku dan agama.",
            },
            {
                "id": "a2_s12", "badge": "12 · RANGKUMAN & AKSI", "title": "Relativisme Budaya & Penutup",
                "subtitle": "Tiga bekal utama lulusan Antropologi Kelas X Bab 2",
                "visual": {"kind": "summary_checklist", "title": "Checklist Penguasaan Bab 2", "items": [
                    ("Tolak Etnosentrisme", "Jangan menilai budaya atau logat lain dengan ukuran budaya sendiri."),
                    ("Pakai Perspektif Emik", "Pahami tradisi masyarakat dari sudut pandang pemilik budaya."),
                    ("Hormati 99,9% DNA Sama", "Lawan stereotip ras, suku, dan gender dengan data ilmiah."),
                    ("Bangun Kebersamaan Aktif", "Mulai dari kerja kelompok sekolah yang adil & inklusif."),
                ]},
                "bullets": [
                    {"text": "Etnosentrisme menilai budaya sendiri paling tinggi derajatnya.", "cue": ["Etnosentrisme"]},
                    {"text": "Relativisme budaya mengajak kita memahami konteks sebelum menilai.", "cue": ["Relativisme"]},
                    {"text": "Lanjutkan uji pemahamanmu di 6 game kuis Bab 2 portal ini!", "cue": ["kuis"]},
                ],
                "tts": "Sebagai penutup Bab dua, mari kita simpulkan empat bekal utama. Pertama, hindari etnosentrisme yang menilai budaya atau logat daerah lain lebih rendah dari budaya kita sendiri. Kedua, biasakan perspektif emik dan relativisme budaya dengan memahami makna tradisi menurut sudut pandang masyarakat pemiliknya. Ketiga, tolak rasisme dan stereotip gender berbekal bukti ilmiah sembilan puluh sembilan koma sembilan persen DNA manusia yang identik. Keempat, wujudkan kebersamaan aktif di kelas dan lingkungan tempat tinggal. Sekarang, silakan lanjutkan belajar dengan mencoba enam game kuis interaktif Bab dua di portal AntroGeoPKN sepuluh. Terima kasih sudah menyimak!",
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
        "cover_subtitle": "Materi lengkap 4 dasar pelapisan, sifat tertutup/terbuka/campuran, mobilitas & keadilan sosial",
        "cover_footer": "12 Segmen Mendalam · Memahami Pelapisan Vertikal, Sejarah RI & Etika Kajian Sosial",
        "scenes": [
            {
                "id": "a3_s01", "badge": "1 · PENDAHULUAN", "title": "Mengapa Ada Pelapisan Sosial?",
                "subtitle": "Dari kata stratum: masyarakat tersusun berlapis-lapis",
                "visual": {"kind": "summary_checklist", "title": "Peta Pembahasan Bab 3", "items": [
                    ("4 Dasar Pelapisan", "Kekayaan, kekuasaan, kehormatan, dan ilmu pengetahuan."),
                    ("Sifat & Mobilitas", "Tertutup, terbuka, campuran, serta arah perpindahan lapisan."),
                    ("Klasifikasi & Sejarah", "Ekonomi, sosial, politik, dan dinamika Indonesia dari masa ke masa."),
                    ("Empati & Keadilan", "Menghapus hambatan tidak adil dan menjaga etika observasi."),
                ]},
                "bullets": [
                    {"text": "Stratum berarti lapisan: masyarakat memiliki posisi bertingkat.", "cue": ["stratum"]},
                    {"text": "Tujuan belajar Bab 3 adalah menumbuhkan empati, bukan menghakimi.", "cue": ["empati"]},
                    {"text": "Mendorong kita melihat peluang pendidikan sebagai tangga mobilitas.", "cue": ["pendidikan"]},
                ],
                "tts": "Selamat datang di edisi lengkap Antropologi Kelas sepuluh SMA Fase E, Bab tiga: Stratifikasi Sosial. Kata stratifikasi berasal dari bahasa Latin stratum yang berarti lapisan. Berbeda dengan diferensiasi yang horizontal dan setara, stratifikasi mengkaji bagaimana masyarakat tersusun secara vertikal menjadi lapisan atas, menengah, dan bawah. Tujuan kita mempelajari materi ini sama sekali bukan untuk merendahkan atau menilai status ekonomi teman, melainkan memahami bagaimana kesempatan tersebar, mengapa mobilitas bisa terhambat, serta bagaimana pendidikan dan empati sosial membangun masyarakat yang lebih adil.",
            },
            {
                "id": "a3_s02", "badge": "2 · EMPAT DASAR", "title": "Piramida 4 Dasar Stratifikasi",
                "subtitle": "Ukuran utama penentu kedudukan dalam masyarakat",
                "visual": {"kind": "pyramid", "title": "Empat Ukuran Pembentukan Lapisan Sosial", "layers": [
                    ("KEKUASAAN", "Wewenang mengambil keputusan & kebijakan publik", (45, 92, 62)),
                    ("KEKAYAAN", "Kepemilikan tanah, modal, aset & penghasilan", (65, 118, 78)),
                    ("KEHORMATAN", "Gelar adat, tokoh masyarakat & keteladanan moral", (88, 138, 92)),
                    ("ILMU PENGETAHUAN", "Pendidikan, keahlian profesi & sertifikasi", (112, 158, 108)),
                ], "note": "Satu orang dapat menduduki lapisan atas karena kombinasi beberapa dasar sekaligus."},
                "bullets": [
                    {"text": "Kekayaan: ukuran materi paling kasatmata di era modern.", "cue": ["Kekayaan"]},
                    {"text": "Kekuasaan & kehormatan: wewenang resmi serta wibawa adat.", "cue": ["Kekuasaan"]},
                    {"text": "Ilmu pengetahuan: dasar paling terbuka yang bisa diraih pelajar.", "cue": ["Ilmu pengetahuan"]},
                ],
                "tts": "Ada empat dasar utama yang membentuk lapisan vertikal di masyarakat. Pertama kekayaan, yakni kepemilikan aset, modal, atau penghasilan tinggi. Kedua kekuasaan, yaitu wewenang mengatur dan mengambil keputusan bagi banyak orang, misalnya pemimpin negara atau direktur. Ketiga kehormatan, yang tidak selalu bergantung pada uang, melainkan wibawa adat, jasa, atau keteladanan tokoh masyarakat. Keempat ilmu pengetahuan, yaitu tingkat pendidikan dan keahlian profesional. Keempat dasar ini saling terhubung: pendidikan yang tinggi membuka peluang kerja lebih baik, meningkatkan kesejahteraan, sekaligus menumbuhkan kepercayaan masyarakat.",
            },
            {
                "id": "a3_s03", "badge": "3 · PROSES TERBENTUK", "title": "Alamiah vs Sengaja Disusun",
                "subtitle": "Dua jalur lahirnya hierarki dalam kehidupan sosial",
                "visual": {"kind": "compare_hv", "title": "Asal Usul Terbentuknya Pelapisan", "left_title": "ALAMIAH (TUMBUH SENDIRI)", "left_items": ["Usia Senior", "Sifat Asli", "Jasa Leluhur", "Adat"], "right_title": "SENGAJA DISUSUN (ORGANISASI)", "right_items": ["Birokrasi Pemerintahan & Kementerian", "Kepangkatan Formal TNI / Polri", "Struktur Perusahaan & Manajemen"]},
                "bullets": [
                    {"text": "Alamiah: tumbuh organik karena usia, kepintaran, atau sejarah adat.", "cue": ["alamiah"]},
                    {"text": "Sengaja: dirancang tertulis demi pembagian wewenang yang jelas.", "cue": ["sengaja"]},
                    {"text": "Contoh sengaja: struktur OSIS, sekolah, perusahaan, dan negara.", "cue": ["OSIS"]},
                ],
                "tts": "Bagaimana stratifikasi sosial muncul? Terdapat dua proses. Pertama secara alamiah, yaitu tumbuh dengan sendirinya tanpa rencana tertulis. Misalnya, penghormatan kepada orang yang lebih tua, tokoh yang dianggap paling berjasa membuka desa, atau warga dengan kebijaksanaan adat. Kedua secara sengaja disusun untuk mencapai tujuan bersama yang teratur. Contohnya adalah struktur organisasi di sekolah dan OSIS, jenjang kepangkatan resmi di TNI dan Polri, hierarki perusahaan, serta birokrasi kementerian negara. Pembagian wewenang yang jelas membantu organisasi bekerja efektif dan bertanggung jawab.",
            },
            {
                "id": "a3_s04", "badge": "4 · SISTEM TERTUTUP", "title": "Stratifikasi Tertutup & Kasta",
                "subtitle": "Kedudukan diwariskan sejak lahir & sulit berpindah",
                "visual": {"kind": "cards_grid", "title": "Ciri Sistem Tertutup & Cara Memahaminya", "cards": [
                    ("Ascribed Status", "Status diperoleh otomatis sejak lahir melalui garis keturunan.", ROSE),
                    ("Mobilitas Terbatas", "Sangat sulit berpindah lapisan hanya karena kekayaan atau prestasi.", GOLD),
                    ("Wangsa di Bali (Emik)", "Pahami konteks sejarah & peran budaya secara hormat, bukan stereotip.", SKY),
                    ("Hukum RI Menolak Kasta", "UUD 1945 menegaskan kesetaraan derajat di hadapan hukum.", EMERALD),
                ]},
                "bullets": [
                    {"text": "Didasarkan pada status bawaan sejak lahir (ascribed status).", "cue": ["kelahiran"]},
                    {"text": "Perpindahan lapisan vertikal hampir tertutup dalam adat kaku.", "cue": ["tertutup"]},
                    {"text": "Pelajari tradisi seperti wangsa Bali dengan kacamata emik yang santun.", "cue": ["emik"]},
                ],
                "tts": "Berdasarkan sifatnya, stratifikasi sosial terbagi tiga. Pertama adalah sistem tertutup, yakni pelapisan yang hampir tidak memberi ruang bagi perpindahan lapisan secara vertikal. Status seseorang melekat sejak lahir atau disebut ascribed status. Contoh klasik dalam buku antropologi adalah sistem kasta kaku di masa lampau. Ketika membahas masyarakat lokal seperti tradisi wangsa di Bali, kita wajib menggunakan perspektif emik yang santun agar memahami makna sosial dan adatnya secara utuh. Dalam kehidupan bernegara modern Indonesia, konstitusi menegaskan seluruh warga memiliki kedudukan setara di hadapan hukum.",
            },
            {
                "id": "a3_s05", "badge": "5 · SISTEM TERBUKA", "title": "Stratifikasi Terbuka & Meritokrasi",
                "subtitle": "Pendidikan, usaha, dan prestasi sebagai kunci mobilitas",
                "visual": {"kind": "stat_hero", "title": "Ciri Masyarakat Kelas Terbuka", "stats": [
                    ("100%", "Peluang belajar & usaha terbuka secara hukum", EMERALD),
                    ("Achieved", "Status diraih lewat prestasi & keahlian", GOLD),
                    ("Dinamis", "Lapisan bisa naik atau turun sesuai kinerja", SKY),
                ], "note": "Meritokrasi bekerja optimal bila semua anak mendapat akses pendidikan & gizi yang setara sejak awal."},
                "bullets": [
                    {"text": "Achieved status diperoleh melalui kerja keras dan pendidikan.", "cue": ["Achieved"]},
                    {"text": "Mendorong inovasi, motivasi belajar, dan persaingan sehat.", "cue": ["inovasi"]},
                    {"text": "Tetap perlu jaring pengaman agar persaingan tidak timpang.", "cue": ["timpang"]},
                ],
                "tts": "Sifat kedua adalah stratifikasi terbuka. Dalam sistem ini, setiap warga memiliki kesempatan berpindah lapisan berdasarkan usaha, bakat, dan pendidikannya sendiri, yang dikenal sebagai achieved status. Masyarakat modern industri maupun digital cenderung bersifat terbuka. Keunggulannya, sistem ini mendorong semangat belajar, kreativitas, dan kerja keras. Namun ada catatan penting: agar meritokrasi benar-benar adil, masyarakat perlu memastikan anak dari keluarga kurang mampu tetap mendapatkan akses sekolah berkualitas, beasiswa, dan lingkungan belajar yang aman. Tanpa itu, garis awal perlombaan tetap tidak setara.",
            },
            {
                "id": "a3_s06", "badge": "6 · SISTEM CAMPURAN", "title": "Stratifikasi Campuran di Indonesia",
                "subtitle": "Perpaduan kehormatan adat dan mobilitas modern",
                "visual": {"kind": "cards_grid", "title": "Wajah Sistem Campuran dalam Keseharian", "cards": [
                    ("Ranah Adat (Tertutup)", "Gelar kebangsawanan keraton atau posisi tetua adat diwariskan.", GOLD),
                    ("Ranah Ekonomi (Terbuka)", "Pendidikan & usaha modern terbuka bagi siapa saja tanpa gelar.", EMERALD),
                    ("Contoh Yogyakarta / Sulawesi", "Gelar adat dihormati di upacara, sementara karier modern setara.", SKY),
                    ("Ascribed + Achieved", "Dua jalur status hidup berdampingan dalam masyarakat dinamis.", ROSE),
                ]},
                "bullets": [
                    {"text": "Menggabungkan unsur tertutup di adat dan terbuka di ekonomi.", "cue": ["menggabungkan"]},
                    {"text": "Warga bisa dihormati secara adat sekaligus maju lewat profesi.", "cue": ["profesi"]},
                    {"text": "Banyak masyarakat Indonesia saat ini berada pada sistem campuran.", "cue": ["campuran"]},
                ],
                "tts": "Sifat ketiga adalah stratifikasi campuran, yaitu perpaduan antara sistem tertutup dan terbuka dalam satu masyarakat. Di Indonesia, sistem ini mudah ditemukan di wilayah yang tetap menjaga tradisi keraton atau kepala adat. Dalam ranah upacara adat, gelar keturunan masih dihormati secara tertutup. Namun begitu seseorang masuk ke dunia kampus, perusahaan, teknologi, atau pemerintahan, peluang kariernya bersifat terbuka berdasarkan prestasi dan kompetensi. Kombinasi inilah yang membuat tradisi tetap lestari sementara masyarakat terus bergerak maju.",
            },
            {
                "id": "a3_s07", "badge": "7 · MOBILITAS SOSIAL", "title": "3 Arah Mobilitas Sosial",
                "subtitle": "Social climbing, social sinking, dan mobilitas horizontal",
                "visual": {"kind": "timeline_steps", "title": "Dinamika Perpindahan Status Warga", "steps": [
                    ("VERTIKAL NAIK", "Social Climbing: anak buruh menjadi dokter melalui beasiswa.", EMERALD),
                    ("VERTIKAL TURUN", "Social Sinking: usaha bangkrut atau jabatan dicabut hukum.", ROSE),
                    ("HORIZONTAL", "Pindah peran setara: guru pindah dari satu SMA ke SMA lain.", SKY),
                    ("ANTARGENERASI", "Perbandingan status ekonomi orang tua dengan anak-anaknya.", GOLD),
                ]},
                "bullets": [
                    {"text": "Social climbing menaikkan lapisan melalui prestasi & jaringan.", "cue": ["climbing"]},
                    {"text": "Social sinking menurunkan status akibat krisis atau pelanggaran.", "cue": ["sinking"]},
                    {"text": "Horizontal hanya mengubah tempat atau jenis tugas setara.", "cue": ["horizontal"]},
                ],
                "tts": "Perpindahan posisi seseorang atau kelompok dalam struktur sosial disebut mobilitas sosial. Ada tiga arah utama. Pertama mobilitas vertikal naik atau social climbing, contohnya seorang siswa penerima beasiswa yang lulus kedokteran lalu mengabdi sebagai dokter spesialis. Kedua mobilitas vertikal turun atau social sinking, misalnya pemilik usaha yang mengalami kebangkrutan besar atau pejabat yang kehilangan jabatan karena melanggar hukum. Ketiga mobilitas horizontal, yakni perpindahan di lapisan yang tetap setara, seperti seorang guru yang mutasi dari satu sekolah ke sekolah lain tanpa perubahan pangkat.",
            },
            {
                "id": "a3_s08", "badge": "8 · EKONOMI & SOSIAL", "title": "Klasifikasi Ekonomi & Sosial",
                "subtitle": "Perbedaan kasta, feodal, dan kelas sosial modern",
                "visual": {"kind": "cards_grid", "title": "Bentuk Stratifikasi Ekonomi & Sosial", "cards": [
                    ("Kelas Atas (Ekonomi)", "Pemilik modal besar, industri & aset properti produktif.", GOLD),
                    ("Kelas Menengah & Bawah", "Pekerja profesional, UMKM, hingga buruh harian berupah.", SKY),
                    ("Tipe Feodal (Sosial)", "Didasarkan penguasaan tanah antara bangsawan dan rakyat.", ROSE),
                    ("Tipe Kelas Modern", "Fleksibel mengikuti keterampilan, pendidikan & penghasilan.", EMERALD),
                ]},
                "bullets": [
                    {"text": "Kriteria ekonomi membagi masyarakat menurut pendapatan & aset.", "cue": ["ekonomi"]},
                    {"text": "Sistem feodal klasik menumpukan kekuasaan pada tuan tanah.", "cue": ["feodal"]},
                    {"text": "Ekonomi modern lebih bertumpu pada keahlian & inovasi digital.", "cue": ["inovasi"]},
                ],
                "tts": "Para ahli mengklasifikasikan stratifikasi melalui tiga sudut pandang. Dari kriteria ekonomi, lapisan dibedakan berdasarkan besarnya pendapatan, tabungan, dan kepemilikan modal produksi menjadi kelas atas, menengah, dan bawah. Dari kriteria sosial, kita mengenal tipe kasta yang kaku berdasarkan lahir, tipe feodal pada masa kerajaan yang bertumpu pada penguasaan tanah antara bangsawan dan petani, serta tipe kelas modern yang lebih cair dan bertumpu pada keahlian kerja. Di era modern, penguasaan teknologi digital semakin cepat membentuk peluang kelas menengah baru.",
            },
            {
                "id": "a3_s09", "badge": "9 · KRITERIA POLITIK", "title": "Tipe Stratifikasi Politik",
                "subtitle": "Seberapa luas akses warga terhadap kekuasaan negara?",
                "visual": {"kind": "bars", "title": "Indikasi Keterbukaan Kekuasaan Politik", "items": [
                    ("Demokratis (Pemilu Terbuka)", 92, 100, EMERALD, "%"),
                    ("Campuran / Transisi", 58, 100, GOLD, "%"),
                    ("Oligarkis (Elite Kecil)", 30, 100, ROSE, "%"),
                    ("Kasta Politik (Keturunan)", 12, 100, (148, 163, 184), "%"),
                ], "note": "Dalam negara demokrasi, partisipasi aktif pelajar dan warga mencegah konsentrasi kekuasaan pada segelintir pihak."},
                "bullets": [
                    {"text": "Tipe kasta politik membatasi kekuasaan hanya garis keturunan.", "cue": ["kasta politik"]},
                    {"text": "Tipe oligarkis memusatkan wewenang pada kelompok kecil elite.", "cue": ["oligarkis"]},
                    {"text": "Tipe demokratis membuka peluang jabatan lewat pemilu jujur.", "cue": ["demokratis"]},
                ],
                "tts": "Sementara itu, dari kriteria politik, stratifikasi dibagi berdasarkan seberapa terbuka akses masyarakat menuju kekuasaan. Pertama tipe kasta politik, di mana pemimpin hanya berasal dari satu garis keturunan tertutup. Kedua tipe oligarkis, ketika kekuasaan dipusatkan di tangan segelintir keluarga atau elite besar meski secara formal ada aturan pergantian. Ketiga tipe demokratis, yang memberi peluang terbuka bagi warga yang berkompeten untuk dipilih rakyat secara jujur dan diawasi oleh hukum. Kesadaran politik generasi muda sangat penting agar demokrasi kita tetap sehat dan inklusif.",
            },
            {
                "id": "a3_s10", "badge": "10 · SEJARAH INDONESIA", "title": "Evolusi Pelapisan di Indonesia",
                "subtitle": "Dari masa kerajaan hingga tantangan kesenjangan digital",
                "visual": {"kind": "timeline_steps", "title": "Perubahan Struktur Lapisan Bangsa RI", "steps": [
                    ("KERAJAAN", "Feodal agraris: raja, bangsawan, abdi dalem, dan rakyat tani.", GOLD),
                    ("KOLONIAL", "Segregasi rasial hukum: Eropa, Timur Asing, dan Pribumi.", ROSE),
                    ("KEMERDEKAAN", "Hapus kasta kolonial; lahir kelas menengah lewat pendidikan.", SKY),
                    ("KONTEMPORER", "Tantangan baru: kesenjangan kota–desa & akses digital.", EMERALD),
                ]},
                "bullets": [
                    {"text": "Masa kolonial menerapkan pemisahan rasial yang tidak adil.", "cue": ["kolonial"]},
                    {"text": "Kemerdekaan menghapus segregasi hukum & membuka sekolah umum.", "cue": ["Kemerdekaan"]},
                    {"text": "Hari ini kita menghadapi kesenjangan internet & fasilitas belajar.", "cue": ["internet"]},
                ],
                "tts": "Jika kita telusuri sejarah Indonesia, bentuk stratifikasi terus berubah. Pada era kerajaan nusantara, berlaku sistem feodal agraris yang menempatkan raja dan bangsawan di puncak struktur. Ketika masa penjajahan kolonial, Belanda menerapkan segregasi rasial yang memecah hukum bagi golongan Eropa, Timur Asing, dan Pribumi — suatu ketidakadilan besar. Proklamasi kemerdekaan menghapus penggolongan rasial tersebut dan mendorong lahirnya kelas menengah terdidik. Kini di era kontemporer, tantangan pelapisan bergeser ke kesenjangan fasilitas antara kota dan desa, serta akses internet dan literasi digital.",
            },
            {
                "id": "a3_s11", "badge": "11 · KEADILAN SOSIAL", "title": "Menghapus Hambatan Tidak Adil",
                "subtitle": "Keadilan berarti kesetaraan kesempatan, bukan hasil seragam",
                "visual": {"kind": "case_study", "title": "Menyikapi Perbedaan Kondisi Ekonomi di Sekolah", "scenario": "Seorang teman kesulitan mengikuti tugas daring karena kuota terbatas dan harus membantu orang tua bekerja sepulang sekolah.", "wrong": "Menilai teman tersebut malas atau tidak mampu, lalu mengeluarkannya dari kelompok diskusi agar nilai kelompok cepat selesai.", "right": "Membantu berbagi ringkasan materi, mengatur jadwal belajar fleksibel, serta mendukung program beasiswa & akses wifi sekolah."},
                "bullets": [
                    {"text": "Hambatan mobilitas: biaya pendidikan, diskriminasi & akses info.", "cue": ["biaya pendidikan"]},
                    {"text": "Keadilan kesempatan membantu setiap anak berjuang di jalur layak.", "cue": ["kesempatan"]},
                    {"text": "Saluran nyata: beasiswa, tutor sebaya, perpustakaan & koperasi.", "cue": ["tutor sebaya"]},
                ],
                "tts": "Apa makna keadilan sosial dalam kaitannya dengan stratifikasi? Keadilan sosial tidak berarti hasil hidup semua orang dipaksa sama persis, melainkan menghapus hambatan tidak adil agar setiap anak memiliki kesempatan layak meraih cita-citanya. Hambatan mobilitas dapat berupa tingginya biaya pendidikan, keterbatasan perangkat belajar, diskriminasi, atau kurangnya jaringan informasi. Di sekolah, kita bisa mengambil peran nyata melalui program tutor sebaya, berbagi materi tanpa menghakimi, menjaga ruang belajar yang bebas perundungan status ekonomi, dan mendukung pemerataan akses beasiswa.",
            },
            {
                "id": "a3_s12", "badge": "12 · ETIKA & PENUTUP", "title": "Etika Kajian Sosial & Rangkuman",
                "subtitle": "Menjaga martabat narasumber dalam tugas observasi kelas",
                "visual": {"kind": "summary_checklist", "title": "Rangkuman Bab 3 & Etika Penelitian", "items": [
                    ("4 Dasar & 3 Sifat", "Kekayaan, kuasa, hormat, ilmu · tertutup, terbuka, campuran."),
                    ("3 Arah Mobilitas", "Social climbing, social sinking, dan mobilitas horizontal."),
                    ("Minta Persetujuan", "Selalu izin narasumber sebelum mencatat atau memotret wawancara."),
                    ("Anonimitas & Empati", "Samarkan identitas warga rentan; hindari pelabelan merendahkan."),
                ]},
                "bullets": [
                    {"text": "Dilarang menyebarkan data ekonomi pribadi teman tanpa izin.", "cue": ["tanpa izin"]},
                    {"text": "Gunakan anonimitas saat menyusun laporan studi kasus lapangan.", "cue": ["anonimitas"]},
                    {"text": "Uji penguasaan Bab 3 melalui 6 game kuis interaktif di portal!", "cue": ["game kuis"]},
                ],
                "tts": "Sebagai penutup Bab tiga, ingat selalu etika antropologi saat melakukan tugas observasi atau wawancara sosial. Mintalah persetujuan narasumber sebelum mencatat informasi, jaga anonimitas identitas warga terutama mereka yang berada dalam kondisi rentan, dan jangan pernah melabeli seseorang hanya berdasarkan latar belakang keluarganya. Dengan menguasai empat dasar stratifikasi, tiga sifat pelapisan, tiga arah mobilitas, serta sikap empati yang kuat, kita siap berkontribusi membangun Indonesia yang lebih adil. Lanjutkan dengan enam game kuis interaktif Bab tiga di portal AntroGeoPKN sepuluh. Terima kasih!",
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
        "cover_subtitle": "Materi lengkap sejarah semboyan, UU 24/2009, tradisi gotong royong & ekonomi kekeluargaan",
        "cover_footer": "12 Segmen Mendalam · Berdasarkan CP/ATP Pendidikan Pancasila Kelas X & UUD 1945",
        "scenes": [
            {
                "id": "p3_s01", "badge": "1 · PENDAHULUAN", "title": "Menjadi Satu di Tengah Perbedaan",
                "subtitle": "Mengenal makna utuh semboyan negara kita",
                "visual": {"kind": "summary_checklist", "title": "Peta Pembahasan Bab 3 PKN", "items": [
                    ("Sejarah Semboyan", "Dari Kitab Sutasoma hingga lambang Garuda Pancasila."),
                    ("Makna & UU 24/2009", "Dasar hukum resmi serta filosofi angka proklamasi."),
                    ("Tradisi Gotong Royong", "5 praktik Nusantara & 4 jenis menurut Koentjaraningrat."),
                    ("Ekonomi Pancasila", "Koperasi, asas kekeluargaan & hak lingkungan sehat."),
                ]},
                "bullets": [
                    {"text": "Bhinneka Tunggal Ika: berbeda-beda namun tetap satu jua.", "cue": ["berbeda-beda"]},
                    {"text": "Bukan menyeragamkan budaya, melainkan mempersatukan tujuan.", "cue": ["menyeragamkan"]},
                    {"text": "Diwujudkan nyata melalui gotong royong dan tolong-menolong.", "cue": ["gotong royong"]},
                ],
                "tts": "Selamat datang di edisi lengkap Pendidikan Pancasila Kelas sepuluh SMA Fase E, Bab tiga: Bhinneka Tunggal Ika. Semboyan bangsa kita berarti berbeda-beda tetapi tetap satu jua. Persatuan Indonesia tidak pernah bertujuan menyeragamkan budaya, bahasa, atau keyakinan warga menjadi satu warna saja. Sebaliknya, semboyan ini menjadi pengikat agar ribuan pulau dan suku bangsa hidup rukun dalam satu tujuan kebangsaan. Dalam video ini kita akan membahas sejarahnya dari Kitab Sutasoma, dasar hukum Garuda Pancasila, kekayaan gotong royong Nusantara, hingga prinsip ekonomi kekeluargaan dan koperasi.",
            },
            {
                "id": "p3_s02", "badge": "2 · KITAB SUTASOMA", "title": "Asal Usul dari Mpu Tantular",
                "subtitle": "Pesan toleransi beragama sejak era Kerajaan Majapahit",
                "visual": {"kind": "timeline_steps", "title": "Jejak Sejarah Semboyan Nasional", "steps": [
                    ("ABAD KE-14", "Mpu Tantular menulis Kakawin Sutasoma di masa Majapahit.", GOLD),
                    ("MAJAPAHIT", "Semula menyerukan harmoni umat Siwa dan umat Buddha.", EMERALD),
                    ("SIDANG BPUPK", "Mohammad Yamin mengangkatnya dalam perumusan dasar negara.", SKY),
                    ("1950", "Masuk resmi di pita cengkeraman Garuda Pancasila.", ROSE),
                ]},
                "bullets": [
                    {"text": "Bunyi lengkap: Bhinneka Tunggal Ika, Tan Hana Dharma Mangrwa.", "cue": ["Mangrwa"]},
                    {"text": "Mengajarkan tidak ada kebenaran atau pengabdian yang mendua.", "cue": ["mendua"]},
                    {"text": "Membuktikan toleransi adalah warisan tua Nusantara.", "cue": ["warisan"]},
                ],
                "tts": "Akar semboyan Bhinneka Tunggal Ika berasal dari abad keempat belas, ditulis oleh pujangga besar Kerajaan Majapahit bernama Mpu Tantular dalam karya Kakawin Sutasoma. Kutipan lengkapnya berbunyi Bhinneka Tunggal Ika, Tan Hana Dharma Mangrwa — yang artinya berbeda-beda tetapi tetap satu, tidak ada kebenaran yang mendua. Pada masa itu, kalimat ini menyerukan perdamaian dan saling hormat antara penganut agama Siwa dan Buddha. Ini membuktikan bahwa nilai toleransi dan persatuan bukanlah ajaran impor, melainkan warisan luhur yang sudah berakar ratusan tahun di Nusantara.",
            },
            {
                "id": "p3_s03", "badge": "3 · BPUPK & GARUDA", "title": "M. Yamin & Sultan Hamid II",
                "subtitle": "Perjalanan semboyan menuju lambang resmi negara",
                "visual": {"kind": "cards_grid", "title": "Tokoh Kunci Lahirnya Garuda Pancasila", "cards": [
                    ("Mohammad Yamin", "Mengangkat kembali kutipan Sutasoma saat sidang pertama BPUPK.", GOLD),
                    ("Ir. Soekarno", "Mengusulkan semboyan ini dicantumkan di lambang negara RI.", SKY),
                    ("Sultan Hamid II", "Perancang lambang Garuda Pancasila (1949–1950).", EMERALD),
                    ("M. Natsir & Panitia", "Turut mengawal penyempurnaan lambang kenegaraan.", ROSE),
                ]},
                "bullets": [
                    {"text": "Mohammad Yamin mengusulkan gagasan Sutasoma di sidang BPUPK.", "cue": ["Mohammad Yamin"]},
                    {"text": "Sultan Hamid II merancang burung Garuda memegang pita semboyan.", "cue": ["Sultan Hamid"]},
                    {"text": "Diresmikan dalam Sidang Kabinet RIS pada 11 Februari 1950.", "cue": ["lima puluh"]},
                ],
                "tts": "Bagaimana kalimat kuno tersebut menjadi semboyan resmi Republik Indonesia? Pada sidang pertama BPUPK, Mohammad Yamin mengangkat kembali gagasan Mpu Tantular tersebut sebagai roh persatuan bangsa. Presiden Soekarno kemudian mendukung agar kalimat itu diabadikan pada lambang negara. Tugas merancang lambang dipercayakan kepada Sultan Hamid dua, yang menggambar burung Garuda gagah dengan cakar mencengkeram pita putih bertuliskan Bhinneka Tunggal Ika. Rancangan tersebut disempurnakan dan diresmikan pada sebelas Februari seribu sembilan ratus lima puluh.",
            },
            {
                "id": "p3_s04", "badge": "4 · MAKNA GARUDA", "title": "Angka Proklamasi & UU 24/2009",
                "subtitle": "Setiap helai bulu Garuda menyimpan tanggal kemerdekaan",
                "visual": {"kind": "stat_hero", "title": "Makna Bulu Garuda & Payung Hukum", "stats": [
                    ("17", "Helai bulu pada tiap sayap (tanggal)", (185, 28, 28)),
                    ("8", "Helai bulu ekor (bulan Agustus)", GOLD),
                    ("19 / 45", "Pangkal ekor & leher (tahun 1945)", SKY),
                ], "note": "Dasar hukum resmi: Pasal 36A UUD 1945 serta Pasal 24 Ayat (4) UU No. 24 Tahun 2009."},
                "bullets": [
                    {"text": "17 sayap, 8 ekor, 19 pangkal ekor, dan 45 leher = 17-8-1945.", "cue": ["tujuh belas"]},
                    {"text": "Pasal 36A UUD 1945 menegaskan lambang & semboyan negara.", "cue": ["tiga puluh enam"]},
                    {"text": "Pasal 24 Ayat (4) UU No. 24/2009 mengatur penggunaan resminya.", "cue": ["dua puluh empat"]},
                ],
                "tts": "Perhatikan angka penuh makna pada lambang Garuda Pancasila. Tujuh belas helai bulu di setiap sayap melambangkan tanggal proklamasi. Delapan helai bulu ekor melambangkan bulan Agustus. Sembilan belas bulu di pangkal ekor dan empat puluh lima bulu di leher menyatu menjadi tahun seribu sembilan ratus empat puluh lima. Kedudukan hukumnya sangat kuat, yakni diatur dalam Pasal tiga puluh enam A Undang-Undang Dasar seribu sembilan ratus empat puluh lima serta dirinci lebih lanjut dalam Pasal dua puluh empat ayat empat Undang-Undang Nomor dua puluh empat tahun dua ribu sembilan tentang Bendera, Bahasa, Lambang Negara, dan Lagu Kebangsaan.",
            },
            {
                "id": "p3_s05", "badge": "5 · IDENTITAS", "title": "Identitas Individu & Kelompok",
                "subtitle": "Mengenali siapa diri kita dalam bingkai kebangsaan",
                "visual": {"kind": "compare_hv", "title": "Dua Lapisan Identitas Warga", "left_title": "IDENTITAS INDIVIDU (PERSONAL)", "left_items": ["Nama", "Bakat", "Hobi", "Sifat"], "right_title": "IDENTITAS KELOMPOK (KOLEKTIF)", "right_items": ["Suku, Bahasa Ibu & Tradisi Keluarga", "Agama, Komunitas & Sekolah", "Identitas Kebangsaan: Warga Negara Indonesia"]},
                "bullets": [
                    {"text": "Identitas individu mencakup sifat, minat, serta cita-cita pribadi.", "cue": ["individu"]},
                    {"text": "Identitas kelompok menghubungkan kita dengan budaya & komunitas.", "cue": ["kelompok"]},
                    {"text": "Keduanya wajib dihormati agar tidak memicu perpecahan.", "cue": ["perpecahan"]},
                ],
                "tts": "Setiap manusia memiliki dua lapis identitas sekaligus. Pertama identitas individu, yaitu ciri khas personal seperti karakter, bakat, minat, hobi, dan impian pribadi yang membedakan satu orang dengan lainnya. Kedua identitas kelompok atau kolektif, seperti asal suku, agama, bahasa daerah, keluarga besar, sekolah, hingga identitas tertinggi kita bersama yaitu warga negara Indonesia. Kunci hidup rukun dalam kebhinekaan adalah bangga terhadap identitas daerah sekaligus tidak merendahkan identitas kelompok lain.",
            },
            {
                "id": "p3_s06", "badge": "6 · TOLERANSI AKTIF", "title": "Melawan Isu SARA di Ruang Digital",
                "subtitle": "Menjaga persatuan kelas maupun media sosial",
                "visual": {"kind": "case_study", "title": "Etika Bermedia Sosial & Menolak Provokasi", "scenario": "Di grup chat beredar potongan video yang menjelekkan adat suatu daerah dengan narasi provokatif agar anggota grup ikut marah dan menyebarkannya.", "wrong": "Langsung terpancing emosi, ikut berkomentar kasar menyalahkan satu suku, dan meneruskan pesan ke grup lain tanpa cek fakta.", "right": "Tahan diri, verifikasi sumber resmi, ingatkan dengan santun agar menghindari isu SARA, serta utamakan dialog damai."},
                "bullets": [
                    {"text": "SARA meliputi isu Suku, Agama, Ras, dan Antargolongan.", "cue": ["SARA"]},
                    {"text": "Hati-hati pada berita bohong yang memanaskan emosi kelompok.", "cue": ["berita bohong"]},
                    {"text": "Pelajar Pancasila aktif menjadi penyejuk di ruang digital.", "cue": ["penyejuk"]},
                ],
                "tts": "Tantangan terbesar Bhinneka Tunggal Ika di era remaja saat ini sering muncul lewat layar ponsel. Pesan provokatif bermuatan SARA — Suku, Agama, Ras, dan Antargolongan — dapat menyebar hanya dalam hitungan detik melalui grup obrolan. Ketika menemui unggahan semacam itu, jangan langsung meneruskannya. Verifikasi terlebih dahulu kebenarannya dari sumber tepercaya, hindari komentar yang menggeneralisasi satu daerah atau agama, dan beranilah menjadi penyejuk yang mengajak teman-teman berdialog secara dewasa.",
            },
            {
                "id": "p3_s07", "badge": "7 · PETA TRADISI", "title": "5 Tradisi Gotong Royong Nusantara",
                "subtitle": "Bukti semangat kerja sama telah hidup di seluruh pulau",
                "visual": {"kind": "map_pins", "title": "Persebaran Kearifan Gotong Royong RI", "pins": [
                    ("Marsiadapari", 110, 178, (185, 28, 28), "Sumatra Utara"),
                    ("Sambatan", 220, 234, GOLD, "Jawa"),
                    ("Subak", 308, 240, EMERALD, "Bali"),
                    ("Mapalus", 370, 162, SKY, "Sulawesi Utara"),
                    ("Bakar Batu", 522, 184, (92, 122, 74), "Tanah Papua"),
                ]},
                "bullets": [
                    {"text": "Marsiadapari (Sumut), Sambatan (Jawa), dan Subak (Bali).", "cue": ["Marsiadapari"]},
                    {"text": "Mapalus di Minahasa serta tradisi Bakar Batu di Papua.", "cue": ["Mapalus"]},
                    {"text": "Semuanya menegaskan kekuatan persatuan warga dari bawah.", "cue": ["persatuan"]},
                ],
                "tts": "Bukti paling indah dari persatuan kita tampak pada tradisi gotong royong yang tersebar dari barat sampai timur Indonesia. Di Sumatra Utara ada Marsiadapari, tolong-menolong mengolah lahan pertanian. Di Jawa ada Sambatan untuk membantu membangun atau memperbaiki rumah tetangga. Di Bali ada Subak, sistem irigasi persawahan berbasis keadilan yang diakui dunia sebagai warisan budaya. Di Minahasa Sulawesi Utara ada Mapalus, semangat kerja sama terorganisir. Dan di Tanah Papua ada tradisi Bakar Batu sebagai simbol perdamaian, syukur, dan berbagi hasil bumi bersama.",
            },
            {
                "id": "p3_s08", "badge": "8 · MAKNA FILOSOFIS", "title": "Gotong Royong vs Kerja Sama Kontrak",
                "subtitle": "Keikhlasan tanpa pamrih sebagai jiwa masyarakat Indonesia",
                "visual": {"kind": "compare_hv", "title": "Perbedaan Esensi Kerja Bersama", "left_title": "GOTONG ROYONG (KEKELUARGAAN)", "left_items": ["Sukarela", "Ikhlas", "Percaya", "Peduli"], "right_title": "KERJA SAMA BIASA / KONTRAK", "right_items": ["Terikat Hitungan Upah & Biaya", "Berbasis Transaksi Bisnis Formal", "Selesai Saat Kontrak Berakhir"]},
                "bullets": [
                    {"text": "Gotong royong bertumpu pada kerelaan dan keikhlasan hati.", "cue": ["keikhlasan"]},
                    {"text": "Tidak menghitung untung-rugi materi secara kaku.", "cue": ["untung-rugi"]},
                    {"text": "Menciptakan rasa saling memiliki dan keamanan sosial warga.", "cue": ["saling memiliki"]},
                ],
                "tts": "Apakah gotong royong sama dengan kerja sama biasa? Ada perbedaan nilai yang sangat penting. Kerja sama bisnis atau kontrak profesional biasanya diatur oleh perjanjian upah, target materi, dan berakhir saat pembayaran selesai. Sebaliknya, gotong royong lahir dari rasa kekeluargaan, kerelaan, keikhlasan, kepercayaan, dan solidaritas tanpa pamrih. Ketika satu keluarga tertimpa musibah, warga hadir membantu tanpa menagih bayaran. Nilai luhur inilah yang menjaga ketahanan sosial bangsa Indonesia ketika menghadapi krisis maupun bencana.",
            },
            {
                "id": "p3_s09", "badge": "9 · KOENTJARANINGRAT", "title": "4 Jenis Gotong Royong Masyarakat",
                "subtitle": "Klasifikasi resmi antropolog Indonesia Koentjaraningrat",
                "visual": {"kind": "cards_grid", "title": "Empat Ranah Gotong Royong Klasik", "cards": [
                    ("1. Pertanian", "Menanam, menyiangi & memanen ladang bersama secara bergiliran.", EMERALD),
                    ("2. Rumah Tangga", "Kerja bakti memperbaiki rumah, atap, parit & jalan kampung.", GOLD),
                    ("3. Upacara / Pesta", "Membantu persiapan hajatan keluarga, adat & hari besar.", SKY),
                    ("4. Bencana & Duka", "Evakuasi cepat, posko darurat, dapur umum & santunan.", ROSE),
                ]},
                "bullets": [
                    {"text": "Klasifikasi ini dikemukakan Prof. Koentjaraningrat.", "cue": ["Koentjaraningrat"]},
                    {"text": "Mencakup pertanian, rumah tangga, upacara, dan kedukaan.", "cue": ["kedukaan"]},
                    {"text": "Hingga kini keempatnya masih hidup di desa maupun kota.", "cue": ["kota"]},
                ],
                "tts": "Bapak antropologi Indonesia, Profesor Koentjaraningrat, membagi praktik gotong royong di masyarakat menjadi empat jenis utama. Pertama dalam kegiatan pertanian, seperti menanam dan memanen bersama secara bergiliran. Kedua aktivitas sekitar rumah tangga, misalnya kerja bakti memperbaiki atap rumah atau membersihkan saluran air lingkungan. Ketiga pada persiapan upacara, pesta, atau perayaan adat. Keempat pada saat terjadinya bencana alam atau peristiwa kedukaan, ketika warga spontan bergotong royong mendirikan posko bantuan dan menguatkan keluarga yang terdampak.",
            },
            {
                "id": "p3_s10", "badge": "10 · DI SEKOLAH", "title": "Wujud Nyata Pelajar Kelas X",
                "subtitle": "Aksi sederhana setiap hari yang membangun karakter bangsa",
                "visual": {"kind": "timeline_steps", "title": "Gotong Royong di Lingkungan Sekolah", "steps": [
                    ("PIKET KELAS", "Membagi tugas kebersihan adil tanpa memilih-milih teman.", EMERALD),
                    ("KERJA KELOMPOK", "Semua anggota berkontribusi aktif sesuai kemampuan terbaik.", SKY),
                    ("KERJA BAKTI", "Menjaga taman, perpustakaan & fasilitas umum sekolah.", GOLD),
                    ("DONASI BENCANA", "Galang kepedulian bagi teman atau warga terdampak musibah.", ROSE),
                ]},
                "bullets": [
                    {"text": "Piket kelas melatih tanggung jawab bersama atas ruang belajar.", "cue": ["Piket"]},
                    {"text": "Hindari kebiasaan menumpang nama pada tugas kelompok.", "cue": ["menumpang"]},
                    {"text": "Kebersamaan sekolah menyiapkan generasi pemimpin kolaboratif.", "cue": ["kolaboratif"]},
                ],
                "tts": "Sebagai siswa kelas sepuluh, gotong royong tidak perlu menunggu proyek besar di masa depan. Mulailah dari hal paling dekat di sekolah: menjalankan piket kelas dengan jujur tanpa saling melempar tugas, berkontribusi aktif dalam kelompok diskusi agar tidak ada teman yang menumpang nama, ikut merawat kebersihan taman dan fasilitas umum sekolah, serta menggalang solidaritas sukarela saat ada teman atau saudara sebangsa tertimpa bencana. Kebiasaan kecil inilah yang membentuk karakter pemimpin kolaboratif di masa depan.",
            },
            {
                "id": "p3_s11", "badge": "11 · EKONOMI PANCASILA", "title": "Koperasi & Asas Kekeluargaan",
                "subtitle": "Gagasan Mohammad Hatta dalam Pasal 33 UUD 1945",
                "visual": {"kind": "compare_hv", "title": "Ekonomi Kekeluargaan vs Persaingan Bebas", "left_title": "EKONOMI PANCASILA (KOPERASI)", "left_items": ["Adil", "Solidaritas", "Merata", "Rukun"], "right_title": "PERSAINGAN BEBAS TANPA KENDALI", "right_items": ["Monopoli Segelintir Pemodal Besar", "Kesenjangan Ekonomi Makin Melebar", "Mengorbankan Usaha Kecil & Rakyat"]},
                "bullets": [
                    {"text": "Bung Hatta menegaskan koperasi adalah sokoguru ekonomi RI.", "cue": ["Hatta"]},
                    {"text": "Dibangun atas prinsip tolong-menolong dan keadilan bersama.", "cue": ["tolong-menolong"]},
                    {"text": "Berlawanan dengan persaingan bebas yang memicu monopoli.", "cue": ["monopoli"]},
                ],
                "tts": "Prinsip gotong royong juga menjadi jiwa perekonomian bangsa Indonesia. Wakil Presiden pertama kita, Mohammad Hatta, memperkenalkan koperasi sebagai badan usaha berdasarkan asas kekeluargaan dan semangat tolong-menolong. Sejalan dengan Pasal tiga puluh tiga Undang-Undang Dasar seribu sembilan ratus empat puluh lima, ekonomi Pancasila bertujuan mencapai kemakmuran bersama, bukan sekadar memupuk keuntungan segelintir pemilik modal. Karena itu, model persaingan bebas tanpa batas yang menciptakan monopoli dan melebarkan kesenjangan tidak sesuai dengan kepribadian bangsa kita.",
            },
            {
                "id": "p3_s12", "badge": "12 · LINGKUNGAN & PENUTUP", "title": "Hak Lingkungan Sehat & Rangkuman",
                "subtitle": "Kemajuan ekonomi wajib menghormati alam & sesama",
                "visual": {"kind": "summary_checklist", "title": "Checklist Penguasaan Bab 3 PKN", "items": [
                    ("Sutasoma & UU 24/2009", "Semboyan Garuda Pancasila berlandaskan hukum kuat."),
                    ("Toleransi Aktif & Anti-SARA", "Berpikir kritis & menyejukkan di ruang digital."),
                    ("Gotong Royong Nusantara", "Marsiadapari, Sambatan, Subak, Mapalus & Bakar Batu."),
                    ("Ekonomi & Ekologi Adil", "Koperasi adil serta menghormati hak lingkungan bersih."),
                ]},
                "bullets": [
                    {"text": "Setiap warga berhak atas lingkungan hidup bersih & sehat.", "cue": ["lingkungan"]},
                    {"text": "Usaha ekonomi tidak boleh merusak sungai, hutan & laut warga.", "cue": ["merusak"]},
                    {"text": "Lanjutkan uji pemahaman di 6 game kuis Bab 3 portal ini!", "cue": ["kuis"]},
                ],
                "tts": "Sebelum menutup Bab tiga, ingat satu tanggung jawab penting dalam ekonomi Pancasila: pembangunan tidak boleh mengorbankan alam. Konstitusi menjamin hak setiap warga atas lingkungan hidup yang bersih dan sehat. Gotong royong masa kini berarti turut menjaga sungai, hutan, dan laut kita agar tetap lestari bagi generasi berikutnya. Rangkum kembali sejarah Sutasoma, makna Garuda, lima tradisi gotong royong, dan semangat koperasi Bung Hatta. Sekarang lanjutkan ke enam game kuis interaktif Bab tiga di portal AntroGeoPKN sepuluh. Terima kasih!",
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
        "cover_subtitle": "Materi lengkap hak & kewajiban, asas kewarganegaraan, Pasal 27–30 UUD 1945 & bela negara",
        "cover_footer": "12 Segmen Mendalam · Berdasarkan CP/ATP Pendidikan Pancasila Kelas X & UU No. 12 Tahun 2006",
        "scenes": [
            {
                "id": "p4_s01", "badge": "1 · PENDAHULUAN", "title": "Menjadi Warga Negara yang Utuh",
                "subtitle": "Memahami hubungan seimbang antara hak, kewajiban & negara",
                "visual": {"kind": "summary_checklist", "title": "Peta Pembahasan Bab 4 PKN", "items": [
                    ("Hak & Kewajiban", "Keseimbangan peran di sekolah, masyarakat & negara."),
                    ("Asas Kewarganegaraan", "Ius sanguinis, ius soli, apatride, bipatride & UU 12/2006."),
                    ("4 Peran Warga & OSIS", "Aktif, pasif, positif, negatif & Pasal 28 UUD 1945."),
                    ("Bela Negara & NKRI", "Pasal 27 & 30 UUD 1945, Sishankamrata & peran pelajar."),
                ]},
                "bullets": [
                    {"text": "NKRI adalah negara kesatuan berbentuk republik (Pasal 1).", "cue": ["kesatuan"]},
                    {"text": "Warga cerdas tahu haknya sekaligus disiplin pada kewajiban.", "cue": ["disiplin"]},
                    {"text": "Bela negara bukan hanya tugas tentara, tetapi semua warga.", "cue": ["tentara"]},
                ],
                "tts": "Selamat datang di edisi lengkap Pendidikan Pancasila Kelas sepuluh SMA Fase E, Bab empat: Negara Kesatuan Republik Indonesia dan Bela Negara. Di bab ini kita akan memahami bagaimana posisi kita sebagai warga negara muda Indonesia. Kita akan mempelajari keseimbangan hak dan kewajiban di sekolah, masyarakat, dan negara; asas kewarganegaraan dalam Undang-Undang Nomor dua belas tahun dua ribu enam; empat peran warga negara serta hak berorganisasi di OSIS; hingga makna bela negara menurut Pasal dua puluh tujuh dan Pasal tiga puluh Undang-Undang Dasar seribu sembilan ratus empat puluh lima.",
            },
            {
                "id": "p4_s02", "badge": "2 · HAK & KEWAJIBAN", "title": "Seimbang di 3 Lingkungan",
                "subtitle": "Tidak ada hak yang sehat tanpa tanggung jawab kewajiban",
                "visual": {"kind": "cards_grid", "title": "Hak & Kewajiban dalam Keseharian", "cards": [
                    ("Sekolah (Hak)", "Belajar nyaman, mendapat bimbingan guru & ruang aman.", SKY),
                    ("Sekolah (Kewajiban)", "Hadir tepat waktu, taati tata tertib & hormati sesama.", GOLD),
                    ("Masyarakat", "Hak lingkungan aman ↔ kewajiban jaga kebersihan & rukun.", EMERALD),
                    ("Negara", "Hak perlindungan hukum ↔ kewajiban taat aturan & pajak.", ROSE),
                ]},
                "bullets": [
                    {"text": "Di sekolah, hak belajar diimbangi kewajiban menaati aturan.", "cue": ["sekolah"]},
                    {"text": "Di masyarakat, menjaga keamanan dan toleransi adalah kewajiban.", "cue": ["masyarakat"]},
                    {"text": "Di tingkat negara, warga taat hukum & bayar pajak tepat waktu.", "cue": ["pajak"]},
                ],
                "tts": "Hak adalah segala sesuatu yang layak kita terima, sedangkan kewajiban adalah tanggung jawab yang harus kita tunaikan. Keduanya selalu berjalan berpasangan di tiga lingkungan. Di sekolah, kamu berhak memperoleh pengajaran dan ruang aman, sekaligus wajib belajar tekun serta menaati tata tertib. Di masyarakat, kamu berhak atas kenyamanan lingkungan, sekaligus wajib menjaga kebersihan dan ketenangan warga. Di tingkat negara, kamu berhak mendapat perlindungan hukum dan layanan publik, sekaligus wajib mematuhi undang-undang serta membayar pajak sesuai ketentuan.",
            },
            {
                "id": "p4_s03", "badge": "3 · PASAL 27 UUD 1945", "title": "Persamaan Hukum & Bela Negara",
                "subtitle": "Tiga ayat kunci Pasal 27 tentang warga negara",
                "visual": {"kind": "timeline_steps", "title": "Rincian Pasal 27 UUD 1945", "steps": [
                    ("AYAT (1)", "Segala warga bersamaan kedudukannya di dalam hukum & pemerintahan.", GOLD),
                    ("AYAT (2)", "Tiap warga berhak atas pekerjaan & penghidupan yang layak.", SKY),
                    ("AYAT (3)", "Setiap warga berhak & wajib ikut serta pembelaan negara.", EMERALD),
                    ("IMPLEMENTASI", "Hukum berlaku adil tanpa pandang jabatan maupun kekayaan.", ROSE),
                ]},
                "bullets": [
                    {"text": "Ayat (1): tidak boleh ada warga yang kebal di hadapan hukum.", "cue": ["hukum"]},
                    {"text": "Ayat (2): negara mendorong kesempatan kerja layak bagi warga.", "cue": ["pekerjaan"]},
                    {"text": "Ayat (3): bela negara adalah hak sekaligus kewajiban konstitusi.", "cue": ["pembelaan"]},
                ],
                "tts": "Pasal dua puluh tujuh Undang-Undang Dasar seribu sembilan ratus empat puluh lima adalah pondasi utama status warga negara. Ayat satu menegaskan bahwa segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan, wajib menjunjungnya tanpa terkecuali. Ayat dua menjamin hak tiap warga negara atas pekerjaan dan penghidupan yang layak bagi kemanusiaan. Sementara ayat tiga menyatakan bahwa setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Artinya, menjaga keutuhan Indonesia merupakan tanggung jawab bersama kita semua.",
            },
            {
                "id": "p4_s04", "badge": "4 · ASAS KEWARGANEGARAAN", "title": "Ius Sanguinis vs Ius Soli",
                "subtitle": "Dua prinsip penentuan kewarganegaraan di dunia",
                "visual": {"kind": "compare_hv", "title": "Perbandingan Asas Kelahiran", "left_title": "IUS SANGUINIS (DARAH / KETURUNAN)", "left_items": ["Orang Tua", "Keturunan", "WNI", "Indonesia"], "right_title": "IUS SOLI (TEMPAT LAHIR / WILAYAH)", "right_items": ["Ditentukan Negara Tempat Anak Dilahirkan", "Contoh: Amerika Serikat, Kanada, Brasil", "Anak Warga Asing Dapat Menjadi Warga Negara Setempat"]},
                "bullets": [
                    {"text": "Ius sanguinis mengikuti kewarganegaraan orang tua (darah).", "cue": ["sanguinis"]},
                    {"text": "Ius soli mengikuti wilayah negara tempat seseorang dilahirkan.", "cue": ["soli"]},
                    {"text": "Indonesia menganut ius sanguinis & ius soli terbatas (UU 12/2006).", "cue": ["dua belas"]},
                ],
                "tts": "Bagaimana negara menentukan siapa yang menjadi warga negaranya? Secara umum dunia mengenal dua asas utama. Pertama ius sanguinis, yaitu asas keturunan atau hubungan darah — kewarganegaraan anak mengikuti orang tuanya. Kedua ius soli, yaitu asas tempat kelahiran — kewarganegaraan ditentukan oleh negara tempat anak tersebut dilahirkan, seperti di Amerika Serikat atau Kanada. Indonesia melalui Undang-Undang Nomor dua belas tahun dua ribu enam terutama menganut ius sanguinis, dipadukan dengan ius soli terbatas untuk melindungi anak agar tidak kehilangan hak kewarganegaraan.",
            },
            {
                "id": "p4_s05", "badge": "5 · APATRIDE & BIPATRIDE", "title": "Masalah Tanpa & Dua Negara",
                "subtitle": "Mengapa hukum kewarganegaraan harus selaras?",
                "visual": {"kind": "cards_grid", "title": "Dampak Perbedaan Asas Antarnegara", "cards": [
                    ("Apatride (Tanpa Negara)", "Anak lahir dari ortu ius soli di negara berasas ius sanguinis.", ROSE),
                    ("Bipatride (Ganda)", "Anak lahir dari ortu ius sanguinis di negara berasas ius soli.", GOLD),
                    ("Stelsel Aktif", "Seseorang harus mendaftar/mengurus syarat hukum aktif.", SKY),
                    ("Prinsip UU 12/2006", "Anak berkewarganegaraan ganda terbatas memilih pada usia 18 thn.", EMERALD),
                ]},
                "bullets": [
                    {"text": "Apatride: tidak memiliki status kewarganegaraan di negara mana pun.", "cue": ["Apatride"]},
                    {"text": "Bipatride: tercatat memiliki dua kewarganegaraan sekaligus.", "cue": ["Bipatride"]},
                    {"text": "Saat usia 18 tahun atau menikah, wajib memilih satu di RI.", "cue": ["delapan belas"]},
                ],
                "tts": "Karena setiap negara memiliki asas berbeda, dapat timbul dua persoalan hukum. Pertama apatride, yaitu kondisi seseorang sama sekali tidak memiliki kewarganegaraan — biasanya terjadi jika orang tua berasal dari negara berasas ius soli tetapi melahirkan anak di negara berasas ius sanguinis. Kedua bipatride, yaitu kewarganegaraan ganda — ketika orang tua dari negara ius sanguinis melahirkan di negara ius soli. Undang-Undang Kewarganegaraan Indonesia memberi perlindungan ganda terbatas bagi anak tersebut, dan ketika mencapai usia delapan belas tahun atau sudah menikah, ia wajib memilih salah satu kewarganegaraan.",
            },
            {
                "id": "p4_s06", "badge": "6 · 4 PERAN WARGA", "title": "Aktif, Pasif, Positif & Negatif",
                "subtitle": "Bentuk partisipasi warga dalam kehidupan bernegara",
                "visual": {"kind": "cards_grid", "title": "Empat Kategori Peran Warga Negara", "cards": [
                    ("Peran Aktif", "Berpartisipasi langsung dalam urusan negara, mis. ikut pemilu.", GOLD),
                    ("Peran Pasif", "Taat dan patuh pada aturan hukum yang berlaku tanpa melanggar.", SKY),
                    ("Peran Positif", "Meminta negara menyediakan layanan: sekolah, jalan & kesehatan.", EMERALD),
                    ("Peran Negatif", "Meminta negara tidak mencampuri urusan privat & hak asasi.", ROSE),
                ]},
                "bullets": [
                    {"text": "Peran aktif tampak saat warga memilih di pemilu atau musyawarah.", "cue": ["aktif"]},
                    {"text": "Peran pasif tampak dari disiplin menaati rambu lalu lintas.", "cue": ["lalu lintas"]},
                    {"text": "Peran positif menuntut layanan publik; negatif menjaga ruang privat.", "cue": ["positif"]},
                ],
                "tts": "Interaksi kita dengan negara dapat dipetakan menjadi empat peran utama. Pertama peran aktif, yakni terlibat langsung dalam pengambilan keputusan publik seperti ikut pemilihan umum atau musyawarah warga. Kedua peran pasif, yaitu kesediaan mematuhi aturan hukum negara seperti tertib lalu lintas. Ketiga peran positif, berupa tuntutan agar negara aktif menyediakan pelayanan publik seperti pendidikan, jalan raya, dan kesehatan. Keempat peran negatif, yakni permintaan agar negara tidak mencampuri urusan pribadi dan kebebasan dasar warga selama tidak melanggar hukum.",
            },
            {
                "id": "p4_s07", "badge": "7 · PASAL 28 & OSIS", "title": "Kebebasan Berserikat & Organisasi",
                "subtitle": "Latihan demokrasi pelajar melalui OSIS dan ekstrakurikuler",
                "visual": {"kind": "case_study", "title": "Berpendapat dengan Bertanggung Jawab di Sekolah", "scenario": "Dalam rapat OSIS merancang pentas seni sekolah, terjadi perbedaan pendapat tajam antara dua divisi mengenai penggunaan anggaran.", "wrong": "Saling memotong pembicaraan, memaksakan suara terbanyak tanpa mendengar minoritas, lalu menyebarkan keluhan di media sosial.", "right": "Gunakan hak Pasal 28 secara santun: musyawarah mufakat, transparan mencatat anggaran, dan hormati keputusan rapat bersama."},
                "bullets": [
                    {"text": "Pasal 28 menjamin kebebasan berserikat, berkumpul & berpendapat.", "cue": ["Pasal dua puluh delapan"]},
                    {"text": "OSIS melatih kepemimpinan, transparansi & musyawarah siswa.", "cue": ["OSIS"]},
                    {"text": "Kebebasan selalu dibatasi oleh aturan dan penghormatan hak lain.", "cue": ["dibatasi"]},
                ],
                "tts": "Pasal dua puluh delapan Undang-Undang Dasar seribu sembilan ratus empat puluh lima menjamin kemerdekaan berserikat, berkumpul, serta mengeluarkan pikiran dengan lisan dan tulisan. Di sekolah, ruang latihan paling nyata untuk hak ini adalah organisasi OSIS, MPK, Pramuka, dan ekstrakurikuler. Melalui musyawarah, rapat anggaran, serta pemilihan pengurus, siswa belajar berpendapat secara santun dan bertanggung jawab. Ingat, kebebasan demokratis bukan kebebasan tanpa batas — hak kita berhenti di titik tempat kita mulai merugikan hak orang lain.",
            },
            {
                "id": "p4_s08", "badge": "8 · PASAL 30 UUD 1945", "title": "Sishankamrata & Pertahanan Negara",
                "subtitle": "Sistem Pertahanan dan Keamanan Rakyat Semesta",
                "visual": {"kind": "pyramid", "title": "Struktur Pertahanan Negara (Pasal 30)", "layers": [
                    ("TNI (PERTAHANAN)", "Komponen Utama menjaga kedaulatan & keutuhan wilayah", (30, 41, 59)),
                    ("POLRI (KEAMANAN)", "Komponen Utama ketertiban & penegakan hukum dalam negeri", (51, 65, 85)),
                    ("KOMPONEN CADANGAN", "Warga terlatih sukarela sesuai ketentuan UU PSDN", (71, 85, 105)),
                    ("RAKYAT / PENDUKUNG", "Sumber daya nasional, profesi, sains, ekonomi & pelajar", (100, 116, 139)),
                ], "note": "Totalitas kekuatan bangsa: TNI–Polri sebagai inti, seluruh rakyat sebagai kekuatan pendukung."},
                "bullets": [
                    {"text": "Pasal 30 Ayat (2): sistem pertahanan rakyat semesta (Sishankamrata).", "cue": ["Sishankamrata"]},
                    {"text": "TNI fokus pertahanan wilayah; Polri menjaga keamanan & hukum.", "cue": ["Polri"]},
                    {"text": "Rakyat menjadi kekuatan pendukung melalui keahlian masing-masing.", "cue": ["pendukung"]},
                ],
                "tts": "Mengapa negara kepulauan seluas Indonesia menganut Sistem Pertahanan dan Keamanan Rakyat Semesta atau Sishankamrata? Karena pertahanan kita tidak hanya bergantung pada jumlah senjata, melainkan persatuan seluruh elemen bangsa. Pasal tiga puluh ayat dua Undang-Undang Dasar menegaskan TNI dan Polri sebagai kekuatan utama: TNI menjaga kedaulatan dari ancaman luar, sementara Polri memelihara keamanan dan ketertiban masyarakat di dalam negeri. Di belakang keduanya berdiri seluruh rakyat sebagai kekuatan pendukung dan komponen cadangan sukarela sesuai aturan perundang-undangan.",
            },
            {
                "id": "p4_s09", "badge": "9 · ANCAMAN MODERN", "title": "Ancaman Militer & Non-Militer",
                "subtitle": "Melindungi kedaulatan dari serangan fisik hingga siber",
                "visual": {"kind": "cards_grid", "title": "Ragam Ancaman Terhadap NKRI", "cards": [
                    ("Militer (Fisik)", "Agresi, pelanggaran batas laut/udara, spionase bersenjata.", ROSE),
                    ("Ideologi & Politik", "Penyebaran paham radikal, separatisme & polarisasi hoaks.", GOLD),
                    ("Ekonomi & Siber", "Serangan siber data publik, penipuan daring & penyelundupan.", SKY),
                    ("Sosial & Bencana", "Narkoba, kerusakan lingkungan & krisis iklim ekstrem.", EMERALD),
                ]},
                "bullets": [
                    {"text": "Ancaman masa kini sering hadir tanpa senjata (non-militer).", "cue": ["non-militer"]},
                    {"text": "Serangan siber, hoaks, dan narkoba merusak ketahanan bangsa.", "cue": ["narkoba"]},
                    {"text": "Literasi digital menjadi benteng pertahanan generasi muda.", "cue": ["benteng"]},
                ],
                "tts": "Penting dipahami bahwa ancaman terhadap NKRI tidak selalu datang dalam bentuk invasi militer bersenjata. Justru di era modern, kita lebih sering berhadapan dengan ancaman non-militer yang diam-diam melemahkan bangsa: mulai dari serangan siber terhadap data publik, penyebaran hoaks yang memecah belah, penyelundupan barang ilegal, penyalahgunaan narkoba yang merusak masa depan remaja, hingga kerusakan lingkungan. Karena itu, kewaspadaan dan literasi digital menjadi benteng pertahanan pertama yang wajib dikuasai setiap pelajar.",
            },
            {
                "id": "p4_s10", "badge": "10 · BELA NEGARA PROFESI", "title": "Bela Negara Lewat Pengabdian Profesi",
                "subtitle": "Setiap pekerjaan jujur menguatkan daya tahan NKRI",
                "visual": {"kind": "timeline_steps", "title": "Contoh Bela Negara Non-Militer", "steps": [
                    ("DOKTER & PERAWAT", "Berjuang di garis depan saat wabah dan bencana kemanusiaan.", EMERALD),
                    ("GURU & ILMUWAN", "Mencerdaskan bangsa dan menciptakan teknologi mandiri.", SKY),
                    ("PETANI & NELAYAN", "Menjaga ketahanan pangan & kedaulatan maritim Nusantara.", GOLD),
                    ("PEKERJA & UMKM", "Taat pajak, jujur & menguatkan ekonomi daerah.", ROSE),
                ]},
                "bullets": [
                    {"text": "Dokter, guru, petani, nelayan semuanya pelaku bela negara.", "cue": ["pelaku"]},
                    {"text": "Pengabdian profesional sesuai UU Bela Negara & Pasal 27 Ayat (3).", "cue": ["profesional"]},
                    {"text": "Prestasi jujur di tingkat dunia mengharumkan nama Indonesia.", "cue": ["mengharumkan"]},
                ],
                "tts": "Bela negara bukan berarti seluruh warga harus mengangkat senjata. Undang-undang menegaskan pengabdian sesuai profesi merupakan wujud sah pembelaan negara. Dokter dan perawat yang sigap merawat korban bencana sedang membela negara. Guru dan peneliti yang mencerdaskan anak bangsa serta merancang inovasi teknologi mandiri sedang membela negara. Petani dan nelayan yang menjaga ketahanan pangan nasional juga pelaku bela negara. Bahkan atlet, seniman, atau programmer muda yang berprestasi jujur di kancah dunia turut mengangkat martabat Indonesia.",
            },
            {
                "id": "p4_s11", "badge": "11 · AKSI PELAJAR", "title": "Bela Negara Siswa Kelas X",
                "subtitle": "Langkah konkret yang bisa dimulai hari ini",
                "visual": {"kind": "cards_grid", "title": "5 Wujud Nyata Bela Negara di Sekolah", "cards": [
                    ("Pendidikan Kewarganegaraan", "Tekun belajar, jujur saat ujian & menolak praktik nyontek.", GOLD),
                    ("Cinta Produk Negeri", "Mendukung UMKM lokal, budaya daerah & bahasa Indonesia.", EMERALD),
                    ("Disiplin & Taat Aturan", "Mematuhi tata tertib sekolah serta aman berlalu lintas.", SKY),
                    ("Anti Hoaks & Narkoba", "Berani menolak narkoba, perundungan & ujaran kebencian.", ROSE),
                ]},
                "bullets": [
                    {"text": "Kejujuran akademik melatih integritas calon pemimpin bangsa.", "cue": ["kejujuran"]},
                    {"text": "Menggunakan bahasa Indonesia yang baik menjaga persatuan.", "cue": ["bahasa"]},
                    {"text": "Aktif di Pramuka, PMR, Paskibra & kegiatan sosial sekolah.", "cue": ["Pramuka"]},
                ],
                "tts": "Lalu apa wujud bela negara yang paling nyata bagi siswa kelas sepuluh hari ini? Pertama, belajar dengan tekun dan menjaga kejujuran saat ujian — menolak mencontek adalah latihan integritas terbaik bagi masa depanmu. Kedua, mencintai dan memakai produk lokal serta melestarikan bahasa dan budaya Indonesia. Ketiga, disiplin mematuhi aturan sekolah dan keselamatan lalu lintas. Keempat, aktif dalam kegiatan positif seperti Pramuka, PMR, Paskibra, atau OSIS. Kelima, tegas menolak narkoba, perundungan, dan penyebaran informasi palsu.",
            },
            {
                "id": "p4_s12", "badge": "12 · RANGKUMAN & PENUTUP", "title": "Menjaga NKRI untuk Masa Depan",
                "subtitle": "Intisari Bab 4 Pendidikan Pancasila Kelas X",
                "visual": {"kind": "summary_checklist", "title": "Checklist Penguasaan Bab 4 PKN", "items": [
                    ("Hak = Kewajiban", "Seimbang di lingkungan sekolah, masyarakat & negara."),
                    ("Asas & UU 12/2006", "Ius sanguinis, ius soli, apatride, bipatride dipahami jelas."),
                    ("Pasal 27, 28 & 30", "Persamaan hukum, hak berorganisasi & Sishankamrata."),
                    ("Bela Negara Pelajar", "Jujur, disiplin, literasi digital & aktif mengabdi."),
                ]},
                "bullets": [
                    {"text": "NKRI adalah rumah bersama yang harus dijaga setiap generasi.", "cue": ["rumah bersama"]},
                    {"text": "Integrasi kuat lahir dari hukum adil & warga bertanggung jawab.", "cue": ["bertanggung jawab"]},
                    {"text": "Uji pemahamanmu lewat 6 game kuis Bab 4 di portal sekarang!", "cue": ["game kuis"]},
                ],
                "tts": "Sebagai penutup Bab empat, mari kita pegang empat inti pembelajaran: seimbangkan hak dan kewajiban di setiap lingkungan; kuasai asas kewarganegaraan ius sanguinis, ius soli, apatride, dan bipatride; pahami amanat Pasal dua puluh tujuh, dua puluh delapan, dan tiga puluh Undang-Undang Dasar seribu sembilan ratus empat puluh lima; serta wujudkan bela negara melalui kejujuran, disiplin, dan literasi digital setiap hari. NKRI adalah rumah besar kita bersama. Sekarang lanjutkan ke enam game kuis interaktif Bab empat di portal AntroGeoPKN sepuluh. Terima kasih sudah menyimak hingga akhir!",
            },
        ],
    },
]


def main() -> None:
    targets = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    results = []
    for cfg in VIDEOS:
        if targets and cfg["id"] not in targets:
            continue
        results.append(render_video(cfg))
    print(json.dumps(results, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
