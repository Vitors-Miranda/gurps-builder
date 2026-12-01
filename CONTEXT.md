# Contexto do Projeto: Criador de Fichas GURPS 4ª Edição (Cenário NT 8)

## 1. Visão Geral do Projeto
Construir uma Single Page Application (SPA) em **React (TypeScript + Tailwind CSS)** para criação rápida, intuitiva e automatizada de fichas de personagens para o sistema **GURPS 4ª Edição**. O foco é abstrair a complexidade matemática do livro para que jogadores iniciantes ou veteranos montem personagens humanos rapidamente dentro das regras estritas do cenário.

---

## 2. Configurações Globais do Cenário (Constantes em Código)
Crie um arquivo `src/config/campaignConfig.ts` contendo as regras imutáveis da mesa, fáceis de alterar via código pelo Mestre:

```typescript
export const CAMPAIGN_CONFIG = {
  TECH_LEVEL: 8,                 // NT 8 fixo (Era Moderna/Digital)
  MAX_STARTING_POINTS: 50,       // Pontos iniciais disponíveis
  MAX_DISADVANTAGE_POINTS: -30,  // Limite máximo de pontos ganhos com desvantagens
  MAX_QUIRK_POINTS: -5,          // Máximo de 5 peculiaridades (-1 pt cada)
  STARTING_MONEY: 5000,          // Dinheiro inicial em R$ (Reais)
  CURRENCY_SYMBOL: "R$",
  WEIGHT_UNIT: "kg"              // Usar sistema métrico na interface (1 lb ≈ 0.45 kg)
};
```

---

## 3. Motor Matemático e Regras de Negócio (GURPS 4E)

### A. Atributos Primários (Base = 10)
- **ST (Força):** $\pm 10$ pontos por nível.
- **DX (Destreza):** $\pm 20$ pontos por nível.
- **IQ (Inteligência):** $\pm 20$ pontos por nível.
- **HT (Vitalidade):** $\pm 10$ pontos por nível.

### B. Características Secundárias (Derivadas)
- **PV (Pontos de Vida / HP):** Base = `ST`. Ajuste manual: $\pm 2$ pontos por nível.
- **Vontade (Will):** Base = `IQ`. Ajuste manual: $\pm 5$ pontos por nível.
- **Percepção (Per):** Base = `IQ`. Ajuste manual: $\pm 5$ pontos por nível.
- **PF (Pontos de Fadiga / FP):** Base = `HT`. Ajuste manual: $\pm 3$ pontos por nível.
- **Velocidade Básica (Basic Speed):** Base = `(HT + DX) / 4`. Ajuste manual: $\pm 5$ pontos por cada `0.25`.
- **Deslocamento Básico (Basic Move):** Base = `Math.floor(Velocidade Básica)`. Ajuste manual: $\pm 5$ pontos por nível.

### C. Cálculos de Combate e Carga
- **Base de Carga (BL - Basic Lift):** `(ST * ST) / 5` (em libras; converter para kg multiplicando por `0.453592` ou dividindo por `2.2` para exibição).
- **Níveis de Carga (Encumbrance) baseados no Peso Total do Inventário:**
  - `0 - Nenhuma`: Peso $\le 1 \times \text{BL}$ (Deslocamento $\times 1$, Esquiva $-0$)
  - `1 - Leve`: Peso $\le 2 \times \text{BL}$ (Deslocamento $\times 0.8$, Esquiva $-1$)
  - `2 - Média`: Peso $\le 3 \times \text{BL}$ (Deslocamento $\times 0.6$, Esquiva $-2$)
  - `3 - Pesada`: Peso $\le 6 \times \text{BL}$ (Deslocamento $\times 0.4$, Esquiva $-3$)
  - `4 - Muito Pesada`: Peso $\le 10 \times \text{BL}$ (Deslocamento $\times 0.2$, Esquiva $-4$)
  - `Sobrecarga`: Peso $> 10 \times \text{BL}$ (Alerta visual de impossibilidade de movimento).
- **Esquiva (Dodge):** `Math.floor(Velocidade Básica) + 3 - Nível_de_Carga`.
- **Tabela de Dano Base (ST $\rightarrow$ Dano por Ponta [Thr] / Balanço [Sw]):**
  - ST 7: `1d-3` / `1d-2` | ST 8: `1d-3` / `1d-2` | ST 9: `1d-2` / `1d-1`
  - ST 10: `1d-2` / `1d` | ST 11: `1d-1` / `1d+1` | ST 12: `1d-1` / `1d+2`
  - ST 13: `1d` / `2d-1` | ST 14: `1d` / `2d` | ST 15: `1d+1` / `2d+1`
  - *(Incluir tabela completa de ST 1 a 20 em um helper).*

