# Typewriter Reveal — Anime.js animation

A sentence appears one character at a time. It is a complete single-file HTML demo built on Anime.js 3.2.2 (MIT), ready to open in a browser or drop into a page.

```html
<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><style>html,body{margin:0;height:100%;display:flex;align-items:center;justify-content:center;

background:#0d0d0f;overflow:hidden;font-family:system-ui,-apple-system,'PingFang SC',sans-serif;color:#f5f5f5}

.wrap{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;max-width:92%}

.box{width:74px;height:74px;border-radius:18px;background:linear-gradient(135deg,#e5a34a,#c88038)}

.blue{background:linear-gradient(135deg,#60a5fa,#3b6ef5)}

.dim{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16)}

.tip{position:fixed;left:0;right:0;bottom:10px;text-align:center;font-size:11px;color:#6a707a;letter-spacing:.04em}

@media(prefers-color-scheme:light){html,body{background:#f6f7f8;color:#272b33}.dim{background:rgba(0,0,0,.05);border-color:rgba(0,0,0,.1)}}

</style><style>body{width:100%}</style></head><body><div class='wrap'><div id='tw' style='font-size:26px;font-weight:700;letter-spacing:.02em'></div></div><script src="https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.min.js"></script><script>var txt='Anime.js Motion made simple.';document.getElementById('tw').innerHTML=txt.split('').map(function(c){return '<span style="opacity:0;display:inline-block">'+(c===' '?'&nbsp;':c)+'</span>'}).join('');anime({targets:'#tw span',opacity:[0,1],translateY:[12,0],duration:420,delay:anime.stagger(110),easing:'easeOutQuad',loop:true,direction:'alternate',endDelay:900});</script></body></html>
```

## Notes

- Anime.js loads from jsDelivr; pin the same version (3.2.2) if you self-host it.
- The page follows the system light or dark theme through `prefers-color-scheme`.
- Adjust timing in the `anime({ ... })` call: `duration`, `easing`, and `delay` drive the feel.