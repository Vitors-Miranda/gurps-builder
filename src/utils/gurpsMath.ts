import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import type {
  CharacterDerivedStats,
  CharacterSheet,
  EncumbranceInfo,
  EquipmentDefinition,
  SelectedSkill,
  SelectedTrait,
  SkillAttribute,
  SkillDefinition,
  SkillDifficulty,
  TraitDefinition,
  WeaponDefinition,
} from '../types/gurps';

const DAMAGE_TABLE: Record<number, { thrust: string; swing: string }> = {
  1: { thrust: '1d-6', swing: '1d-5' },
  2: { thrust: '1d-6', swing: '1d-5' },
  3: { thrust: '1d-5', swing: '1d-4' },
  4: { thrust: '1d-5', swing: '1d-4' },
  5: { thrust: '1d-4', swing: '1d-3' },
  6: { thrust: '1d-4', swing: '1d-3' },
  7: { thrust: '1d-3', swing: '1d-2' },
  8: { thrust: '1d-3', swing: '1d-2' },
  9: { thrust: '1d-2', swing: '1d-1' },
  10: { thrust: '1d-2', swing: '1d' },
  11: { thrust: '1d-1', swing: '1d+1' },
  12: { thrust: '1d-1', swing: '1d+2' },
  13: { thrust: '1d', swing: '2d-1' },
  14: { thrust: '1d', swing: '2d' },
  15: { thrust: '1d+1', swing: '2d+1' },
  16: { thrust: '1d+1', swing: '2d+2' },
  17: { thrust: '1d+2', swing: '3d-1' },
  18: { thrust: '1d+2', swing: '3d' },
  19: { thrust: '2d-1', swing: '3d+1' },
  20: { thrust: '2d-1', swing: '3d+2' },
};

export function getDamageForST(st: number): { thrust: string; swing: string } {
  const clamped = Math.max(1, Math.round(st));
  if (clamped <= 20) {
    return DAMAGE_TABLE[clamped];
  }
  const extraSteps = Math.floor((clamped - 20) / 2);
  const base = DAMAGE_TABLE[20];
  return {
    thrust: `${base.thrust}+${extraSteps}`,
    swing: `${base.swing}+${extraSteps}`,
  };
}

export function getBasicLiftLbs(st: number): number {
  const raw = (st * st) / 5;
  return raw >= 10 ? Math.round(raw) : Math.round(raw * 10) / 10;
}

export function getBasicLiftKg(st: number): number {
  const lbs = (st * st) / 5;
  return Math.round(lbs * CAMPAIGN_CONFIG.LB_TO_KG * 10) / 10;
}

export function getEncumbranceInfo(carriedWeightKg: number, basicLiftKg: number): EncumbranceInfo {
  const bl = Math.max(0.1, basicLiftKg);
  const w = Math.max(0, carriedWeightKg);

  if (w <= bl * 1) {
    return {
      level: 0,
      label: 'Nenhuma',
      moveMultiplier: 1,
      dodgePenalty: 0,
      maxWeightKg: round1(bl * 1),
      isOverloaded: false,
    };
  }
  if (w <= bl * 2) {
    return {
      level: 1,
      label: 'Leve',
      moveMultiplier: 0.8,
      dodgePenalty: 1,
      maxWeightKg: round1(bl * 2),
      isOverloaded: false,
    };
  }
  if (w <= bl * 3) {
    return {
      level: 2,
      label: 'Média',
      moveMultiplier: 0.6,
      dodgePenalty: 2,
      maxWeightKg: round1(bl * 3),
      isOverloaded: false,
    };
  }
  if (w <= bl * 6) {
    return {
      level: 3,
      label: 'Pesada',
      moveMultiplier: 0.4,
      dodgePenalty: 3,
      maxWeightKg: round1(bl * 6),
      isOverloaded: false,
    };
  }
  if (w <= bl * 10) {
    return {
      level: 4,
      label: 'Muito Pesada',
      moveMultiplier: 0.2,
      dodgePenalty: 4,
      maxWeightKg: round1(bl * 10),
      isOverloaded: false,
    };
  }
  return {
    level: 5,
    label: 'Sobrecarga',
    moveMultiplier: 0,
    dodgePenalty: 5,
    maxWeightKg: round1(bl * 10),
    isOverloaded: true,
  };
}

export function calculateTraitCost(
  selected: SelectedTrait,
  definition: TraitDefinition | undefined
): number {
  if (!definition) return 0;
  if (definition.costType === 'variable') {
    return selected.customCost ?? definition.baseCost;
  }
  if (definition.costType === 'leveled') {
    const level = Math.max(1, Math.min(selected.level, definition.maxLevels || 99));
    return definition.baseCost + (level - 1) * definition.costPerLevel;
  }
  return definition.baseCost;
}

