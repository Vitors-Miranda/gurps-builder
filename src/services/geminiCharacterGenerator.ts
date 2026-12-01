import { CATALOGS } from '../data/catalog';
import type {
  CharacterSheet,
  InventoryItem,
  SelectedSkill,
  SelectedTrait,
} from '../types/gurps';
import { createInitialCharacterSheet } from '../utils/gurpsMath';

export const MAX_AI_PROMPT_LENGTH = 1500;

const CONGESTION_FRIENDLY_MESSAGE =
  'Os servidores de I.A. estão congestionados no momento. Aguarde alguns segundos e clique em Gerar Ficha novamente.';

export interface AiGenerationInput {
  playerName: string;
  characterName: string;
  prompt: string;
}

interface RawAiCharacterPayload {
  nome?: unknown;
  sexo?: unknown;
  idade?: unknown;
  altura?: unknown;
  peso?: unknown;
  aparencia?: unknown;
  lore?: unknown;
  atributos?: {
    ST?: unknown;
    DX?: unknown;
    IQ?: unknown;
    HT?: unknown;
    st?: unknown;
    dx?: unknown;
    iq?: unknown;
    ht?: unknown;
  };
  vantagens?: unknown;
  desvantagens?: unknown;
  pericias?: unknown;
  armaCorpoACorpoId?: unknown;
  armaDistanciaId?: unknown;
  equipamentos?: unknown;
}

interface GenerateApiResponse {
  character?: RawAiCharacterPayload;
  error?: string;
}

function clampAttr(val: unknown): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return 10;
  return Math.max(5, Math.min(20, Math.round(num)));
}

function normalizeSkillPoints(val: unknown): number {
  const allowed = [1, 2, 4, 8];
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num) || num <= 1) return 1;
  return allowed.reduce((prev, curr) =>
    Math.abs(curr - num) < Math.abs(prev - num) ? curr : prev
  );
}

function toCleanString(val: unknown, fallback = ''): string {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return fallback;
}

