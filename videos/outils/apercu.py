#!/usr/bin/env python3
"""Usage : python3 outils/apercu.py <id-video> [<id-video> …]
Dessine chaque scène « complètement apparue » en PNG (1280×720) dans <tmp>/videos-apercu/<id>/
et affiche les erreurs JavaScript éventuelles. À regarder AVANT de demander les voix."""
import asyncio,json,sys,os,tempfile
from playwright.async_api import async_playwright
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+os.path.abspath(SRC)+'/scene.html')
        for n in sys.argv[1:]:
            d=json.load(open(f'{SRC}/{n}.json',encoding='utf8')); out=os.path.join(tempfile.gettempdir(),'videos-apercu',n); os.makedirs(out,exist_ok=True)
            for i,s in enumerate(d['segments']):
                mx=await pg.evaluate('([i,d])=>window.draw(i,0,d)',[i,d])
                await pg.evaluate('([i,t,d])=>window.draw(i,t,d)',[i,mx+1.0,d])
                await pg.screenshot(path=f'{out}/{s["cle"]}.png')
            print('PNG dans',out)
        print('erreurs JS :',errs or 'aucune'); await b.close()
asyncio.run(main())
