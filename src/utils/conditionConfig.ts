import type { CharacterCondition } from '../types/gurps';

export interface ConditionOptionInfo {
  value: CharacterCondition;
  label: string;
  shortTag: string;
  description: string;
  aiVisualHint: string;
}

export const CHARACTER_CONDITIONS: ConditionOptionInfo[] = [
  {
    value: 'Humano',
    label: 'Humano',
    shortTag: 'Sem Mutação',
    description:
      'Indivíduo comum, sem alteração cristalina ou mutação lunar ativa.',
    aiVisualHint:
      'Aparência humana comum, sem formações cristalinas na pele.',
  },
  {
    value: 'Casca Lunar',
    label: 'Casca Lunar',
    shortTag: 'Alteração Cristalina',
    description:
      'Humano sensível à influência da Lua cujo corpo foi parcialmente tomado por formações cristalinas.',
    aiVisualHint:
      'Humano com veios e formações cristalinas azul-cianas emergindo parcialmente da pele e ombros/rosto.',
  },
  {
    value: 'Casulo',
    label: 'Casulo',
    shortTag: 'Forma Anômala Densa',
    description:
      'Acúmulo denso de cristais que se concentrou e reorganizou em uma nova forma consciente/anômala.',
    aiVisualHint:
      'Estrutura cristalina densa, facetada e anômala em tons azul-profundo, índigo e violeta prismático formando uma silhueta consciente.',
  },
];

export const CHARACTER_CONDITIONS_MAP = new Map<CharacterCondition, ConditionOptionInfo>(
  CHARACTER_CONDITIONS.map((c) => [c.value, c])
);

export function normalizeCondition(value: unknown): CharacterCondition {
  if (value === 'Casca Lunar' || value === 'Casulo' || value === 'Humano') {
    return value;
  }
  return 'Humano';
}
