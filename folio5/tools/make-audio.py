"""Records every read-aloud line with the Piper "Lessac" voice and saves it as a small Opus clip.

  node tools/read-aloud-lines.js > /tmp/lines.tsv
  python3 tools/make-audio.py /tmp/lines.tsv path/to/en-us-lessac-medium.onnx
  python3 tools/make-audio.py --index        # rebuild audio/index.js from the clips on disk

Clips already on disk are skipped, so after adding lessons just run it again.
The voice model: https://github.com/rhasspy/piper/releases/tag/v0.0.2 (voice-en-us-lessac-medium.tar.gz).
"""
import os, subprocess, sys, warnings
from concurrent.futures import ThreadPoolExecutor

warnings.filterwarnings('ignore')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'audio')


def write_index():
    keys = []
    for d in sorted(os.listdir(OUT)):
        p = os.path.join(OUT, d)
        if os.path.isdir(p):
            keys += [f[:-4] for f in os.listdir(p) if f.endswith('.ogg')]
    keys.sort()
    with open(os.path.join(OUT, 'index.js'), 'w') as f:
        f.write('// Recorded read-aloud clips (made by tools/make-audio.py). Do not edit by hand.\n')
        f.write("window.FOLIO_AUDIO = { base: 'audio/', ext: '.ogg', keys: '%s' };\n" % ','.join(keys))
    print(len(keys), 'clips in audio/index.js')


def encode(pcm, rate, dest):
    tmp = dest + '.part'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-',
                    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,apad=pad_dur=0.12',
                    '-c:a', 'libopus', '-b:a', '20k', '-application', 'voip', '-ar', '24000', '-f', 'ogg', tmp],
                   input=pcm, check=True)
    os.replace(tmp, dest)


def main():
    if sys.argv[1:] == ['--index']:
        write_index(); return
    lines_file, model = sys.argv[1], sys.argv[2]
    from piper import PiperVoice, SynthesisConfig
    voice = PiperVoice.load(model)
    cfg = SynthesisConfig(length_scale=1.08, noise_scale=0.6, noise_w_scale=0.75)
    todo = []
    for line in open(lines_file, encoding='utf-8'):
        k, _, t = line.rstrip('\n').partition('\t')
        dest = os.path.join(OUT, k[:2], k + '.ogg')
        if t and not os.path.exists(dest):
            todo.append((k, t, dest))
    print(len(todo), 'clips to make', flush=True)
    pool = ThreadPoolExecutor(max_workers=1)
    jobs = []
    for i, (k, t, dest) in enumerate(todo):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        pcm, rate = b'', 22050
        for ch in voice.synthesize(t, cfg):
            pcm += ch.audio_int16_bytes; rate = ch.sample_rate
        jobs.append(pool.submit(encode, pcm, rate, dest))
        if i % 200 == 0:
            print(i, '/', len(todo), flush=True)
            if i % 1000 == 0 and i:
                write_index()
    for j in jobs:
        j.result()
    write_index()


if __name__ == '__main__':
    main()
