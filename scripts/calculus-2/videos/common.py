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

B,O,G,R,K="#0f47a1","#e0751a","#1f7a4d","#b3261e","#0c1d3a"
def plot(xr,yr,items,w=1680,h=620,ticks=(),yt=()):
    """SVG graph. items: (kind, data, colour, step, ...) with kind fn (f,a,b) · dots [(x,y)] · line [(x,y)] · fill [(x,y)] · text (x,y,words) · h y (dashed level line)."""
    X=lambda x:70+(w-110)*(x-xr[0])/(xr[1]-xr[0]); Y=lambda y:h-50-(h-80)*(y-yr[0])/(yr[1]-yr[0]); P=lambda q:" ".join(f"{X(a):.1f},{Y(b):.1f}" for a,b in q)
    o=f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="F" font-size="32" font-weight="700"><path d="M70,{Y(max(yr[0],0)):.1f} H{w-30} M{X(max(xr[0],0)):.1f},20 V{h-50}" stroke="#53657f" stroke-width="3" fill="none"/>'
    for t in ticks: o+=f'<text x="{X(t):.1f}" y="{Y(max(yr[0],0))+38:.1f}" text-anchor="middle" fill="#53657f" font-size="28">{t}</text>'
    for t in yt: o+=f'<text x="{X(max(xr[0],0))-12:.1f}" y="{Y(t)+10:.1f}" text-anchor="end" fill="#53657f" font-size="28">{t}</text>'
    for k,d,c,s in items:
        o+=f'<g data-s="{s}">'
        if k=="fn":
            f,a,b=d; q=[(a+(b-a)*i/300,f(a+(b-a)*i/300)) for i in range(301)]; q=[(x,y) for x,y in q if yr[0]-.02<=y<=yr[1]]; o+=f'<polyline points="{P(q)}" fill="none" stroke="{c}" stroke-width="6"/>'
        elif k=="line": o+=f'<polyline points="{P(d)}" fill="none" stroke="{c}" stroke-width="4"/>'
        elif k=="fill": o+=f'<polygon points="{P(d)}" fill="{c}" fill-opacity=".22" stroke="{c}" stroke-width="3"/>'
        elif k=="dots": o+="".join(f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="10" fill="{c}"/>' for a,b in d)
        elif k=="h": o+=f'<line x1="70" x2="{w-30}" y1="{Y(d):.1f}" y2="{Y(d):.1f}" stroke="{c}" stroke-width="5" stroke-dasharray="16 12"/>'
        elif k=="text": o+=f'<text x="{X(d[0]):.1f}" y="{Y(d[1]):.1f}" fill="{c}" font-size="38">{d[2]}</text>'
        o+='</g>'
    return o+'</svg>'
def h2(t,mb=36): return f'<h2 style="margin-bottom:{mb}px">{t}</h2>'
def good(s,t,top=36): return f'<p class=ok data-s={s} style="font-size:54px;margin:{top}px 0 0;text-align:center">{t}</p>'
def bad(s,t,top=36): return f'<p data-s={s} style="font-size:54px;margin:{top}px 0 0;text-align:center;color:#b3261e;font-weight:700">{t}</p>'
def say(s,t,fs=44,top=24): return f'<p class=m data-s={s} style="font-size:{fs}px;margin:{top}px 0 0;text-align:center">{t}</p>'
def remember(items): return h2("Remember",50)+li(list(enumerate(items)))
def turn(t,qs,fs=72): return h2("Your turn",40)+eq(t,0,fs)+'<div style="margin-top:50px">'+li([(i+1,q) for i,q in enumerate(qs)])+'</div>'
