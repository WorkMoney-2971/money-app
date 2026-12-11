# Builds ../index.html (the installable app) from source.html: adds home-screen app tags + offline worker, bumps sw.js cache.
# Run from the repo root:  python3 dev/build.py
import re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('dev/source.html',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
r('<title>บันทึกรายรับรายจ่าย</title>','''<title>บันทึกรายรับรายจ่าย</title>
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" type="image/png" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="รายรับรายจ่าย">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14181d" media="(prefers-color-scheme: dark)">''')
r('html,body{height:100%}','html,body{height:100%}\nhtml{touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}\nbutton,nav,.chip,.mi{-webkit-user-select:none;user-select:none}')
r('</script>\n</body>','</script>\n<script>if(\'serviceWorker\' in navigator&&(location.protocol===\'https:\'||location.hostname===\'localhost\'))addEventListener(\'load\',()=>navigator.serviceWorker.register(\'sw.js\').catch(()=>{}))</script>\n</body>')
open('index.html','w',encoding='utf-8').write(s)
sw=open('sw.js').read();n=int(re.search(r"ledger-v(\d+)",sw).group(1))+1
open('sw.js','w').write(re.sub(r"ledger-v\d+",f"ledger-v{n}",sw))
print('built, cache version',n)
