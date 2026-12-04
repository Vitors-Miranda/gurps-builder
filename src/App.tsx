import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { CAMPAIGN_CONFIG } from './config/campaignConfig';
import {
  ADVANTAGES,
  CATALOGS,
  DISADVANTAGES,
  EQUIPMENT,
  SKILLS,
  WEAPONS,
} from './data/catalog';
import { AiGeneratorModal } from './components/AiGeneratorModal';
import { ArsenalInventoryTab } from './components/ArsenalInventoryTab';
import { AttributesTab } from './components/AttributesTab';
import { IdentityLoreTab } from './components/IdentityLoreTab';
import { OverviewTab } from './components/OverviewTab';
import { PrintSummaryTab } from './components/PrintSummaryTab';
import { SettingGuideModal } from './components/SettingGuideModal';
import { Sidebar, type ActiveTab } from './components/Sidebar';
import { SkillsTab } from './components/SkillsTab';
import { TraitsHubTab } from './components/TraitsHubTab';
import { WelcomeScreen } from './components/WelcomeScreen';
import type {
  CharacterAttributes,
  CharacterIdentity,
  CharacterSheet,
  SecondaryAdjustments,
  TraitDefinition,
} from './types/gurps';
import {
  calculateDerivedStats,
  createInitialCharacterSheet,
} from './utils/gurpsMath';
import { normalizeCondition } from './utils/conditionConfig';

const TAB_HEADER_META: Record<ActiveTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Visão Geral',
    subtitle: 'Painel condensado de atributos, perícias, combate e traços do operativo.',
  },
  attributes: {
    title: 'Atributos',
    subtitle: 'Ajuste de atributos primários, secundários, dano base e tabela de carga.',
  },
  traits: {
    title: 'Vantagens & Desvantagens',
    subtitle: 'Defina capacidades especiais e limitações respeitando o teto de -30 pts.',
  },
  skills: {
    title: 'Perícias',
    subtitle: 'Invista pontos em treinamentos técnicos, sociais e de combate.',
  },
  arsenal: {
    title: 'Arsenal & Inventário',
    subtitle: 'Gerencie armas principais, equipamentos táticos, saldo e peso carregado.',
  },
  identity: {
    title: 'Identidade & Lore',
    subtitle: 'Retrato do personagem, dados biográficos, aparência física e histórico.',
  },
  summary: {
    title: 'Resumo / Exportar',
    subtitle: 'Visualização consolidada da ficha para salvar, exportar JSON ou imprimir em A4.',
  },
};

function normalizeLoadedSheet(parsed: Partial<CharacterSheet>): CharacterSheet {
  const fallback = createInitialCharacterSheet();
  return {
    ...fallback,
    ...parsed,
    avatarUrl: typeof parsed.avatarUrl === 'string' ? parsed.avatarUrl : '',
    identity: {
      ...fallback.identity,
      ...(parsed.identity ?? {}),
      condition: normalizeCondition(parsed.identity?.condition),
    },
    attributes: { ...fallback.attributes, ...(parsed.attributes ?? {}) },
    secondaryAdjustments: {
      ...fallback.secondaryAdjustments,
      ...(parsed.secondaryAdjustments ?? {}),
    },
    advantages: Array.isArray(parsed.advantages) ? parsed.advantages : [],
    disadvantages: Array.isArray(parsed.disadvantages) ? parsed.disadvantages : [],
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
  };
}

function loadSavedSheet(): CharacterSheet {
  try {
    const raw = localStorage.getItem(CAMPAIGN_CONFIG.STORAGE_KEY);
    if (!raw) return createInitialCharacterSheet();
    const parsed = JSON.parse(raw) as Partial<CharacterSheet>;
    return normalizeLoadedSheet(parsed);
  } catch {
    return createInitialCharacterSheet();
  }
}

