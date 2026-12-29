"""Multi-Beat Synced Observatory Rendering Engine v2 for Geografi Kelas 10 SMA.

Reuses the approved edge-tts VO audio already cached in work/<id>/edge_parts/
and drives a dynamic 640x468 visual stage with smooth cross-fades between
real photos, bespoke textbook illustrations, and 37 precision PIL diagrams —
synced beat-by-beat to every concept spoken in the narration!
"""
from __future__ import annotations

import json
import math
import re
import subprocess
import time
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageEnhance, ImageOps

from geo_diagrams import render_diagram_panel
from geo_video_engine import (
    BG_DARK,
    CORAL,
    CYAN,
    EMERALD,
    F_BODY,
    F_BODY_B,
    F_H2,
    F_HERO,
    F_MONO_MD,
    F_MONO_SM,
    F_SM,
    F_SM_B,
    F_SUBHERO,
    F_TOP,
    FPS,
    GEO_ASSETS,
    GOLD,
    H,
    IVORY,
    MUTED,
    W,
    SubtitleStripCache,
    build_hd_cover,
    build_word_timings_simple,
    draw_wrapped,
    ease_io,
    get_duration_sec,
    kb_crop_box,
    loudnorm_two_pass,
    make_observatory_bg,
    prep_overscan_photo,
    rounded_mask,
    synth_chapter_vo,
)

GEN_ASSETS = Path(__file__).resolve().parent.parent / "assets_gen"
VX, VY, VW, VH = 38, 72, 640, 468


def _resolve_image_path(name: str) -> Path:
    if name.startswith("gen:"):
        return GEN_ASSETS / name[4:]
    p_gen = GEN_ASSETS / name
    if p_gen.exists():
        return p_gen
    return GEO_ASSETS / name


def _load_or_build_audio(cfg: dict[str, Any], work_dir: Path) -> tuple[Path, list[dict[str, Any]]]:
    """Reuse cached audio_final.wav + real WordBoundary timeline if complete; otherwise synthesize."""
    pd = work_dir / "edge_parts"
    scenes = cfg["scenes"]
    final_a = work_dir / "audio_final.wav"
    tl_json = work_dir / "timeline_words.json"
    all_cached = (
        final_a.exists()
        and final_a.stat().st_size > 100000
        and tl_json.exists()
        and all((pd / f"{s['id']}_48k.wav").exists() for s in scenes)
        and all((pd / f"{s['id']}_words.json").exists() for s in scenes)
    )
    if not all_cached:
        final_a, tl = synth_chapter_vo(scenes, work_dir)
        tl_json.write_text(json.dumps(tl, ensure_ascii=False, indent=2), encoding="utf-8")
        return final_a, tl
    tl = json.loads(tl_json.read_text(encoding="utf-8"))
    print(f"[AUDIO REUSE] {cfg['id']} -> {final_a.name} ({get_duration_sec(final_a):.2f}s, word_timings={sum(len(s.get('words', [])) for s in tl)})", flush=True)
    return final_a, tl


def _norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _find_cue_time(words: list[dict[str, Any]], cue: str | list[str], start_idx: int) -> tuple[float | None, int, str]:
    """Find earliest occurrence of cue phrase in words[start_idx:] and return (start_sec, next_idx, matched_text)."""
    if not words:
        return None, start_idx, ""
    cands = [cue] if isinstance(cue, str) else list(cue)
    norm_words = [_norm_tok(w.get("word", "")) for w in words]
    for cand in cands:
        tokens = [_norm_tok(t) for t in cand.split() if _norm_tok(t)]
        if not tokens:
            continue
        tlen = len(tokens)
        for i in range(start_idx, len(norm_words) - tlen + 1):
            if norm_words[i : i + tlen] == tokens:
                matched = " ".join(words[j]["word"] for j in range(i, i + tlen))
                return float(words[i]["start"]), i + 1, matched
    return None, start_idx, ""


