#!/usr/bin/env python3
"""Synthesise the narration of a Short with Supertonic 3 (local, free) and check it with Whisper.

Usage:  python3 voice.py <piece>            reads <piece>/guion.json
        python3 voice.py <piece> --line id  redo only that line

guion.json:
  { "voz": 1, "velocidad": 1.08,
    "lineas": [ { "id": "gancho", "dice": "texto como se pronuncia", "muestra": "texto como se lee", "pausa": 0.5 }, ... ] }

  dice     lo que lee el TTS: escribe nombres en inglés como suenan ("Clod Cod", "Guit Jab", "open sors",
           "Doker", "Envidia") y los números en letras.
  muestra  lo que aparece en pantalla y en los subtítulos (ortografía normal).
  pausa    silencio después de la línea en segundos (0.32 por defecto, 0.5 tras el gancho).

Escribe <pieza>/voice/<id>.wav (una toma por línea) y <pieza>/voice/script.json para tools/voice.mjs de animate,
y al final transcribe cada toma con Whisper para que compares lo que se oye con lo que querías decir.
"""
import json, os, re, sys, unicodedata
import numpy as np, soundfile as sf, sherpa_onnx

H = os.environ.get("SHORTS_HOME", os.path.expanduser("~/.cache/repo-to-short"))
ST = f"{H}/models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/"
WH = f"{H}/models/sherpa-onnx-whisper-small/"

def tts_engine():
    m = sherpa_onnx.OfflineTtsSupertonicModelConfig(
        duration_predictor=ST + "duration_predictor.int8.onnx", text_encoder=ST + "text_encoder.int8.onnx",
        vector_estimator=ST + "vector_estimator.int8.onnx", vocoder=ST + "vocoder.int8.onnx",
        tts_json=ST + "tts.json", unicode_indexer=ST + "unicode_indexer.bin", voice_style=ST + "voice.bin")
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=m, num_threads=4)))

def speak(tts, text, sid, speed, lang):
    g = sherpa_onnx.GenerationConfig(); g.sid = sid; g.speed = speed; g.num_steps = 16; g.extra = {"lang": lang}
    r = tts.generate(text, g); a = np.array(r.samples, dtype=np.float32); sr = r.sample_rate
    i = np.where(np.abs(a) > 0.008)[0]; a = a[max(0, i[0] - int(.01 * sr)): i[-1] + int(.06 * sr)]
    return a / np.abs(a).max() * 0.89, sr

def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", s).split()

def main():
    piece = sys.argv[1]; flag = "--line" if "--line" in sys.argv else "--linea"
    only = sys.argv[sys.argv.index(flag) + 1] if flag in sys.argv else None
    g = json.load(open(os.path.join(piece, "guion.json"), encoding="utf-8"))
    os.makedirs(os.path.join(piece, "voice"), exist_ok=True)
    tts = tts_engine()
    for L in g["lineas"]:
        if only and L["id"] != only: continue
        a, sr = speak(tts, L["dice"], g.get("voz", 1), g.get("velocidad", 1.08), g.get("idioma", "es"))
        sf.write(os.path.join(piece, "voice", L["id"] + ".wav"), a, sr)
        print(f"{L['id']:<10} {len(a) / sr:5.2f} s  {L['muestra']}")
    script = {"lead": 0.35, "tail": g.get("cola", 2.6), "lines": [
        {"id": L["id"], "text": L["muestra"], "file": L["id"] + ".wav", "after": L.get("pausa", 0.5 if i == 0 else 0.32)}
        for i, L in enumerate(g["lineas"])]}
    json.dump(script, open(os.path.join(piece, "voice", "script.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    # comprobación: lo que entiende Whisper frente a lo que debía oírse
    import librosa
    r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=WH + "small-encoder.int8.onnx", decoder=WH + "small-decoder.int8.onnx",
                                                   tokens=WH + "small-tokens.txt", language=g.get("idioma", "es"), task="transcribe", num_threads=4)
    print("\nCheck (what Whisper hears):")
    for L in g["lineas"]:
        if only and L["id"] != only: continue
        a, sr = sf.read(os.path.join(piece, "voice", L["id"] + ".wav"), dtype="float32")
        s = r.create_stream(); s.accept_waveform(16000, librosa.resample(a, orig_sr=sr, target_sr=16000)); r.decode_stream(s)
        want, got = norm(L["muestra"]), norm(s.result.text)
        hit = sum(1 for w in want if w in got) / max(1, len(want))
        print(f"{'OK ' if hit >= 0.85 else 'MAL'} {hit:4.0%}  {L['id']:<10} {s.result.text.strip()}")
    print("\nIf a line says MAL (bad), rewrite its 'dice' the way it sounds and run: short.py <spec> voice <id>")

if __name__ == "__main__":
    main()
