export type TraitCostType = 'fixed' | 'leveled' | 'variable';

export interface TraitDefinition {
  id: string;
  name: string;
  category: string;
  costType: TraitCostType;
  baseCost: number;
  costPerLevel: number;
  maxLevels: number;
  description: string;
}

export interface SelectedTrait {
  id: string;
  level: number;
  customNote?: string;
  customCost?: number;
}

export type SkillAttribute = 'ST' | 'DX' | 'IQ' | 'HT' | 'Per' | 'Will';
export type SkillDifficulty = 'E' | 'A' | 'H' | 'VH';

export interface SkillDefinition {
  id: string;
  name: string;
  category: string;
  attribute: SkillAttribute;
  difficulty: SkillDifficulty;
  default: string;
  description: string;
}

export interface SelectedSkill {
  id: string;
  pointsInvested: number;
}

export type WeaponType = 'melee' | 'ranged';

export interface WeaponDefinition {
  id: string;
  name: string;
  type: WeaponType;
  damage: string;
  reach: string | null;
  parry: string | null;
  accuracy: number | null;
  range: string | null;
  rof: string | null;
  shots: string | null;
  minST: number;
  bulk: number | null;
  cost: number;
  weightKg: number;
  notes: string;
}

export type EquipmentCategory =
  | 'Proteção'
  | 'Vestuário'
  | 'Recipientes'
  | 'Eletrônicos'
  | 'Ferramentas'
  | 'Médico'
  | 'Sobrevivência'
  | 'Munição';

export interface EquipmentDefinition {
  id: string;
  name: string;
  category: EquipmentCategory;
  dr: string | null;
  location: string | null;
  cost: number;
  weightKg: number;
  description: string;
}

export interface InventoryItem {
  itemId: string;
  source: 'weapon' | 'equipment';
  quantity: number;
  equipped: boolean;
}

export type CharacterCondition = 'Humano' | 'Casca Lunar' | 'Casulo';

export interface CharacterIdentity {
  playerName: string;
  characterName: string;
  condition?: CharacterCondition;
  gender: string;
  age: string;
  heightCm: string;
  weightKg: string;
  appearance: string;
  lore: string;
}

export interface CharacterAttributes {
  st: number;
  dx: number;
  iq: number;
  ht: number;
}

export interface SecondaryAdjustments {
  hpOffset: number;
  willOffset: number;
  perOffset: number;
  fpOffset: number;
  basicSpeedSteps: number; // Cada passo = ±0.25 (5 pts)
  basicMoveOffset: number;
}

export interface CharacterSheet {
  version: number;
  avatarUrl?: string;
  identity: CharacterIdentity;
  attributes: CharacterAttributes;
  secondaryAdjustments: SecondaryAdjustments;
  advantages: SelectedTrait[];
  disadvantages: SelectedTrait[];
  skills: SelectedSkill[];
  primaryMeleeWeaponId: string | null;
  primaryRangedWeaponId: string | null;
  inventory: InventoryItem[];
}

export type EncumbranceLevelIndex = 0 | 1 | 2 | 3 | 4 | 5;

export interface EncumbranceInfo {
  level: EncumbranceLevelIndex;
  label: string;
  moveMultiplier: number;
  dodgePenalty: number;
  maxWeightKg: number;
  isOverloaded: boolean;
}

export interface CharacterDerivedStats {
  attributeCosts: {
    st: number;
    dx: number;
    iq: number;
    ht: number;
    total: number;
  };
  secondaryValues: {
    hp: number;
    will: number;
    per: number;
    fp: number;
    basicSpeed: number;
    basicMove: number;
  };
  secondaryCosts: {
    hp: number;
    will: number;
    per: number;
    fp: number;
    basicSpeed: number;
    basicMove: number;
    total: number;
  };
  damage: {
    thrust: string;
    swing: string;
  };
  basicLiftLbs: number;
  basicLiftKg: number;
  encumbrance: EncumbranceInfo;
  currentMove: number;
  baseDodge: number;
  combatReflexesBonus: number;
  currentDodge: number;
  advantagesCost: number;
  disadvantagesCost: number;
  quirksCost: number;
  skillsCost: number;
  totalPointsSpent: number;
  remainingPoints: number;
  disadvantageLimitExceeded: boolean;
  quirkLimitExceeded: boolean;
  carriedWeightKg: number;
  totalOwnedWeightKg: number;
  totalMoneySpent: number;
  remainingMoney: number;
  budgetExceeded: boolean;
}

export interface SettingOverviewHighlight {
  id: string;
  title: string;
  badge: string;
  description: string;
}

export interface SettingFaction {
  id: string;
  name: string;
  alignment: string;
  territory: string;
  description: string;
}

export interface SettingEnvironment {
  id: string;
  name: string;
  riskLevel: string;
  description: string;
}

export interface SettingConditionInfo {
  id: string;
  name: CharacterCondition;
  badge: string;
  description: string;
}

export interface SettingGuideData {
  title: string;
  subtitle: string;
  year: string;
  overview: {
    summary: string;
    causalChain: string[];
    highlights: SettingOverviewHighlight[];
    conditions: SettingConditionInfo[];
  };
  factions: SettingFaction[];
  environments: SettingEnvironment[];
}