def _compute_beat_windows(
    beats: list[dict[str, Any]],
    t_start: float,
    t_end: float,
    words: list[dict[str, Any]] | None = None,
    scene_id: str = "",
) -> list[tuple[float, float, int, dict[str, Any]]]:
    """Compute exact beat windows anchored to VO WordBoundary cue phrases.

    Falls back to proportional weights only for beats without a matching cue (with a warning).
    """
    n = len(beats)
    if n == 0:
        return []
    if n == 1:
        return [(t_start, t_end, 0, beats[0])]

    starts: list[float | None] = [None] * n
    starts[0] = t_start
    search_idx = 0
    matched_info: list[str] = ["(scene start)"]

    if words:
        for i in range(1, n):
            cue = beats[i].get("cue")
            if cue:
                ts, new_idx, mtxt = _find_cue_time(words, cue, search_idx)
                if ts is not None and t_start < ts < t_end:
                    # Keep strictly monotonic with at least 0.6s gap from previous resolved start
                    prev_known = max((s for s in starts[:i] if s is not None), default=t_start)
                    if ts >= prev_known + 0.6:
                        starts[i] = ts
                        search_idx = new_idx
                        matched_info.append(f"CUE '{mtxt}' @{ts:.2f}s")
                        continue
            print(f"[SYNC WARN] {scene_id} beat {i+1} ({beats[i].get('tag','')}) cue={cue!r} not matched — using weight fallback", flush=True)
            matched_info.append("(fallback)")
    else:
        print(f"[SYNC WARN] {scene_id} has no WordBoundary timings — using weight fallback", flush=True)
        matched_info.extend(["(no words)"] * (n - 1))

    # Fill any unresolved starts proportionally between nearest resolved anchors
    i = 0
    while i < n:
        if starts[i] is None:
            left = i - 1
            right = i + 1
            while right < n and starts[right] is None:
                right += 1
            t_left = starts[left] if starts[left] is not None else t_start
            t_right = starts[right] if (right < n and starts[right] is not None) else t_end
            sub_weights = [float(beats[k].get("w", 1.0)) for k in range(i, right)]
            tot_w = max(0.01, sum(sub_weights))
            span = max(0.5, t_right - t_left)
            cur = t_left
            for k, wt in zip(range(i, right), sub_weights):
                cur += span * (wt / tot_w)
                starts[k] = cur
            i = right
        else:
            i += 1

    out: list[tuple[float, float, int, dict[str, Any]]] = []
    for i in range(n):
        bs = float(starts[i]) if starts[i] is not None else t_start
        be = t_end if i == n - 1 else float(starts[i + 1])
        out.append((bs, be, i, beats[i]))
        print(f"  [BEAT] {scene_id} #{i+1}/{n} {bs:6.2f}s->{be:6.2f}s ({be-bs:4.1f}s) | {beats[i].get('tag','')} | {matched_info[i]}", flush=True)
    return out


