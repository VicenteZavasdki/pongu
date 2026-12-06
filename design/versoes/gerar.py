# Gera as três versões do topo. Correr: python3 gerar.py
from pathlib import Path

def simbolo(anel, olho, quadrado=False):
    perna = 0 if quadrado else 8
    return (f'<svg viewBox="0 0 120 120" class="simbolo" aria-hidden="true">'
            f'<circle cx="60" cy="60" r="44" fill="none" stroke="var({anel})" stroke-width="16"/>'
            + (f'<rect x="46" y="46" width="28" height="28" fill="var({olho})"/>' if quadrado else f'<circle cx="60" cy="60" r="14" fill="var({olho})"/>')
            + f'<rect x="16" y="60" width="16" height="56" rx="{perna}" fill="var({anel})"/></svg>')

COMUM = """
*{margin:0}
body{background:var(--color-paper);color:var(--color-ink);font-family:var(--font-body);font-size:var(--text-lg)}
.wrap{max-width:72rem;margin:0 auto;padding:0 24px}
.marca{display:inline-flex;align-items:center;gap:10px;font-family:var(--font-display);font-size:1.75rem;line-height:1;text-decoration:none;color:inherit}
.simbolo{width:1.1em;height:1.1em}
header .wrap{display:flex;justify-content:space-between;align-items:center;min-height:80px;gap:16px}
.hero{min-height:calc(100svh - 80px - 120px);display:flex;align-items:center;padding:40px 0}
h1{font-family:var(--font-display);overflow-wrap:break-word;min-width:0;max-width:12em}
.hero p{margin:24px 0 32px;max-width:26em}
.btn{display:inline-block;padding:16px 24px;font-weight:700;text-decoration:none;font-size:var(--text-md)}
.btn:focus-visible{outline:3px solid var(--color-focus);outline-offset:3px}
.cores{display:grid;grid-template-columns:repeat(4,1fr);min-height:120px}
"""

VERSOES = {
 'grid': dict(nome='A · Cartaz', fontes='family=Radio+Canada+Big:wght@700&family=Radio+Canada:wght@400;700',
   marca=simbolo('--color-accent','--color-mark', quadrado=True),
   cores=['--color-field','--color-mark','--color-ink','--color-paper-2'],
   css="""h1{font-weight:700;font-size:clamp(3rem,8vw,6.5rem);line-height:.98;letter-spacing:-.035em}
.btn{background:var(--color-ink);color:var(--color-paper)}
.hero{position:relative}
@media(min-width:900px){body{background:linear-gradient(90deg,var(--color-paper) 70%,var(--color-field) 70%)} h1,header{mix-blend-mode:normal} header .btn{background:var(--color-paper);color:var(--color-ink)} h1{max-width:8.5em}}
.cores{background:var(--color-paper)}"""),
 'halftone': dict(nome='B · Mercearia', fontes='family=Ultra&family=Chivo:wght@400;700',
   marca=simbolo('--color-accent','--color-ink'),
   cores=['--color-accent','--color-ink','--color-paper-2','--color-paper-3'],
   css="""header{border-bottom:3px solid var(--color-ink)}
h1{font-weight:400;font-size:clamp(2.5rem,6.5vw,5.25rem);line-height:1.08}
.btn{background:var(--color-accent);color:var(--color-accent-ink)}
.cores{border-top:3px solid var(--color-ink)}"""),
 'werkstatt': dict(nome='C · Oficina', fontes='family=Jost:wght@700&family=Karla:wght@400;700',
   marca=simbolo('--color-ink','--color-accent'),
   cores=['--color-accent','--color-mark','--color-signal','--color-ink'],
   css="""header{border-bottom:2px solid var(--color-ink)}
h1{font-weight:700;text-transform:uppercase;font-size:clamp(2.5rem,7vw,5.75rem);line-height:1.02}
.btn{background:var(--color-ink);color:var(--color-paper)}
.cores{border-top:3px solid var(--color-ink);gap:3px;background:var(--color-ink)}"""),
}

import re
for pasta, v in VERSOES.items():
    tokens = Path(pasta, 'tokens.css').read_text()
    cores = [c for c in v['cores'] if c + ':' in tokens]
    extras = [m for m in re.findall(r'(--color-[a-z0-9-]+):', tokens) if m not in cores and not m.endswith('-ink') and m not in ('--color-error','--color-success','--color-focus')]
    cores = (cores + extras)[:4]
    faixas = ''.join(f'<div style="background:var({c})"></div>' for c in cores)
    Path(pasta, 'index.html').write_text(f"""<!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pongu {v['nome']}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{v['fontes']}&display=swap">
<link rel="stylesheet" href="tokens.css"><style>{COMUM}{v['css']}</style></head><body>
<header><div class="wrap"><a class="marca" href="#">{v['marca']}pongu</a><a class="btn" href="#">Contacto</a></div></header>
<main class="hero"><div class="wrap" style="width:100%"><h1>O que mais lhe custa dinheiro ou sossego?</h1>
<p>Olhamos o seu negócio de fora e tratamos um problema de cada vez.</p><a class="btn" href="#">Marcar uma conversa</a></div></main>
<div class="cores" aria-label="Cores">{faixas}</div></body></html>
""")