const DIFFICULTY_PENALTY: Record<SkillDifficulty, number> = {
  E: 0,
  A: -1,
  H: -2,
  VH: -3,
};

export function getSkillRelativeLevel(difficulty: SkillDifficulty, pointsInvested: number): number {
  const pts = Math.max(1, pointsInvested);
  let offset = 0;
  if (pts === 1) {
    offset = 0;
  } else if (pts === 2) {
    offset = 1;
  } else {
    offset = 2 + Math.floor((pts - 4) / 4);
  }
  return DIFFICULTY_PENALTY[difficulty] + offset;
}

export function getSkillBaseAttributeValue(
  attribute: SkillAttribute,
  sheet: CharacterSheet,
  derivedSecondary: { will: number; per: number }
): number {
  switch (attribute) {
    case 'ST':
      return sheet.attributes.st;
    case 'DX':
      return sheet.attributes.dx;
    case 'IQ':
      return sheet.attributes.iq;
    case 'HT':
      return sheet.attributes.ht;
    case 'Per':
      return derivedSecondary.per;
    case 'Will':
      return derivedSecondary.will;
  }
}

export function calculateSkillLevel(
  selected: SelectedSkill,
  definition: SkillDefinition | undefined,
  sheet: CharacterSheet,
  derivedSecondary: { will: number; per: number }
): { nh: number; relative: number; relativeLabel: string } {
  if (!definition) {
    return { nh: 10, relative: 0, relativeLabel: 'NH' };
  }
  const baseVal = getSkillBaseAttributeValue(definition.attribute, sheet, derivedSecondary);
  const relative = getSkillRelativeLevel(definition.difficulty, selected.pointsInvested);
  const nh = baseVal + relative;
  const sign = relative >= 0 ? `+${relative}` : `${relative}`;
  return {
    nh,
    relative,
    relativeLabel: `${definition.attribute}${sign}`,
  };
}

export function getNextSkillPoints(current: number): number {
  if (current < 1) return 1;
  if (current === 1) return 2;
  if (current === 2) return 4;
  return current + 4;
}

export function getPrevSkillPoints(current: number): number {
  if (current <= 1) return 1;
  if (current === 2) return 1;
  if (current <= 4) return 2;
  return current - 4;
}