### D. Cálculo de Custo de Perícias (Skills)
O jogador escolhe a perícia e compra níveis relativos ao atributo base dela (`ST`, `DX`, `IQ` ou `HT`):
- **Fácil (E):** Base+0 = `1 pt` | Base+1 = `2 pts` | Base+2 = `4 pts` | +1 nível = `+4 pts`
- **Média (A):** Base-1 = `1 pt` | Base+0 = `2 pts` | Base+1 = `4 pts` | +1 nível = `+4 pts`
- **Difícil (H):** Base-2 = `1 pt` | Base-1 = `2 pts` | Base+0 = `4 pts` | +1 nível = `+4 pts`
- **Muito Difícil (VH):** Base-3 = `1 pt` | Base-2 = `2 pts` | Base-1 = `4 pts` | +1 nível = `+4 pts`

### E. Validações e Travas de Pontuação
- **Saldo de Pontos:** `50 - (Custo_Atributos + Custo_Secundarias + Custo_Vantagens + Custo_Pericias + Custo_Desvantagens)`.
  - *Nota:* Desvantagens têm custo negativo (ex: `-10`), portanto **somam** pontos disponíveis ao saldo, respeitando o teto de `-30` pontos totais em desvantagens.
- **Trava de Orçamento:** O custo total de Armas + Equipamentos não pode ultrapassar `STARTING_MONEY` (R$ 5.000), a menos que o jogador possua uma vantagem que altere o multiplicador de riqueza (opcional/configurável).

---

## 4. Estrutura de Arquivos e JSONs (Pasta `src/data/`)
Para facilitar a manutenção e evitar hardcoded massivo nos componentes, o agente deve consumir 5 arquivos JSON locais em `src/data/`:

1. `src/data/advantages.json`: Lista de vantagens permitidas para humanos em NT 8.
2. `src/data/disadvantages.json`: Lista de desvantagens e peculiaridades (valores negativos).
3. `src/data/skills.json`: Lista de perícias filtradas para NT 8.
4. `src/data/weapons.json`: Lista de armas corpo a corpo e à distância (NT $\le 8$).
5. `src/data/equipment.json`: Itens gerais, roupas, ferramentas, eletrônicos e armaduras/coletes NT 8.

### Esquema (Schema) Obrigatório dos JSONs

**`advantages.json` e `disadvantages.json`**
```json
[
  {
    "id": "adv_reflexos_combate",
    "name": "Reflexos em Combate",
    "category": "Mental / Combate",
    "costType": "fixed", // "fixed" | "leveled" | "variable"
    "baseCost": 15,      // Negativo para desvantagens (ex: -10)
    "costPerLevel": 0,   // Preencher se costType === "leveled"
    "maxLevels": 1,
    "description": "+1 em todas as defesas ativas, +1 em testes de Iniciativa e nunca fica congelado pela surpresa."
  }
]
```

**`skills.json`**
```json
[
  {
    "id": "skl_armas_fogo_pistola",
    "name": "Armas de Fogo (Pistola)",
    "attribute": "DX", // "ST" | "DX" | "IQ" | "HT"
    "difficulty": "E", // "E" | "A" | "H" | "VH"
    "default": "DX-4",
    "description": "Uso de pistolas e revólveres semiautomáticos ou de ação simples."
  }
]
```

**`weapons.json`**
```json
[
  {
    "id": "wpn_faca_combate",
    "name": "Faca de Combate",
    "type": "melee", // "melee" | "ranged"
    "damage": "sw-2 cut / thr imp",
    "reach": "C, 1",
    "parry": "0",
    "accuracy": null,
    "range": null,
    "rof": null,
    "shots": null,
    "minST": 6,
    "bulk": null,
    "cost": 150,
    "weightKg": 0.45,
    "notes": "Pode ser arremessada."
  },
  {
    "id": "wpn_pistola_9mm",
    "name": "Pistola Automática 9mm",
    "type": "ranged",
    "damage": "2d+2 pi",
    "reach": null,
    "parry": null,
    "accuracy": 2,
    "range": "150/1850",
    "rof": "3",
    "shots": "15+1(3)",
    "minST": 9,
    "bulk": -2,
    "cost": 1800,
    "weightKg": 1.1,
    "notes": "Arma curta padrão NT 8."
  }
]
```

