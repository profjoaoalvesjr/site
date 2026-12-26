// Esquema dos dados. Um arquivo que não o obedece, ou que cita algo inexistente, interrompe a publicação.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const yaml = (pasta: string) => glob({ pattern: '**/*.yaml', base: `./src/content/${pasta}` });
const arquivo = z.object({ titulo: z.string(), arquivo: z.string(), paginas: z.array(z.string()).default([]) });
const rascunho = z.boolean().default(false);   // true: só aparece na prévia

export const collections = {
  disciplinas: defineCollection({ loader: yaml('disciplinas'), schema: z.object({
    nome: z.string(), curto: z.string().optional(), grupo: z.enum(['Matemática Básica', 'Geometria e Álgebra', 'Cálculo', 'Métodos Matemáticos']), ordem: z.number(),
    codigo: z.string().optional(), horas: z.number().optional(), requer: z.array(reference('disciplinas')).default([]),
    ementa: z.string(), basica: z.array(z.string()).default([]), complementar: z.array(z.string()).default([]),
    materiais: z.array(reference('materiais')).default([]),   // o primeiro é o principal
    listas: z.array(arquivo).default([]),
  }) }),
  materiais: defineCollection({ loader: yaml('materiais'), schema: z.object({
    titulo: z.string(), colecao: z.string().optional(), volume: z.string().optional(), estado: z.enum(['atual', 'anterior']),
    descricao: z.string(),
  }) }),
  unidades: defineCollection({ loader: yaml('unidades'), schema: z.object({   // o nome da pasta é o do material
    titulo: z.string(), ordem: z.number(), versao: z.coerce.date(), resumo: z.string().optional(), requer: z.array(reference('unidades')).default([]),
    slides: z.array(arquivo).default([]), texto: z.string().optional(), exercicios: z.array(arquivo).default([]),
    videos: z.array(z.object({ titulo: z.string(), youtube: z.string() })).default([]), rascunho,
  }) }),
  turmas: defineCollection({ loader: yaml('turmas'), schema: z.object({
    disciplina: reference('disciplinas'), periodo: z.string().regex(/^\d{4}\.[12]$/), turma: z.string(), cursos: z.string(), horario: z.string(), sala: z.string().optional(),
    situacao: z.enum(['atual', 'encerrada']), aviso: z.string().optional(), avaliacao: z.string().optional(), plano: z.string().optional(),
    cronograma: z.array(z.object({ data: z.coerce.date(), assunto: z.string(), prova: z.boolean().default(false), unidades: z.array(reference('unidades')).default([]) })).default([]), rascunho,
  }) }),
};
