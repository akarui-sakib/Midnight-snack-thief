import subprocess,time
server=subprocess.Popen(["node_modules/.bin/vite","--host","127.0.0.1","--port","5190"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.6)
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
p=b.new_page(viewport={'width':900,'height':550})
p.on('console',lambda x:print(x.text[:250]))
p.on('pageerror',lambda x:print('ERROR',x))
p.add_init_script('window.requestAnimationFrame=f=>window.renderOnce=f')
p.goto('http://127.0.0.1:5190')
p.wait_for_function('!!window.testGame',polling=100)
p.evaluate("""()=>{window.clipsPlayed=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){clipsPlayed.push(this.buffer.duration);return start.apply(this,args)}}""")
campaign=p.evaluate(open('tests/campaign.js').read())
print(campaign)
assert "★★★" in campaign[-1]
p.wait_for_function("clipsPlayed.filter(d=>d>.68 && d<.8).length>=8",polling=100,timeout=10000)
played=p.evaluate("clipsPlayed")
print("Audio cues",played)
assert sum(.68<d<.8 for d in played)==8 and sum(.28<d<.36 for d in played)==7
extra=p.evaluate(open("tests/checks.js").read())
print(extra)
assert extra[1]["hidden"] and extra[4]=="chase" and extra[6]<=0 and extra[-1]=="empty"
server.terminate()