export function calculateDerivedStats(
  sheet: CharacterSheet,
  catalogs: {
    advantagesMap: Map<string, TraitDefinition>;
    disadvantagesMap: Map<string, TraitDefinition>;
    skillsMap: Map<string, SkillDefinition>;
    weaponsMap: Map<string, WeaponDefinition>;
    equipmentMap: Map<string, EquipmentDefinition>;
  }
): CharacterDerivedStats {
  const { st, dx, iq, ht } = sheet.attributes;
  const adj = sheet.secondaryAdjustments;

  const stCost = (st - 10) * 10;
  const dxCost = (dx - 10) * 20;
  const iqCost = (iq - 10) * 20;
  const htCost = (ht - 10) * 10;
  const attributesTotal = stCost + dxCost + iqCost + htCost;

  const hp = Math.max(1, st + adj.hpOffset);
  const will = Math.max(1, iq + adj.willOffset);
  const per = Math.max(1, iq + adj.perOffset);
  const fp = Math.max(1, ht + adj.fpOffset);
  const baseBasicSpeed = (ht + dx) / 4;
  const basicSpeed = Math.max(0.25, baseBasicSpeed + adj.basicSpeedSteps * 0.25);
  const baseBasicMove = Math.floor(basicSpeed);
  const basicMove = Math.max(0, baseBasicMove + adj.basicMoveOffset);

  const hpCost = adj.hpOffset * 2;
  const willCost = adj.willOffset * 5;
  const perCost = adj.perOffset * 5;
  const fpCost = adj.fpOffset * 3;
  const basicSpeedCost = adj.basicSpeedSteps * 5;
  const basicMoveCost = adj.basicMoveOffset * 5;
  const secondaryTotal = hpCost + willCost + perCost + fpCost + basicSpeedCost + basicMoveCost;

  const advantagesCost = sheet.advantages.reduce((acc, item) => {
    return acc + calculateTraitCost(item, catalogs.advantagesMap.get(item.id));
  }, 0);

  let disadvantagesCost = 0;
  let quirksCost = 0;
  for (const item of sheet.disadvantages) {
    const def = catalogs.disadvantagesMap.get(item.id);
    const cost = calculateTraitCost(item, def);
    if (def?.category === 'Peculiaridade') {
      quirksCost += cost;
    } else {
      disadvantagesCost += cost;
    }
  }
  const totalNegativeTraitsCost = disadvantagesCost + quirksCost;

  const skillsCost = sheet.skills.reduce((acc, item) => {
    if (!catalogs.skillsMap.has(item.id)) return acc;
    return acc + Math.max(1, item.pointsInvested);
  }, 0);

  let carriedWeightKg = 0;
  let totalOwnedWeightKg = 0;
  let totalMoneySpent = 0;

  for (const inv of sheet.inventory) {
    const qty = Math.max(0, inv.quantity);
    if (qty === 0) continue;
    if (inv.source === 'weapon') {
      const w = catalogs.weaponsMap.get(inv.itemId);
      if (w) {
        totalMoneySpent += w.cost * qty;
        totalOwnedWeightKg += w.weightKg * qty;
        if (inv.equipped) {
          carriedWeightKg += w.weightKg * qty;
        }
      }
    } else {
      const e = catalogs.equipmentMap.get(inv.itemId);
      if (e) {
        totalMoneySpent += e.cost * qty;
        totalOwnedWeightKg += e.weightKg * qty;
        if (inv.equipped) {
          carriedWeightKg += e.weightKg * qty;
        }
      }
    }
  }

  carriedWeightKg = round2(carriedWeightKg);
  totalOwnedWeightKg = round2(totalOwnedWeightKg);
  totalMoneySpent = Math.round(totalMoneySpent * 100) / 100;

  const basicLiftLbs = getBasicLiftLbs(st);
  const basicLiftKg = getBasicLiftKg(st);
  const encumbrance = getEncumbranceInfo(carriedWeightKg, basicLiftKg);

  const currentMove = encumbrance.isOverloaded
    ? 0
    : basicMove > 0
      ? Math.max(1, Math.floor(basicMove * encumbrance.moveMultiplier))
      : 0;

  const hasCombatReflexes = sheet.advantages.some((a) => a.id === 'adv_reflexos_combate');
  const combatReflexesBonus = hasCombatReflexes ? 1 : 0;
  const baseDodge = Math.floor(basicSpeed) + 3;
  const currentDodge = encumbrance.isOverloaded
    ? 0
    : Math.max(1, baseDodge + combatReflexesBonus - encumbrance.dodgePenalty);

  const totalPointsSpent =
    attributesTotal + secondaryTotal + advantagesCost + totalNegativeTraitsCost + skillsCost;
  const remainingPoints = CAMPAIGN_CONFIG.MAX_POINTS - totalPointsSpent;

  const remainingMoney = CAMPAIGN_CONFIG.STARTING_MONEY - totalMoneySpent;

  return {
    attributeCosts: {
      st: stCost,
      dx: dxCost,
      iq: iqCost,
      ht: htCost,
      total: attributesTotal,
    },
    secondaryValues: {
      hp,
      will,
      per,
      fp,
      basicSpeed,
      basicMove,
    },
    secondaryCosts: {
      hp: hpCost,
      will: willCost,
      per: perCost,
      fp: fpCost,
      basicSpeed: basicSpeedCost,
      basicMove: basicMoveCost,
      total: secondaryTotal,
    },
    damage: getDamageForST(st),
    basicLiftLbs,
    basicLiftKg,
    encumbrance,
    currentMove,
    baseDodge,
    combatReflexesBonus,
    currentDodge,
    advantagesCost,
    disadvantagesCost: totalNegativeTraitsCost,
    quirksCost,
    skillsCost,
    totalPointsSpent,
    remainingPoints,
    disadvantageLimitExceeded: totalNegativeTraitsCost < CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS,
    quirkLimitExceeded: quirksCost < CAMPAIGN_CONFIG.MAX_QUIRK_POINTS,
    carriedWeightKg,
    totalOwnedWeightKg,
    totalMoneySpent,
    remainingMoney,
    budgetExceeded: remainingMoney < 0,
  };
}

export function createInitialCharacterSheet(): CharacterSheet {
  return {
    version: 1,
    avatarUrl: '',
    identity: {
      playerName: '',
      characterName: 'Novo Operativo',
      condition: 'Humano',
      gender: '',
      age: '',
      heightCm: '',
      weightKg: '',
      appearance: '',
      lore: '',
    },
    attributes: {
      st: 10,
      dx: 10,
      iq: 10,
      ht: 10,
    },
    secondaryAdjustments: {
      hpOffset: 0,
      willOffset: 0,
      perOffset: 0,
      fpOffset: 0,
      basicSpeedSteps: 0,
      basicMoveOffset: 0,
    },
    advantages: [],
    disadvantages: [],
    skills: [],
    primaryMeleeWeaponId: null,
    primaryRangedWeaponId: null,
    inventory: [],
  };
}

export function formatCurrency(value: number): string {
  return `${CAMPAIGN_CONFIG.CURRENCY_SYMBOL} ${value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