function mapAiPayloadToSheet(
  raw: RawAiCharacterPayload,
  playerName: string,
  requestedCharName: string
): CharacterSheet {
  const base = createInitialCharacterSheet();

  const resolvedName =
    requestedCharName.trim() || toCleanString(raw.nome) || 'Operativo Gerado';

  const advantages: SelectedTrait[] = [];
  const seenAdv = new Set<string>();
  if (Array.isArray(raw.vantagens)) {
    for (const item of raw.vantagens) {
      const id = typeof item === 'string' ? item.trim() : '';
      if (id && !seenAdv.has(id) && CATALOGS.advantagesMap.has(id)) {
        seenAdv.add(id);
        advantages.push({ id, level: 1, customNote: '' });
      }
    }
  }

  const disadvantages: SelectedTrait[] = [];
  const seenDis = new Set<string>();
  if (Array.isArray(raw.desvantagens)) {
    for (const item of raw.desvantagens) {
      const id = typeof item === 'string' ? item.trim() : '';
      if (id && !seenDis.has(id) && CATALOGS.disadvantagesMap.has(id)) {
        seenDis.add(id);
        disadvantages.push({ id, level: 1, customNote: '' });
      }
    }
  }

  const skills: SelectedSkill[] = [];
  const seenSkills = new Set<string>();
  if (Array.isArray(raw.pericias)) {
    for (const entry of raw.pericias) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as { id?: unknown; pontos?: unknown; pointsInvested?: unknown };
      const id = typeof rec.id === 'string' ? rec.id.trim() : '';
      if (id && !seenSkills.has(id) && CATALOGS.skillsMap.has(id)) {
        seenSkills.add(id);
        skills.push({
          id,
          pointsInvested: normalizeSkillPoints(rec.pontos ?? rec.pointsInvested),
        });
      }
    }
  }

  const rawMeleeId =
    typeof raw.armaCorpoACorpoId === 'string' ? raw.armaCorpoACorpoId.trim() : null;
  const primaryMeleeWeaponId =
    rawMeleeId && CATALOGS.weaponsMap.get(rawMeleeId)?.type === 'melee'
      ? rawMeleeId
      : null;

  const rawRangedId =
    typeof raw.armaDistanciaId === 'string' ? raw.armaDistanciaId.trim() : null;
  const primaryRangedWeaponId =
    rawRangedId && CATALOGS.weaponsMap.get(rawRangedId)?.type === 'ranged'
      ? rawRangedId
      : null;

  const inventoryMap = new Map<string, InventoryItem>();
  const addInventory = (source: 'weapon' | 'equipment', itemId: string) => {
    const key = `${source}:${itemId}`;
    const existing = inventoryMap.get(key);
    if (existing) {
      existing.quantity += 1;
    } else {
      inventoryMap.set(key, {
        source,
        itemId,
        quantity: 1,
        equipped: true,
      });
    }
  };

  if (primaryMeleeWeaponId) addInventory('weapon', primaryMeleeWeaponId);
  if (primaryRangedWeaponId) addInventory('weapon', primaryRangedWeaponId);

  if (Array.isArray(raw.equipamentos)) {
    for (const item of raw.equipamentos) {
      const id = typeof item === 'string' ? item.trim() : '';
      if (!id) continue;
      if (CATALOGS.equipmentMap.has(id)) {
        addInventory('equipment', id);
      } else if (CATALOGS.weaponsMap.has(id)) {
        addInventory('weapon', id);
      }
    }
  }

  return {
    ...base,
    identity: {
      playerName: playerName.trim(),
      characterName: resolvedName,
      gender: toCleanString(raw.sexo),
      age: toCleanString(raw.idade),
      heightCm: toCleanString(raw.altura).replace(/[^\d.,]/g, ''),
      weightKg: toCleanString(raw.peso).replace(/[^\d.,]/g, ''),
      appearance: toCleanString(raw.aparencia),
      lore: toCleanString(raw.lore),
    },
    attributes: {
      st: clampAttr(raw.atributos?.ST ?? raw.atributos?.st),
      dx: clampAttr(raw.atributos?.DX ?? raw.atributos?.dx),
      iq: clampAttr(raw.atributos?.IQ ?? raw.atributos?.iq),
      ht: clampAttr(raw.atributos?.HT ?? raw.atributos?.ht),
    },
    advantages,
    disadvantages,
    skills,
    primaryMeleeWeaponId,
    primaryRangedWeaponId,
    inventory: Array.from(inventoryMap.values()),
  };
}

export async function generateCharacterWithGemini(
  input: AiGenerationInput
): Promise<CharacterSheet> {
  const prompt = input.prompt.trim();
  if (!prompt) {
    throw new Error('Descreva o conceito do personagem antes de gerar a ficha.');
  }
  if (prompt.length > MAX_AI_PROMPT_LENGTH) {
    throw new Error(
      `A descrição deve ter no máximo ${MAX_AI_PROMPT_LENGTH} caracteres.`
    );
  }

  let response: Response;
  try {
    response = await fetch('/api/generate-character', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        characterName: input.characterName.trim(),
        prompt,
      }),
    });
  } catch {
    throw new Error(CONGESTION_FRIENDLY_MESSAGE);
  }

  const body = (await response.json().catch(() => null)) as GenerateApiResponse | null;

  if (!response.ok) {
    if (response.status >= 500 && !body?.error) {
      throw new Error(CONGESTION_FRIENDLY_MESSAGE);
    }
    throw new Error(
      body?.error || CONGESTION_FRIENDLY_MESSAGE
    );
  }

  if (!body?.character) {
    throw new Error('Resposta inválida ao gerar ficha. Tente novamente.');
  }

  return mapAiPayloadToSheet(body.character, input.playerName, input.characterName);
}
