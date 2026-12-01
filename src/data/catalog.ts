import advantagesData from './advantages.json';
import disadvantagesData from './disadvantages.json';
import skillsData from './skills.json';
import weaponsData from './weapons.json';
import equipmentData from './equipment.json';
import settingGuideData from './settingGuide.json';
import type {
  EquipmentDefinition,
  SettingGuideData,
  SkillDefinition,
  TraitDefinition,
  WeaponDefinition,
} from '../types/gurps';

export const ADVANTAGES = advantagesData as TraitDefinition[];
export const DISADVANTAGES = disadvantagesData as TraitDefinition[];
export const SKILLS = skillsData as SkillDefinition[];
export const WEAPONS = weaponsData as WeaponDefinition[];
export const EQUIPMENT = equipmentData as EquipmentDefinition[];
export const SETTING_GUIDE = settingGuideData as SettingGuideData;

export const ADVANTAGES_MAP = new Map<string, TraitDefinition>(
  ADVANTAGES.map((item) => [item.id, item])
);

export const DISADVANTAGES_MAP = new Map<string, TraitDefinition>(
  DISADVANTAGES.map((item) => [item.id, item])
);

export const SKILLS_MAP = new Map<string, SkillDefinition>(
  SKILLS.map((item) => [item.id, item])
);

export const WEAPONS_MAP = new Map<string, WeaponDefinition>(
  WEAPONS.map((item) => [item.id, item])
);

export const EQUIPMENT_MAP = new Map<string, EquipmentDefinition>(
  EQUIPMENT.map((item) => [item.id, item])
);

export const CATALOGS = {
  advantagesMap: ADVANTAGES_MAP,
  disadvantagesMap: DISADVANTAGES_MAP,
  skillsMap: SKILLS_MAP,
  weaponsMap: WEAPONS_MAP,
  equipmentMap: EQUIPMENT_MAP,
};