**`equipment.json`**
```json
[
  {
    "id": "eqp_colete_kevlar",
    "name": "Colete Balístico Ocultável (Kevlar)",
    "category": "Armadura",
    "dr": "12/5*", // Redução de Dano
    "location": "Tronco",
    "cost": 1500,
    "weightKg": 1.8,
    "description": "RD 12 contra ataques perfurantes/cortantes; RD 5 contra outros."
  },
  {
    "id": "eqp_smartphone",
    "name": "Smartphone (NT 8)",
    "category": "Eletrônicos",
    "dr": null,
    "location": null,
    "cost": 1200,
    "weightKg": 0.2,
    "description": "Acesso à internet, GPS, câmera e lanterna."
  }
]
```

---

## 5. Arquitetura de Interface (UX/UI)

### Barra Superior Fixa (Sticky Header)
Deve acompanhar o usuário durante toda a navegação exibindo em tempo real:
1. **Nome do Personagem** e Badge fixa: `NT 8 | Humano`.
2. **Pontos Restantes:** Ex: `32 / 50 pts` (Fica vermelho se negativo).
3. **Desvantagens:** Ex: `-15 / -30 pts` (Alerta se ultrapassar `-30`).
4. **Orçamento:** Ex: `R$ 3.450 / R$ 5.000` (Fica vermelho se negativo).
5. **Carga Atual:** Ex: `4.5 kg / 9.0 kg (Nenhuma - Esquiva: 8)`.
6. **Botões de Ação:** `Exportar JSON`, `Importar JSON`, `Imprimir / Gerar PDF` (CSS `@media print` limpo estilo ficha oficial).

### Navegação Principal (Abas)
1. **Aba 1: Identidade & Atributos**
   - **Card de Dados Pessoais:** Inputs para `Nome do Jogador`, `Nome do Personagem`, `Sexo`, `Idade`, `Peso (kg)`, `Altura (cm)`.
   - **Textareas Livres:** `Aparência Física` e `História / Lore`.
   - **Painel de Atributos:** Controles `-` e `+` para `ST, DX, IQ, HT` e ajustes finos para `PV, Vontade, Percepção, PF, Vel. Básica, Deslocamento`, exibindo ao lado o card calculado de `Dano (Thr/Sw)`, `Base de Carga` e `Esquiva`.
2. **Aba 2: Características & Perícias (Layout em Scroll Vertical ou Sub-seções)**
   - **Seção Vantagens:** Barra de busca + filtro por categoria. Lista selecionável à esquerda (com botão `+ Adicionar` e seletor de nível se aplicável) e lista de "Vantagens Escolhidas" à direita com opção de nota personalizada e remover.
   - **Seção Desvantagens:** Mesma estrutura, com barra de progresso mostrando o limite de `-30 pts`.
   - **Seção Habilidades (Perícias):** Busca rápida. Ao adicionar uma perícia, ela vai para a lista do personagem com botões `-` / `+` para subir o nível (calculando automaticamente o NH final — *Nível de Habilidade* — e o custo em pontos).
3. **Aba 3: Arsenal & Inventário**
   - **Destaque de Armas:** Duas caixas de seleção rápida/equipadas: `Arma Corpo a Corpo Principal` e `Arma à Distância Principal` (filtradas de `weapons.json` e exibindo a linha completa de combate: Dano, Alcance, Cadência, Tiros, ST Mínima).
   - **Catálogo de Itens e Armas Extras:** Lista pesquisável de `equipment.json` e `weapons.json` com botão `Comprar (+1)`.
   - **Mochila / Inventário Atual:** Lista dos itens comprados com controle de quantidade (`+` / `-`), checkbox `Equipado/Carregando` (se desmarcado, não soma no peso de carga de combate, mas soma no custo), subtotal de peso e subtotal de dinheiro gasto.

---

## 6. Requisitos Técnicos Adicionais
- **Persistência Automática:** Salvar o estado completo do personagem no `localStorage` a cada alteração para evitar perda de dados ao atualizar a página.
- **Estado Inicial (Boilerplate):** Gerar pelo menos 8 a 10 exemplos realistas de NT 8 em cada um dos 5 arquivos JSON para que a aplicação já funcione imediatamente após a criação, permitindo que o Mestre apenas expanda os arquivos JSON depois.
- **Visual:** Tema moderno, escuro/tático (ex: Slate/Zinc com detalhes em Amber ou Emerald), limpo e responsivo, com fontes monoespaçadas (`JetBrains Mono` ou `Fira Code`) para números, custos e tabelas de dano.