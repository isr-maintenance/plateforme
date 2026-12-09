#!/bin/bash
# Usage : outils/build.sh <id-video> <dossier-des-wav>
# Dessine la vidéo d'après src/<id>.json, cale les voix, normalise le son (−16 LUFS)
# et dépose videos/<id>/capsule.mp4 + durees.json. Le dossier des wav contient s01.wav, s02.wav…
set -e
id=$1; voix=$2
[ -n "$id" ] && [ -d "$voix" ] || { echo "Usage : outils/build.sh <id-video> <dossier-des-wav>"; exit 1; }
V="$(cd "$(dirname "$0")/.." && pwd)"; O="${TMPDIR:-/tmp}/videos-build/$id"
mkdir -p "$O"; cd "$V/src"
python3 render.py "$V/src/$id.json" "$O" "$voix" >/dev/null 2>"$O/erreurs.log" || { echo "ÉCHEC du rendu : voir $O/erreurs.log"; exit 1; }
ffmpeg -y -loglevel error -i "$O/voix.m4a" -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 128k "$O/voix_n.m4a"
ffmpeg -y -loglevel error -i "$O/muet.mp4" -i "$O/voix_n.m4a" -map 0:v -map 1:a -c:v copy -c:a copy -shortest -movflags +faststart "$O/capsule_n.tmp.mp4"
mv "$O/capsule_n.tmp.mp4" "$O/capsule_n.mp4"
mkdir -p "$V/$id"; cp "$O/capsule_n.mp4" "$V/$id/capsule.mp4"; cp "$O/durees.json" "$V/$id/durees.json"
python3 - "$V/$id/durees.json" <<'P'
import json,sys
t=round(sum(json.load(open(sys.argv[1])).values())); print('OK  durée %d min %02d  → à écrire dans capVideo : (%d min %02d)'%(t//60,t%60,t//60,t%60))
P
