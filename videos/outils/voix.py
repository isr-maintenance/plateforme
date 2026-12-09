#!/usr/bin/env python3
"""Usage : python3 outils/voix.py <id-video> [<id-video> …] > voix.json
Écrit le fichier à donner à la conversation qui fabrique les voix : {"<id>":[{"cle":"s01","voix":"…"}]}."""
import json,sys,os
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')
print(json.dumps({n:[{'cle':s['cle'],'voix':s['voix']} for s in json.load(open(f'{SRC}/{n}.json',encoding='utf8'))['segments']] for n in sys.argv[1:]},ensure_ascii=False,indent=1))
