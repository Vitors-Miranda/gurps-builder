/**
 * Configurações Globais do Cenário (LURPS - O Espreitar da Lua - NT 8)
 * Altere estas constantes para ajustar os limites da campanha.
 */

export const MAX_POINTS = 50;
export const MAX_DISADVANTAGE_POINTS = -30;
export const MAX_QUIRK_POINTS = -5;
export const STARTING_MONEY = 5000;
export const TECH_LEVEL = 8;

export const CAMPAIGN_CONFIG = {
  TECH_LEVEL,                    // NT 8 fixo (Era Moderna/Digital, apenas humanos)
  MAX_POINTS,                    // Pontos iniciais disponíveis
  MAX_STARTING_POINTS: MAX_POINTS,
  MAX_DISADVANTAGE_POINTS,       // Limite máximo de pontos ganhos com desvantagens
  MAX_QUIRK_POINTS,              // Máximo de 5 peculiaridades (-1 pt cada)
  STARTING_MONEY,                // Dinheiro inicial em R$ (Reais)
  CURRENCY_SYMBOL: 'R$',
  WEIGHT_UNIT: 'kg',
  SPECIES: 'Humano',
  LB_TO_KG: 0.453592,
  STORAGE_KEY: 'lurps_nt8_character_v1',
} as const;