def _draw_callout_pins(d: ImageDraw.ImageDraw, callouts: list[tuple[int, int, str]], bp: float) -> None:
    for ci, (xp, yp, lbl) in enumerate(callouts[:4]):
        if bp >= 0.08 + ci * 0.16:
            px = VX + int(VW * xp / 100.0)
            py = VY + int(VH * yp / 100.0)
            d.ellipse([px - 10, py - 10, px + 10, py + 10], outline=GOLD, width=2)
            d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=GOLD)
            lbb = d.textbbox((0, 0), lbl, font=F_SM_B)
            lw = lbb[2] - lbb[0]
            lx = max(VX + 10, min(VX + VW - lw - 16, px - lw // 2))
            ly = max(VY + 38, py - 34) if py > VY + 68 else py + 14
            d.rounded_rectangle([lx - 7, ly - 3, lx + lw + 7, ly + 22], radius=6, fill=(8, 14, 22), outline=GOLD, width=1)
            d.text((lx, ly), lbl, font=F_SM_B, fill=IVORY)


def render_chapter_video_v2(cfg: dict[str, Any], out_mp4: Path, out_cover: Path, work_dir: Path) -> dict[str, Any]:
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    accent = cfg["accent"]
    scenes = cfg["scenes"]

    audio_final, tl = _load_or_build_audio(cfg, work_dir)
    sub_chunks = build_word_timings_simple(tl, words_per_chunk=8)
    dur = get_duration_sec(audio_final)
    vo_end = tl[-1]["endSec"]
    close_start = max(vo_end + 0.15, dur - 1.50)
    total_frames = int(math.ceil(dur * FPS))

    cover_rgb = build_hd_cover(cfg)
    cover_rgb.save(out_cover, "PNG", optimize=True)

    base_bg_rgb = make_observatory_bg(accent).convert("RGB")
    v_mask = rounded_mask(VW, VH, r=14)

    # Preload overscanned photos & pre-render diagram panels
    photo_cache: dict[str, Image.Image] = {}
    diag_cache: dict[str, Image.Image] = {}
    for sc in scenes:
        if sc["type"] == "hero_intro" and sc.get("image"):
            key = f"HERO::{sc['image']}"
            if key not in photo_cache:
                photo_cache[key] = ImageEnhance.Brightness(prep_overscan_photo(_resolve_image_path(sc["image"]), W, H)).enhance(0.42)
        for b in sc.get("beats", []):
            if b["kind"] == "photo":
                key = b["src"]
                if key not in photo_cache:
                    photo_cache[key] = prep_overscan_photo(_resolve_image_path(key), VW, VH)
            elif b["kind"] == "diagram":
                key = b["src"]
                if key not in diag_cache:
                    diag_cache[key] = render_diagram_panel(key, accent, VW, VH)

    # Build scene windows + inner beat windows
    scene_windows = []
    for i, (sc, tinfo) in enumerate(zip(scenes, tl)):
        t_s = 0.0 if i == 0 else tinfo["startSec"]
        t_e = close_start if i == len(scenes) - 1 else tl[i + 1]["startSec"]
        b_wins = _compute_beat_windows(sc.get("beats", []), t_s, t_e, words=tinfo.get("words"), scene_id=sc["id"]) if sc.get("beats") else []
        scene_windows.append((t_s, t_e, i, sc, b_wins))

    n_total_beats = sum(len(x[4]) for x in scene_windows)
    print(f"[GEO V2] {cfg['id']} -> {dur:.2f}s ({total_frames} frames, {len(scenes)} scenes, {n_total_beats} visual beats)", flush=True)

    static_chrome: dict[tuple, Image.Image] = {}

    def _get_scene_chrome(sc_idx: int, sc: dict[str, Any], b_idx: int, n_beats: int, active_bullet: int, note: str, tag: str) -> Image.Image:
        ck = (sc_idx, b_idx, active_bullet, note, tag)
        if ck in static_chrome:
            return static_chrome[ck]
        fr = base_bg_rgb.copy()
        d = ImageDraw.Draw(fr)
        # Top header
        d.text((38, 18), f"{cfg['bab_label']}  ·  {cfg['short_name']}", font=F_TOP, fill=accent)
        rh = f"BAGIAN {sc_idx + 1:02d}/{len(scenes):02d}  ·  {sc.get('badge', '')}"
        rbb = d.textbbox((0, 0), rh, font=F_TOP)
        d.text((W - 38 - (rbb[2] - rbb[0]), 18), rh, font=F_TOP, fill=MUTED)

        # Beat indicator pill + 1-line note strip directly beneath viewport (y: 552..624)
        d.rounded_rectangle([VX, 552, VX + VW, 622], radius=10, fill=(14, 25, 38), outline=accent, width=1)
        # Dots on top right of note bar
        for di in range(n_beats):
            dx = VX + VW - 18 - (n_beats - 1 - di) * 18
            col = GOLD if di == b_idx else (accent if di < b_idx else (52, 70, 90))
            d.ellipse([dx - 5, 563, dx + 5, 573], fill=col)
        d.text((VX + 14, 559), f"VISUAL {b_idx + 1}/{n_beats}  ·  {tag.upper()}", font=F_SM_B, fill=GOLD)
        draw_wrapped(d, VX + 14, 582, note, F_SM, IVORY, max_w=VW - 28, line_gap=3, max_lines=2)

        # Right column teaching panel (x: 706..1242)
        rx, rw = 706, 536
        y_r = draw_wrapped(d, rx, 72, sc["title"], F_H2, IVORY, max_w=rw, line_gap=5, max_lines=2)
        if sc.get("subtitle"):
            y_r = draw_wrapped(d, rx, y_r + 3, sc["subtitle"], F_SM_B, accent, max_w=rw, line_gap=4, max_lines=2)
        d.line([(rx, y_r + 8), (rx + rw, y_r + 8)], fill=(accent[0] // 2, accent[1] // 2, accent[2] // 2), width=2)

        y_b = y_r + 20
        bullets = sc.get("bullets", [])
        for bi, btxt in enumerate(bullets):
            is_act = bi == active_bullet
            b_font = F_BODY_B if is_act else F_BODY
            # Measure exact wrapped height on a scratch draw before placing card
            y_end = draw_wrapped(ImageDraw.Draw(Image.new("RGB", (10, 10))), rx + 22, y_b, btxt, b_font, IVORY, max_w=rw - 24, line_gap=4, max_lines=4)
            if is_act:
                d.rounded_rectangle([rx - 10, y_b - 6, rx + rw + 6, y_end + 4], radius=8, fill=(22, 36, 52), outline=GOLD, width=1)
            dot_c = GOLD if is_act else (accent if bi < active_bullet else (76, 94, 114))
            txt_c = IVORY if is_act else ((206, 220, 234) if bi < active_bullet else MUTED)
            d.ellipse([rx + 2, y_b + 7, rx + 12, y_b + 17], fill=dot_c)
            y_b = draw_wrapped(d, rx + 22, y_b, btxt, b_font, txt_c, max_w=rw - 24, line_gap=4, max_lines=4) + 18

        # Bottom right context/formula box
        footer_txt = sc.get("indonesia") or sc.get("formula")
        footer_lbl = "KONTEKS INDONESIA" if sc.get("indonesia") else "RUMUS & KUNCI UJIAN"
        if footer_txt:
            d.rounded_rectangle([rx - 6, 540, rx + rw + 6, 622], radius=10, fill=(18, 30, 44), outline=GOLD, width=1)
            d.text((rx + 8, 548), footer_lbl, font=F_SM_B, fill=GOLD)
            draw_wrapped(d, rx + 8, 569, footer_txt, F_SM, IVORY, max_w=rw - 12, line_gap=3, max_lines=2)

        # Bottom subtitle backing bar
        d.rectangle([0, 636, W, H], fill=(6, 11, 17))
        static_chrome[ck] = fr
        return fr

    def _render_beat_visual(b: dict[str, Any], bp: float) -> Image.Image:
        if b["kind"] == "diagram":
            return diag_cache[b["src"]].copy()
        crop = kb_crop_box(photo_cache[b["src"]], VW, VH, bp, zoom_in=b.get("zoom_in", True))
        if b.get("callouts"):
            d = ImageDraw.Draw(crop)
            # Re-base callouts relative to (0, 0)
            for ci, (xp, yp, lbl) in enumerate(b["callouts"][:4]):
                if bp >= 0.05 + ci * 0.14:
                    px = int(VW * xp / 100.0)
                    py = int(VH * yp / 100.0)
                    d.ellipse([px - 10, py - 10, px + 10, py + 10], outline=GOLD, width=2)
                    d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=GOLD)
                    lbb = d.textbbox((0, 0), lbl, font=F_SM_B)
                    lw = lbb[2] - lbb[0]
                    lx = max(10, min(VW - lw - 16, px - lw // 2))
                    ly = max(40, py - 34) if py > 72 else py + 14
                    d.rounded_rectangle([lx - 6, ly - 3, lx + lw + 6, ly + 22], radius=6, fill=(8, 14, 22), outline=GOLD, width=1)
                    d.text((lx, ly), lbl, font=F_SM_B, fill=IVORY)
        # Subtle top tag pill on photo
        tag = b.get("tag", "")
        if tag:
            d = ImageDraw.Draw(crop)
            tbb = d.textbbox((0, 0), tag, font=F_SM_B)
            tw = tbb[2] - tbb[0]
            d.rounded_rectangle([12, 12, 26 + tw, 36], radius=6, fill=(8, 14, 22), outline=accent, width=1)
            d.text((19, 15), tag, font=F_SM_B, fill=GOLD)
        ImageDraw.Draw(crop).rounded_rectangle([1, 1, VW - 2, VH - 2], radius=14, outline=accent, width=2)
        return crop

    def _render_scene_frame(sc_idx: int, sc: dict[str, Any], t: float, t_s: float, t_e: float, b_wins: list, global_p: float) -> Image.Image:
        stype = sc["type"]
        p = (t - t_s) / max(0.1, t_e - t_s)

        if stype == "hero_intro":
            vis_b = sum(1 for bi in range(len(sc.get("bullets", []))) if p >= 0.08 + bi * 0.14)
            hk = ("hero_ov", sc_idx, vis_b)
            if hk not in static_chrome:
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
                static_chrome[hk] = hov
            bg_img = kb_crop_box(photo_cache[f"HERO::{sc['image']}"], W, H, p, zoom_in=True)
            bg_img.paste(static_chrome[hk], (0, 0), static_chrome[hk])
            ImageDraw.Draw(bg_img).rectangle([0, 0, int(W * global_p), 5], fill=accent)
            return bg_img

        if stype == "quiz_recap":
            revealed = p >= 0.56
            qk = ("quiz", sc_idx, revealed)
            if qk not in static_chrome:
                fr = base_bg_rgb.copy()
                d = ImageDraw.Draw(fr)
                d.text((38, 18), f"{cfg['bab_label']}  ·  {cfg['short_name']}", font=F_TOP, fill=accent)
                rh = f"BAGIAN {sc_idx + 1:02d}/{len(scenes):02d}  ·  {sc.get('badge', '')}"
                rbb = d.textbbox((0, 0), rh, font=F_TOP)
                d.text((W - 38 - (rbb[2] - rbb[0]), 18), rh, font=F_TOP, fill=MUTED)
                d.rounded_rectangle([54, 82, W - 54, 616], radius=18, fill=(14, 24, 36), outline=accent, width=2)
                d.text((88, 108), sc.get("kicker", "UJI PEMAHAMAN KELAS 10 SMA"), font=F_MONO_MD, fill=GOLD)
                yq = draw_wrapped(d, 88, 148, sc["question"], F_H2, IVORY, max_w=1100, line_gap=8, max_lines=3)
                yo = yq + 22
                for oi, opt in enumerate(sc["options"]):
                    is_ans = oi == sc["correct_idx"]
                    fc = (18, 68, 56) if (revealed and is_ans) else (22, 34, 48)
                    oc = EMERALD if (revealed and is_ans) else (76, 94, 114)
                    d.rounded_rectangle([88, yo, W - 88, yo + 58], radius=10, fill=fc, outline=oc, width=2)
                    lbl = f"{chr(65 + oi)}.  {opt}"
                    draw_wrapped(d, 108, yo + 14, lbl, F_BODY_B if (revealed and is_ans) else F_BODY, EMERALD if (revealed and is_ans) else IVORY, max_w=1050, max_lines=2)
                    yo += 70
                if revealed and sc.get("explanation"):
                    draw_wrapped(d, 88, min(yo + 8, 535), f"Pembahasan: {sc['explanation']}", F_BODY_B, GOLD, max_w=1100, line_gap=5, max_lines=3)
                d.rectangle([0, 636, W, H], fill=(6, 11, 17))
                static_chrome[qk] = fr
            out = static_chrome[qk].copy()
            ImageDraw.Draw(out).rectangle([0, 0, int(W * global_p), 5], fill=accent)
            return out

        # Multi-beat synced lesson scene ("synced_beats")
        b_idx = 0
        for wi, (bs, be, bi, bb) in enumerate(b_wins):
            if t >= bs:
                b_idx = wi
        bs, be, bi, beat = b_wins[b_idx]
        bp = min(1.0, max(0.0, (t - bs) / max(0.1, be - bs)))
        active_bullet = int(beat.get("bullet_idx", min(len(sc.get("bullets", [])) - 1, b_idx)))
        fr = _get_scene_chrome(sc_idx, sc, b_idx, len(b_wins), active_bullet, beat.get("note", ""), beat.get("tag", "")).copy()

        vis = _render_beat_visual(beat, bp)
        # Smooth 0.30s cross-fade from previous beat inside this scene
        if b_idx > 0 and (t - bs) < 0.30:
            prev_vis = _render_beat_visual(b_wins[b_idx - 1][3], 1.0)
            vis = Image.blend(prev_vis, vis, ease_io((t - bs) / 0.30))
        fr.paste(vis, (VX, VY), v_mask)
        ImageDraw.Draw(fr).rectangle([0, 0, int(W * global_p), 5], fill=accent)
        return fr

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
    t_r0 = time.time()
    for fi in range(total_frames):
        t = fi / FPS
        global_p = min(1.0, t / max(0.1, dur))
        if t >= close_start:
            cp = min(1.0, (t - close_start) / 0.30)
            if cp >= 0.99:
                out_rgb = cover_rgb
            else:
                ts, te, idx, sc, bw = scene_windows[-1]
                last_fr = _render_scene_frame(idx, sc, te, ts, te, bw, 1.0)
                out_rgb = Image.blend(last_fr, cover_rgb, ease_io(cp))
        else:
            while win_idx < len(scene_windows) - 1 and t >= scene_windows[win_idx][1]:
                win_idx += 1
            t_s, t_e, idx, sc, b_wins = scene_windows[win_idx]
            fr = _render_scene_frame(idx, sc, t, t_s, t_e, b_wins, global_p)
            if win_idx > 0 and (t - t_s) < 0.22:
                ps, pe, pidx, psc, pbw = scene_windows[win_idx - 1]
                pfr = _render_scene_frame(pidx, psc, pe - 0.01, ps, pe, pbw, global_p)
                fr = Image.blend(pfr, fr, ease_io((t - t_s) / 0.22))
            out_rgb = sub_cache.apply(fr, t)
        proc.stdin.write(out_rgb.tobytes())
        if fi > 0 and fi % 2500 == 0:
            el = time.time() - t_r0
            print(f"  [{cfg['id']}] {fi}/{total_frames} frames ({100*fi/total_frames:.0f}%) - {fi/el:.1f} fps", flush=True)

    proc.stdin.close()
    assert proc.wait() == 0

    p_info = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "default=noprint_wrappers=1", str(out_mp4)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    print(f"[DONE V2] {out_mp4.name} | {p_info.replace(chr(10), ' ')}", flush=True)
    return {"video": str(out_mp4), "cover": str(out_cover), "duration": round(dur, 2), "scenes": len(scenes), "beats": n_total_beats}
