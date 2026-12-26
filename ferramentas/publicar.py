"""Leva para o site os PDFs de uma unidade de Álgebra & Geometria e atualiza os dados dela.

  python ferramentas/publicar.py GA elipse                  todos os slides do capítulo (elipse.pdf, elipse-*.pdf)
  python ferramentas/publicar.py GA elipse --texto          também o capítulo do livro
  python ferramentas/publicar.py GA elipse --rascunho       aparece só na prévia

Os títulos vêm dos próprios .tex. Listas, vídeos, resumo e pré-requisitos são escritos à mão no .yaml da unidade, e o script os preserva.
A pasta algeom é procurada em ALGEOM (variável de ambiente) ou em --algeom.
"""
import argparse, datetime, os, re, shutil, sys
from pathlib import Path
import yaml   # pip install pyyaml

SITE = Path(__file__).resolve().parent.parent
MATERIAL = {"LC": "ag1", "AB": "ag2", "GS": "ag3", "GA": "ag4"}
SIMB = {r"\mathbb{R}^n": "ℝⁿ", r"\mathbb{V}^n": "𝕍ⁿ", r"\mathbb{R}^2": "ℝ²", r"\mathbb{R}^3": "ℝ³", r"\mathbb{R}": "ℝ", "n": "n"}

def argumento(comando, texto):
    m = re.search(r"^[ \t]*\\" + comando + r"\{", texto, re.M)
    if not m: return None
    j, n = m.end(), 1
    while n and j < len(texto): n += {"{": 1, "}": -1}.get(texto[j], 0); j += 1
    t = texto[m.end():j-1]
    for a, b in SIMB.items(): t = t.replace(f"${a}$", b)
    return re.sub(r"\\emph\{(.*?)\}", r"\1", t).strip()

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("volume", choices=MATERIAL); p.add_argument("capitulo"); p.add_argument("--texto", action="store_true"); p.add_argument("--rascunho", action="store_true")
    p.add_argument("--algeom", default=os.environ.get("ALGEOM", str(Path.home()/"Documentos"/"Ensino"/"algeom")))
    a = p.parse_args(); vol = Path(a.algeom)/a.volume; mat = MATERIAL[a.volume]
    tex = vol/"capitulos"/f"{a.capitulo}.tex"
    if not tex.exists(): sys.exit(f"Não encontrei {tex}")
    # um arquivo pertence ao capítulo de nome mais longo que o prefixa (retas e retas-e-planos não se confundem)
    caps = sorted((c.stem for c in (vol/"capitulos").glob("*.tex")), key=len, reverse=True)
    dono = lambda s: next((c for c in caps if s == c or s.startswith(c + "-")), None)
    pdfs = [f for f in sorted((vol/"slides").glob("*.pdf")) if dono(f.stem) == a.capitulo]
    arq = SITE/"src"/"content"/"unidades"/mat/f"{a.capitulo}.yaml"; dest = SITE/"public"/"arquivos"/mat; 
    d = yaml.safe_load(arq.read_text(encoding="utf-8")) if arq.exists() else {}
    d["titulo"] = argumento("chapter", tex.read_text(encoding="utf-8")) or d.get("titulo") or sys.exit("O capítulo não tem título")
    d.setdefault("ordem", 10 * (1 + len(list(arq.parent.glob("*.yaml"))) if arq.parent.exists() else 10))
    if not pdfs and not a.texto: sys.exit("Nenhum PDF de slides. Compile-os antes.")
    dest.mkdir(parents=True, exist_ok=True); antigos = {s["arquivo"]: s for s in d.get("slides", [])}; novos = []
    for f in pdfs:
        fonte = f.with_suffix(".tex")
        if fonte.exists() and fonte.stat().st_mtime > f.stat().st_mtime: print(f"Atenção: {fonte.name} é mais novo que o PDF")
        shutil.copy2(f, dest/f.name); c = f"{mat}/{f.name}"
        novos.append({**antigos.get(c, {}), "titulo": (argumento("title", fonte.read_text(encoding="utf-8")) if fonte.exists() else None) or f.stem, "arquivo": c}); print("copiado:", c)
    if novos: d["slides"] = novos
    if a.texto:
        f = tex.with_suffix(".pdf")
        if not f.exists(): sys.exit(f"Compile antes {tex.name}")
        d["texto"] = f"{mat}/{a.capitulo}-texto.pdf"; shutil.copy2(f, dest/f"{a.capitulo}-texto.pdf"); print("copiado:", d["texto"])
    d["versao"] = datetime.date.today(); d["rascunho"] = a.rascunho
    arq.parent.mkdir(parents=True, exist_ok=True); arq.write_text(yaml.safe_dump(d, allow_unicode=True, sort_keys=False, width=1000), encoding="utf-8", newline="\n"); print("atualizado:", arq.relative_to(SITE))

if __name__ == "__main__": main()
