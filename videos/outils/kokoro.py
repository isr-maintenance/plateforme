#!/usr/bin/env python3
"""Fabrique les voix d'une vidéo dans la session même : Kokoro 1.0, voix ff_siwis, vitesse 1,0, WAV mono 24 kHz.
Même modèle et mêmes réglages que les voix des autres vidéos (durées identiques au millième de seconde).

Préparer une fois par session (paquets pip + fichiers du modèle publiés sur GitHub, environ 350 Mo) :
  pip install --break-system-packages kokoro-onnx soundfile
  mkdir -p /tmp/kokoro && cd /tmp/kokoro
  curl -sLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
  curl -sLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

Usage : python3 videos/outils/kokoro.py <id-video> <dossier-des-wav> [s03 s07 …]
  lit le champ « voix » de videos/src/<id>.json et écrit s01.wav, s02.wav… (seulement les clés données, si on en donne).
Puis : videos/outils/build.sh <id-video> <dossier-des-wav>"""
import sys,os,json
import soundfile as sf
from kokoro_onnx import Kokoro
M=os.environ.get('KOKORO_DIR','/tmp/kokoro')
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')
vid,out=sys.argv[1],sys.argv[2]; only=sys.argv[3:]
k=Kokoro(os.path.join(M,'kokoro-v1.0.onnx'),os.path.join(M,'voices-v1.0.bin'))
d=json.load(open(os.path.join(SRC,vid+'.json'),encoding='utf8')); os.makedirs(out,exist_ok=True)
for s in d['segments']:
    if only and s['cle'] not in only: continue
    # Mot lu à l'anglaise ? La phonétisation le signale par « (en) » : écris-le comme il se prononce (« niouton »).
    ph=k.tokenizer.phonemize(s['voix'],'fr-fr')
    if '(en)' in ph: print('  attention, lu à l’anglaise :',s['cle'],ph)
    a,sr=k.create(s['voix'],voice='ff_siwis',speed=1.0,lang='fr-fr')
    sf.write(os.path.join(out,s['cle']+'.wav'),a,sr,subtype='PCM_16')
    print(s['cle'],'%.2f s'%(len(a)/sr),'crête %.2f'%float(abs(a).max()))
