import subprocess, functools
@functools.lru_cache(None)
def tex(t,big=True): return subprocess.run(["node","-e","process.stdout.write(require('katex').renderToString(process.argv[1],{displayMode:process.argv[2]=='1'}))",t,"1" if big else "0"],cwd="/tmp/v",capture_output=True,text=True,check=True).stdout
def m(t): return tex(t,False)
def eq(t,s=0,fs=60,top=0): return f'<div data-s={s} style="font-size:{fs}px;margin:{top}px 0 0">{tex(t)}</div>'
def title(n,t,unit=1): return (True,f'<div><img src="file:///tmp/v/f/logo.webp" style="width:120px;height:120px;object-fit:contain;margin-bottom:40px;display:block"><p style="font-size:40px;margin:0 0 18px;color:#dbe7fb">Chapter {unit} · Section {n}</p><h1 style="font-size:116px;max-width:1600px">{t}</h1></div>')
def cards(items,h=300,fs=40): return '<div class=row>'+"".join(f'<div class=box style="flex:1;min-height:{h}px;font-size:{fs}px" data-s={s} data-on="{on}"><b>{t}</b><span class=m>{d}</span></div>' for s,t,d,on in items)+'</div>'
def rows(items): return "".join(f'<div class=box data-s={s} style="margin-bottom:22px;display:flex;align-items:center;min-height:120px;padding:24px 34px;gap:40px"><span style="flex:1">{l}</span><span class=ok style="flex:1.15" data-s={r}>{t}</span></div>' for s,l,t,r in items)
def li(items): return "".join(f'<div data-s={s} style="display:flex;gap:28px;margin-bottom:26px;font-size:44px;align-items:center"><span class=no style="margin:0;flex:none;width:64px;height:64px;font-size:32px">{i}</span><span>{t}</span></div>' for i,(s,t) in enumerate(items,1))
def note(s,t): return f'<p data-s={s} style="margin:50px 0 0;font-size:46px">{t}</p>'
def quote(t): return f'<h2 style="font-size:92px;max-width:1500px;color:#0f47a1">{t}</h2>'
def end(items,nxt): return '<h2 style="font-size:92px">Remember</h2>'+li(items)+f'<p data-s={len(items)} style="margin-top:60px;font-size:46px;color:#dbe7fb">Next: {nxt}</p>'
def code(t): return f'<pre style="background:#0a2f6e;color:#fff;border-radius:26px;padding:44px 50px;font:400 40px/1.5 monospace;margin:0">{t}</pre>'