export function App() {
  const [initialSavedName] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(CAMPAIGN_CONFIG.STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<CharacterSheet>;
      return parsed?.identity?.characterName?.trim() || null;
    } catch {
      return null;
    }
  });
  const [sheet, setSheet] = useState<CharacterSheet>(() => loadSavedSheet());
  const [showWelcome, setShowWelcome] = useState(true);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isSettingGuideOpen, setIsSettingGuideOpen] = useState(false);
  const [showAiSuccessBanner, setShowAiSuccessBanner] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CAMPAIGN_CONFIG.STORAGE_KEY, JSON.stringify(sheet));
      setLastSavedAt(new Date().toLocaleTimeString('pt-BR'));
    } catch {
      // Ignore storage quota errors
    }
  }, [sheet]);

  const derived = useMemo(() => calculateDerivedStats(sheet, CATALOGS), [sheet]);

  const handleIdentityChange = (field: keyof CharacterIdentity, value: string) => {
    setSheet((prev) => ({
      ...prev,
      identity: {
        ...prev.identity,
        [field]: value,
      },
    }));
  };

  const handleAvatarChange = (avatarUrl: string) => {
    setSheet((prev) => ({
      ...prev,
      avatarUrl,
    }));
  };

  const handleAttributeChange = (attr: keyof CharacterAttributes, delta: number) => {
    setSheet((prev) => {
      const nextVal = Math.max(5, Math.min(20, prev.attributes[attr] + delta));
      return {
        ...prev,
        attributes: {
          ...prev.attributes,
          [attr]: nextVal,
        },
      };
    });
  };

  const handleSecondaryChange = (field: keyof SecondaryAdjustments, delta: number) => {
    setSheet((prev) => ({
      ...prev,
      secondaryAdjustments: {
        ...prev.secondaryAdjustments,
        [field]: prev.secondaryAdjustments[field] + delta,
      },
    }));
  };

  const handleAddTrait = (key: 'advantages' | 'disadvantages', trait: TraitDefinition) => {
    setSheet((prev) => {
      if (prev[key].some((item) => item.id === trait.id)) return prev;
      return {
        ...prev,
        [key]: [...prev[key], { id: trait.id, level: 1, customNote: '' }],
      };
    });
  };

  const handleRemoveTrait = (key: 'advantages' | 'disadvantages', id: string) => {
    setSheet((prev) => ({
      ...prev,
      [key]: prev[key].filter((item) => item.id !== id),
    }));
  };

  const handleUpdateTraitLevel = (
    key: 'advantages' | 'disadvantages',
    id: string,
    delta: number
  ) => {
    const map = key === 'advantages' ? CATALOGS.advantagesMap : CATALOGS.disadvantagesMap;
    const def = map.get(id);
    const maxLevels = def?.maxLevels || 99;
    setSheet((prev) => ({
      ...prev,
      [key]: prev[key].map((item) =>
        item.id === id
          ? { ...item, level: Math.max(1, Math.min(maxLevels, item.level + delta)) }
          : item
      ),
    }));
  };

  const handleUpdateTraitNote = (
    key: 'advantages' | 'disadvantages',
    id: string,
    note: string
  ) => {
    setSheet((prev) => ({
      ...prev,
      [key]: prev[key].map((item) =>
        item.id === id ? { ...item, customNote: note } : item
      ),
    }));
  };

  const handleAddSkill = (skillId: string) => {
    setSheet((prev) => {
      if (prev.skills.some((s) => s.id === skillId)) return prev;
      return {
        ...prev,
        skills: [...prev.skills, { id: skillId, pointsInvested: 1 }],
      };
    });
  };

  const handleRemoveSkill = (skillId: string) => {
    setSheet((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== skillId),
    }));
  };

  const handleChangeSkillPoints = (skillId: string, nextPoints: number) => {
    setSheet((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === skillId ? { ...s, pointsInvested: Math.max(1, nextPoints) } : s
      ),
    }));
  };

  const handleSelectPrimaryWeapon = (type: 'melee' | 'ranged', weaponId: string | null) => {
    setSheet((prev) => {
      let nextInventory = [...prev.inventory];
      if (weaponId) {
        const exists = nextInventory.some(
          (i) => i.source === 'weapon' && i.itemId === weaponId
        );
        if (!exists) {
          nextInventory.push({
            source: 'weapon',
            itemId: weaponId,
            quantity: 1,
            equipped: true,
          });
        } else {
          nextInventory = nextInventory.map((i) =>
            i.source === 'weapon' && i.itemId === weaponId ? { ...i, equipped: true } : i
          );
        }
      }
      return {
        ...prev,
        primaryMeleeWeaponId: type === 'melee' ? weaponId : prev.primaryMeleeWeaponId,
        primaryRangedWeaponId: type === 'ranged' ? weaponId : prev.primaryRangedWeaponId,
        inventory: nextInventory,
      };
    });
  };

  const handleBuyItem = (source: 'weapon' | 'equipment', itemId: string) => {
    setSheet((prev) => {
      const idx = prev.inventory.findIndex(
        (i) => i.source === source && i.itemId === itemId
      );
      if (idx >= 0) {
        const updated = prev.inventory.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
        return { ...prev, inventory: updated };
      }
      return {
        ...prev,
        inventory: [...prev.inventory, { source, itemId, quantity: 1, equipped: true }],
      };
    });
  };

  const handleChangeItemQty = (
    source: 'weapon' | 'equipment',
    itemId: string,
    delta: number
  ) => {
    setSheet((prev) => {
      const nextInventory = prev.inventory
        .map((item) =>
          item.source === source && item.itemId === itemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);

      const stillHasItem = nextInventory.some(
        (i) => i.source === source && i.itemId === itemId
      );

      return {
        ...prev,
        inventory: nextInventory,
        primaryMeleeWeaponId:
          !stillHasItem && source === 'weapon' && prev.primaryMeleeWeaponId === itemId
            ? null
            : prev.primaryMeleeWeaponId,
        primaryRangedWeaponId:
          !stillHasItem && source === 'weapon' && prev.primaryRangedWeaponId === itemId
            ? null
            : prev.primaryRangedWeaponId,
      };
    });
  };

  const handleToggleEquipped = (source: 'weapon' | 'equipment', itemId: string) => {
    setSheet((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.source === source && item.itemId === itemId
          ? { ...item, equipped: !item.equipped }
          : item
      ),
    }));
  };

  const handleRemoveInventoryItem = (source: 'weapon' | 'equipment', itemId: string) => {
    setSheet((prev) => ({
      ...prev,
      inventory: prev.inventory.filter(
        (item) => !(item.source === source && item.itemId === itemId)
      ),
      primaryMeleeWeaponId:
        source === 'weapon' && prev.primaryMeleeWeaponId === itemId
          ? null
          : prev.primaryMeleeWeaponId,
      primaryRangedWeaponId:
        source === 'weapon' && prev.primaryRangedWeaponId === itemId
          ? null
          : prev.primaryRangedWeaponId,
    }));
  };

  const handleExportJson = () => {
    const slug = (sheet.identity.characterName || 'personagem-lurps')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([JSON.stringify(sheet, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'ficha-lurps'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Ficha exportada em JSON.');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CharacterSheet>;
        if (!parsed.attributes || !parsed.identity) {
          throw new Error('Formato inválido');
        }
        setSheet(normalizeLoadedSheet(parsed));
        showToast('Ficha importada com sucesso!');
      } catch {
        showToast('Erro ao importar JSON: arquivo inválido.', 'err');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveNow = () => {
    try {
      localStorage.setItem(CAMPAIGN_CONFIG.STORAGE_KEY, JSON.stringify(sheet));
      const now = new Date().toLocaleTimeString('pt-BR');
      setLastSavedAt(now);
      showToast(`Ficha salva no navegador (${now}).`);
    } catch {
      showToast('Não foi possível salvar no localStorage.', 'err');
    }
  };

  const handlePrint = () => {
    setActiveTab('summary');
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Deseja criar uma nova ficha em branco? Todos os dados atuais não exportados serão substituídos.'
      )
    ) {
      setSheet(createInitialCharacterSheet());
      setShowAiSuccessBanner(false);
      setActiveTab('overview');
      showToast('Nova ficha iniciada.');
    }
  };

  const handleAiGenerated = (generatedSheet: CharacterSheet) => {
    setSheet(generatedSheet);
    setIsAiModalOpen(false);
    setShowWelcome(false);
    setActiveTab('overview');
    setShowAiSuccessBanner(true);
  };

  const tabMeta = TAB_HEADER_META[activeTab];

  return (
    <>
      {showWelcome ? (
        <WelcomeScreen
          onSelectAiCreation={() => setIsAiModalOpen(true)}
          onSelectManualCreation={() => {
            setShowAiSuccessBanner(false);
            setShowWelcome(false);
          }}
          onOpenSettingGuide={() => setIsSettingGuideOpen(true)}
          savedCharacterName={initialSavedName}
          onContinueSaved={() => {
            setShowAiSuccessBanner(false);
            setShowWelcome(false);
          }}
        />
      ) : (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 lg:pl-72 print:min-h-0 print:bg-white print:pl-0 print:text-zinc-900">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <Sidebar
            characterName={sheet.identity.characterName}
            condition={normalizeCondition(sheet.identity.condition)}
            avatarUrl={sheet.avatarUrl ?? ''}
            derived={derived}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            counts={{
              advantages: sheet.advantages.length,
              disadvantages: sheet.disadvantages.length,
              skills: sheet.skills.length,
              inventory: sheet.inventory.reduce((acc, i) => acc + i.quantity, 0),
            }}
            onOpenSettingGuide={() => setIsSettingGuideOpen(true)}
            onOpenAiGenerator={() => setIsAiModalOpen(true)}
            onReset={handleReset}
          />

          {toast && (
            <div
              className={`no-print fixed bottom-20 right-4 z-50 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md lg:bottom-5 lg:right-5 ${
                toast.tone === 'err'
                  ? 'border-rose-500/50 bg-rose-950/90 text-rose-200'
                  : 'border-emerald-500/50 bg-zinc-900/95 text-emerald-300'
              }`}
            >
              {toast.text}
            </div>
          )}

          <div className="mx-auto max-w-6xl px-3 pt-3 pb-24 sm:px-6 lg:px-8 lg:py-4 print:max-w-none print:bg-white print:p-0">
            {/* Clean Desktop Top Bar (hidden on mobile since Sticky Mobile Header handles actions) */}
            <header className="no-print mb-4 hidden flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-3 lg:flex">
              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {tabMeta.title}
                </h1>
                <p className="mt-0.5 text-xs text-zinc-400">{tabMeta.subtitle}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Gerar com I.A.</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Nova Ficha</span>
                </button>
              </div>
            </header>

            <main className="print:bg-white print:p-0">
              {showAiSuccessBanner && (
                <div className="no-print mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span className="font-medium">
                      Ficha gerada com sucesso! Revise os detalhes e faça os ajustes finos que
                      desejar antes de exportar
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAiSuccessBanner(false)}
                    aria-label="Fechar aviso"
                    className="rounded p-1 text-emerald-300/80 transition hover:bg-emerald-500/20 hover:text-emerald-200 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {activeTab === 'overview' && (
                <OverviewTab
                  sheet={sheet}
                  derived={derived}
                  onChangeAttribute={handleAttributeChange}
                  onChangeSecondary={handleSecondaryChange}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'attributes' && (
                <AttributesTab
                  attributes={sheet.attributes}
                  derived={derived}
                  onChangeAttribute={handleAttributeChange}
                  onChangeSecondary={handleSecondaryChange}
                />
              )}

              {activeTab === 'traits' && (
                <TraitsHubTab
                  advantagesCatalog={ADVANTAGES}
                  disadvantagesCatalog={DISADVANTAGES}
                  advantages={sheet.advantages}
                  disadvantages={sheet.disadvantages}
                  advantagesCost={derived.advantagesCost}
                  disadvantagesCost={derived.disadvantagesCost}
                  quirksCost={derived.quirksCost}
                  onAdd={handleAddTrait}
                  onRemove={handleRemoveTrait}
                  onUpdateLevel={handleUpdateTraitLevel}
                  onUpdateNote={handleUpdateTraitNote}
                />
              )}

              {activeTab === 'skills' && (
                <SkillsTab
                  catalog={SKILLS}
                  sheet={sheet}
                  derived={derived}
                  onAddSkill={handleAddSkill}
                  onRemoveSkill={handleRemoveSkill}
                  onChangeSkillPoints={handleChangeSkillPoints}
                />
              )}

              {activeTab === 'arsenal' && (
                <ArsenalInventoryTab
                  weapons={WEAPONS}
                  equipment={EQUIPMENT}
                  inventory={sheet.inventory}
                  primaryMeleeWeaponId={sheet.primaryMeleeWeaponId}
                  primaryRangedWeaponId={sheet.primaryRangedWeaponId}
                  characterST={sheet.attributes.st}
                  derived={derived}
                  onSelectPrimaryWeapon={handleSelectPrimaryWeapon}
                  onBuyItem={handleBuyItem}
                  onChangeQuantity={handleChangeItemQty}
                  onToggleEquipped={handleToggleEquipped}
                  onRemoveItem={handleRemoveInventoryItem}
                />
              )}

              {activeTab === 'identity' && (
                <IdentityLoreTab
                  avatarUrl={sheet.avatarUrl ?? ''}
                  identity={sheet.identity}
                  onChangeAvatarUrl={handleAvatarChange}
                  onChangeIdentity={handleIdentityChange}
                />
              )}

              {activeTab === 'summary' && (
                <PrintSummaryTab
                  sheet={sheet}
                  derived={derived}
                  lastSavedAt={lastSavedAt}
                  onSaveNow={handleSaveNow}
                  onExportJson={handleExportJson}
                  onImportJsonClick={handleImportClick}
                  onPrint={handlePrint}
                />
              )}
            </main>
          </div>
        </div>
      )}

      <AiGeneratorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onGenerated={handleAiGenerated}
        initialPlayerName={sheet.identity.playerName}
        backLabel={showWelcome ? 'Voltar para opções' : 'Cancelar'}
      />

      <SettingGuideModal
        isOpen={isSettingGuideOpen}
        onClose={() => setIsSettingGuideOpen(false)}
      />
    </>
  );
}

export default App;
