# Narrated lesson video: each scene is HTML whose parts appear step by step with the voice. python3 video.py [stills]
import sys, os, re, subprocess, json
import importlib; L=importlib.import_module(sys.argv[1]); SCENES,NAME,OUT=L.SCENES,L.NAME,L.OUT
W="/tmp/v/work_"+sys.argv[1]; os.makedirs(W,exist_ok=True); STILL=len(sys.argv)>2
CSS="""@font-face{font-family:F;font-weight:400;src:url(file:///tmp/v/f/figtree-latin-400-normal.woff2)}@font-face{font-family:F;font-weight:600;src:url(file:///tmp/v/f/figtree-latin-600-normal.woff2)}@font-face{font-family:F;font-weight:700;src:url(file:///tmp/v/f/figtree-latin-700-normal.woff2)}@font-face{font-family:B;font-weight:800;src:url(file:///tmp/v/f/bricolage-grotesque-latin-800-normal.woff2)}
*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;background:#f4f7fc;color:#0c1d3a;font:400 40px/1.4 F,sans-serif;overflow:hidden;position:relative}h1,h2{font-family:B;font-weight:800;line-height:1.08;margin:0}h2{font-size:76px;margin-bottom:56px}
.p{position:absolute;inset:90px 120px 110px;display:flex;flex-direction:column;justify-content:center}.dark .no{background:#fff;color:#0a2f6e}.dark{background:linear-gradient(135deg,#0f47a1,#0a2f6e 55%,#071b36);color:#fff}.foot{position:absolute;left:120px;right:120px;bottom:38px;display:flex;justify-content:space-between;font-size:26px;color:#53657f}.dark .foot{color:#b9cdf0}
.row{display:flex;gap:28px}.box{background:#fff;border:3px solid #c9d8ef;border-radius:26px;padding:34px 32px}.box b{display:block;font-size:42px;line-height:1.2;margin-bottom:10px}.m{color:#53657f}.no{display:grid;place-items:center;width:74px;height:74px;border-radius:50%;background:#0f47a1;color:#fff;font:800 38px B;margin-bottom:22px}
.on{border-color:#0f47a1!important;background:#e3ecfb}.row>.box:nth-child(1){border-top:16px solid #0f47a1}.row>.box:nth-child(1) .no{background:#0f47a1}.row>.box:nth-child(1).on{border-color:#0f47a1!important;background:#e3ecfb}.row>.box:nth-child(2){border-top:16px solid #0f8a7e}.row>.box:nth-child(2) .no{background:#0f8a7e}.row>.box:nth-child(2).on{border-color:#0f8a7e!important;background:#dcf5f1}.row>.box:nth-child(3){border-top:16px solid #d9480f}.row>.box:nth-child(3) .no{background:#d9480f}.row>.box:nth-child(3).on{border-color:#d9480f!important;background:#ffe9dd}.row>.box:nth-child(4){border-top:16px solid #6f42c1}.row>.box:nth-child(4) .no{background:#6f42c1}.row>.box:nth-child(4).on{border-color:#6f42c1!important;background:#efe7fb}.row>.box:nth-child(5){border-top:16px solid #b7791f}.row>.box:nth-child(5) .no{background:#b7791f}.row>.box:nth-child(5).on{border-color:#b7791f!important;background:#fdf0d0}.ok{color:#1f7a4d;font-weight:700}[data-s]{visibility:hidden}"""
from playwright.sync_api import sync_playwright
def stills():
    out=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--allow-file-access-from-files"]); g=b.new_page(viewport={"width":1920,"height":1080})
        for i,(dark,html,steps) in enumerate(SCENES):
            open(f"{W}/s.html","w").write(f"<meta charset=utf-8><style>{CSS}</style><body class='{'dark' if dark else ''}'><div class=p>{html}</div><div class=foot><span>Satya Academy · Advanced Power BI</span><span>{NAME}</span></div>"); g.goto(f"file://{W}/s.html"); g.wait_for_timeout(150)
            for k in range(len(steps)):
                over=g.evaluate("""k=>{document.querySelectorAll('[data-s]').forEach(e=>e.style.visibility=+e.dataset.s<=k?'visible':'hidden');document.querySelectorAll('[data-on]').forEach(e=>e.classList.toggle('on',e.dataset.on.split(',').includes(''+k)));const P=document.querySelector('.p').getBoundingClientRect();return [...document.querySelectorAll('.p *')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>P.bottom+2||r.right>P.right+2}).length}""",k)
                if over: print("OVERFLOW",i,k)
                g.screenshot(path=f"{W}/{i}_{k}.png")
            out.append(len(steps))
    return out
