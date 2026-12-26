# Site do Prof. João Alves

Site estático em Astro. O conteúdo fica em arquivos YAML; as páginas são geradas a partir deles.

```
src/content/disciplinas/   ementa, bibliografia, pré-requisitos, listas, materiais usados
src/content/materiais/     um arquivo por livro ou conjunto de slides
src/content/unidades/ag4/  um arquivo por capítulo: slides, exercícios, vídeos
src/content/turmas/        horário, avaliações e cronograma de cada turma
src/content.config.ts      o que cada arquivo pode conter
src/pages/, src/layouts/   as páginas; src/estilo.css, a aparência
public/arquivos/           os PDFs
public/arte/               logotipo, capas e padrões
ferramentas/publicar.py    leva os PDFs de algeom para cá
```

Guarde esta pasta fora do Google Drive: `node_modules` tem milhares de arquivos pequenos, que o Drive tentaria sincronizar.

## Usar

É preciso ter o Node 22 ou mais novo. Na primeira vez, `npm install`.

- `npm run previa` abre o site em http://localhost:4321, com os rascunhos.
- `npm run construir` gera o site definitivo em `dist/`, sem os rascunhos, e confere os links.

## Publicar uma unidade

```
python ferramentas/publicar.py GA elipse
```

Copia os PDFs já compilados, lê os títulos nos `.tex` e atualiza a data. O restante (resumo, vídeos, listas, pré-requisitos) se escreve no `.yaml` da unidade e é preservado.

## Regras

- `rascunho: true` esconde uma unidade ou turma do site definitivo.
- Um material só aparece quando tem ao menos uma unidade publicada.
- As aulas do cronograma citam unidades pelo nome (`ag4/elipse`). Se a unidade ainda não foi publicada, o link não aparece.
- Uma turma passa a "anterior" trocando `situacao: atual` por `encerrada`.
- Os livros não vão ao site: só slides, vídeos e listas.
- O domínio está em `astro.config.mjs`.
