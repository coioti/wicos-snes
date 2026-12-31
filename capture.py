from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':810})
 page.on('pageerror',lambda e:print(str(e)[:130]))
 arts=json.dumps(['data:image/png;base64,'+base64.b64encode(Path(str(n)+'.png').read_bytes()).decode() for n in range(1,6)])
 page.add_init_script('''window.api={remote:()=>{},cover:id=>window.demoArt[Number(id)]};window.demoArt='''+arts+''';window.mockGames=["Marés de Aurora","Neon Rally","Vale de Cristal","Orbital","Terra Rubra"].map((name,i)=>({id:String(i),name,checked:true,fav:i===0,info:{title:name,genre:["Aventura","Corrida","RPG","Ação","Plataforma"][i],players:1}}))''')
 page.goto(Path('index.html').resolve().as_uri())
 for i in ['library','settings','controls']:
  if i!='library':page.locator('#'+i).click(timeout=2000)
  page.wait_for_timeout(350);page.screenshot(path=i+'.png')
  page.keyboard.press('Escape')