SAY=[(r"\bDAX\b","dacks"),(r"\.pbix","dot P B I X"),(r"\bPBIX\b","P B I X"),(r"\bPBIP\b","P B I P"),(r"\bKPI\b","K P I"),(r"\bKPIs\b","K P eyes"),(r"\bGST\b","G S T"),(r"DirectQuery","Direct Query"),(r"VertiPaq","Verti Pack"),(r"OneLake","One Lake"),(r"\bSQL\b","sequel"),(r"\bBI\b","B I"),(r"\bIT manager","I T manager")]
def main():
    stills()
    if STILL: return
    import numpy as np, soundfile as sf; from kokoro_onnx import Kokoro
    k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin"); R=24000; t=0; srt=[]; track=[]; parts=[]
    for i,(_,_,steps) in enumerate(SCENES):
        durs=[]
        for j,s in enumerate(steps):
            text,pause=(s if isinstance(s,tuple) else (s,.45)); say=text
            for a,b in SAY: say=re.sub(a,b,say)
            a,_=k.create(say,voice="am_michael",speed=1.0,lang="en-us"); lead=.45 if j==0 else .1; tail=pause+(.5 if j==len(steps)-1 else 0)
            n=round((lead+len(a)/R+tail)*30); full=np.zeros(int(n*R/30),dtype="float32"); at=int(lead*R); full[at:at+len(a)]=a[:len(full)-at]; track.append(full); durs.append(n/30)
            sents=re.split(r"(?<=[.?!:]) ",text); tot=sum(map(len,sents)); c=t+lead
            for q in sents: d=len(a)/R*len(q)/tot; srt.append((c,c+d,q)); c+=d
            t+=n/30
        # one file per scene; a new step fades in over 0.35 s; the scene starts and ends with a short fade
        inp=[]; f=[]; tot=sum(durs)
        for j,d in enumerate(durs):
            inp+=["-framerate","30","-i",f"{W}/{i}_{j}.png"]; f.append(f"[{j}]format=yuv420p,loop=-1:1,trim=duration={d+(.35 if j<len(durs)-1 else 0):.4f},setpts=PTS-STARTPTS,fps=30[v{j}]")
        last="v0"; off=0
        for j in range(1,len(durs)): off+=durs[j-1]; f.append(f"[{last}][v{j}]xfade=transition=fade:duration=0.35:offset={off:.4f}[x{j}]"); last=f"x{j}"
        f.append(f"[{last}]fade=in:0:8,fade=out:st={tot-.27:.3f}:d=0.27[o]"); out=f"{W}/scene{i}.mp4"
        subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(f),"-map","[o]","-frames:v",str(round(tot*30)),"-c:v","libx264","-crf","18","-preset","veryfast","-pix_fmt","yuv420p","-r","30",out+".tmp.mp4"],check=True); os.rename(out+".tmp.mp4",out); parts.append(out); print(i,round(tot,1),flush=True)
    sf.write(f"{W}/v.wav",np.concatenate(track),R); open(f"{W}/l.txt","w").write("".join(f"file '{p}'\n" for p in parts))
    o="/home/claude/videos/"+OUT; subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{W}/l.txt","-i",f"{W}/v.wav","-map","0:v","-map","1:a","-c:v","copy","-af","loudnorm=I=-16:TP=-1.5","-ar","48000","-c:a","aac","-b:a","160k","-movflags","+faststart",o+".mp4"],check=True)
    ts=lambda x:f"{int(x//3600):02}:{int(x//60%60):02}:{int(x%60):02},{int(x*1000%1000):03}"
    open(o+".srt","w").write("\n".join(f"{n}\n{ts(a)} --> {ts(b)}\n{q}\n" for n,(a,b,q) in enumerate(srt,1))); print("total",t)
main()
