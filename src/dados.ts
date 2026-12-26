// Consultas usadas pelas páginas.
import { getCollection, type CollectionEntry } from 'astro:content';
export const PREVIA = import.meta.env.DEV || process.env.RASCUNHOS === '1';
export type Unidade = CollectionEntry<'unidades'>; export type Turma = CollectionEntry<'turmas'>;
const visivel = (e: { data: { rascunho: boolean } }) => PREVIA || !e.data.rascunho;

export const disciplinas = (await getCollection('disciplinas')).sort((a, b) => a.data.ordem - b.data.ordem);
export const unidades = (await getCollection('unidades', visivel)).sort((a, b) => a.data.ordem - b.data.ordem);
export const turmas = (await getCollection('turmas', visivel)).sort((a, b) => b.data.periodo.localeCompare(a.data.periodo));
export const unidadesDe = (material: string) => unidades.filter(u => u.id.startsWith(material + '/'));
// um material só aparece depois que tem alguma unidade publicada
export const materiais = (await getCollection('materiais')).filter(m => unidadesDe(m.id).length).sort((a, b) => a.id.localeCompare(b.id));
export const GRUPOS = ['Matemática Básica', 'Geometria e Álgebra', 'Cálculo', 'Métodos Matemáticos'];

export const disciplina = (id: string) => disciplinas.find(d => d.id === id)!;
export const material = (id: string) => materiais.find(m => m.id === id);
export const unidade = (id: string) => unidades.find(u => u.id === id);
export const nomeMaterial = (m: { data: { titulo: string, colecao?: string, volume?: string } }) => m.data.colecao ? `${m.data.colecao} ${m.data.volume ?? ''}`.trim() : m.data.titulo;
export const linkTurma = (t: Turma) => `/${t.data.disciplina.id}/${t.data.periodo.replace('.', '-')}-${t.data.turma.toLowerCase()}/`;
export const recursos = (u: Unidade) => [u.data.slides.length && 'slides', u.data.texto && 'texto', u.data.exercicios.length && 'exercícios', u.data.videos.length && 'vídeo'].filter(Boolean).join(', ');
export const dia = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
export const data = (d: Date) => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const semana = (d: Date) => d.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
