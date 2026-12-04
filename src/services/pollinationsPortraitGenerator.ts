import type { CharacterCondition } from '../types/gurps';

const FIXED_STYLE_PREFIX =
  'Telltale Games art style, semi-realistic comic book character portrait, bold ink linework, cel-shaded lighting, crosshatching shadows, dramatic rim light, dark moody sci-fi background, head and shoulders framing, high detail, 2D digital illustration';

const FIXED_NEGATIVE_SUFFIX =
  'clean portrait without text, no watermark, no signature, no distorted face, avoid generic 3D render or plain photograph';

const CONDITION_VISUAL_MODIFIERS: Record<CharacterCondition, string> = {
  Humano: 'realistic tactical human survivor portrait, natural skin without crystal mutations',
  'Casca Lunar':
    'subtle glowing cyan-blue lunar crystals emerging from parts of the skin and face, faint blue crystalline veins',
  Casulo:
    'humanoid figure heavily formed and encrusted with dense glowing indigo and cyan lunar crystals, anomalous crystalline anatomy',
};

const PT_TO_EN_VISUAL_TERMS: Array<[RegExp, string]> = [
  [/\bmasculino\b|\bhomem\b/gi, 'male'],
  [/\bfeminino\b|\bmulher\b/gi, 'female'],
  [/\bjovem\b/gi, 'young'],
  [/\bmeia[- ]idade\b/gi, 'middle-aged'],
  [/\bidoso\b|\bvelho\b/gi, 'elderly'],
  [/\bidosa\b|\bvelha\b/gi, 'elderly'],
  [/\bcabelo(?:s)?\s+curto(?:s)?\b/gi, 'short hair'],
  [/\bcabelo(?:s)?\s+longo(?:s)?\b/gi, 'long hair'],
  [/\bcabelo(?:s)?\s+preto(?:s)?\b/gi, 'black hair'],
  [/\bcabelo(?:s)?\s+castanho(?:s)?\b/gi, 'brown hair'],
  [/\bcabelo(?:s)?\s+loiro(?:s)?\b/gi, 'blonde hair'],
  [/\bcabelo(?:s)?\s+ruivo(?:s)?\b/gi, 'red hair'],
  [/\bcabelo(?:s)?\s+grisalho(?:s)?\b|\bcabelos\s+brancos\b/gi, 'gray hair'],
  [/\bcabelo\s+raspado\b|\bcareca\b/gi, 'shaved head'],
  [/\bolhos\s+azuis\b/gi, 'blue eyes'],
  [/\bolhos\s+verdes\b/gi, 'green eyes'],
  [/\bolhos\s+castanhos\b/gi, 'brown eyes'],
  [/\bolhos\s+escuros\b/gi, 'dark eyes'],
  [/\bbarba\b/gi, 'beard'],
  [/\bbigode\b/gi, 'mustache'],
  [/\bcicatriz(?:es)?\b/gi, 'facial scar'],
  [/\btatuagem(?:ns)?\b/gi, 'tattoo'],
  [/\bóculos\s+escuros\b/gi, 'dark sunglasses'],
  [/\bóculos\b/gi, 'glasses'],
  [/\bjaqueta\s+de\s+couro\b/gi, 'leather jacket'],
  [/\bjaqueta\s+tática\b|\bjaqueta\b/gi, 'tactical jacket'],
  [/\bcolete\s+balístico\b|\bcolete\s+tático\b|\bcolete\b/gi, 'tactical ballistic vest'],
  [/\bcapacete\b/gi, 'tactical helmet'],
  [/\bcapuz\b/gi, 'hooded cloak'],
  [/\bmáscara\s+de\s+gás\b|\bmáscara\b/gi, 'tactical respirator mask'],
  [/\bbalaclava\b/gi, 'balaclava'],
  [/\bsardas\b/gi, 'freckles'],
  [/\bpele\s+pálida\b|\bpálido\b|\bpálida\b/gi, 'pale skin'],
  [/\bpele\s+negra\b|\bnegro\b|\bnegra\b/gi, 'dark skin'],
  [/\bpele\s+morena\b|\bmoreno\b|\bmorena\b/gi, 'tan olive skin'],
  [/\bporte\s+atlético\b|\batlético\b|\bmusculoso\b/gi, 'athletic build'],
  [/\bmagro\b|\bmagra\b/gi, 'lean build'],
  [/\brobusto\b|\bforte\b/gi, 'rugged sturdy build'],
  [/\bolheiras\b/gi, 'tired dark circles under eyes'],
  [/\bsujeira\b|\bempoeirado\b/gi, 'weathered gritty'],
  [/\bcristais\s+azuis\b|\bcristais\b/gi, 'glowing blue crystals'],
  [/\bmilitar\b|\btático\b|\btática\b/gi, 'tactical'],
  [/\bsobrevivente\b/gi, 'post-apocalyptic survivor'],
];

function translateGenderToEnglish(gender: string): string {
  const g = gender.trim().toLowerCase();
  if (!g) return 'character';
  if (/^m\b|masc|homem/.test(g)) return 'male';
  if (/^f\b|fem|mulher/.test(g)) return 'female';
  return 'androgynous person';
}

function translateAppearanceToEnglish(appearancePt: string): string {
  let translated = appearancePt.trim();
  for (const [pattern, replacement] of PT_TO_EN_VISUAL_TERMS) {
    translated = translated.replace(pattern, replacement);
  }
  return translated.replace(/\s+/g, ' ').trim();
}

export interface PortraitGenerationParams {
  gender: string;
  age: string;
  appearance: string;
  condition: CharacterCondition;
}

export function buildPollinationsPortraitPrompt(params: PortraitGenerationParams): string {
  const genderEn = translateGenderToEnglish(params.gender);
  const cleanAge = params.age.trim();
  const ageSegment = cleanAge ? `${cleanAge} years old` : '';
  const appearanceEn = translateAppearanceToEnglish(params.appearance);
  const conditionModifier = CONDITION_VISUAL_MODIFIERS[params.condition];

  const subjectParts = [genderEn, ageSegment].filter(Boolean).join(', ');

  return [
    FIXED_STYLE_PREFIX,
    `subject: ${subjectParts}`,
    appearanceEn ? `appearance details: ${appearanceEn}` : '',
    conditionModifier,
    FIXED_NEGATIVE_SUFFIX,
  ]
    .filter(Boolean)
    .join(', ');
}

function loadImageFromDataUrl(dataUrl: string, timeoutMs = 15000): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    const timer = window.setTimeout(() => {
      img.onload = null;
      img.onerror = null;
      reject(new Error('Tempo limite excedido ao processar a imagem do retrato.'));
    }, timeoutMs);

    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      reject(
        new Error(
          'Não foi possível processar a imagem retornada pelo servidor. Tente novamente.'
        )
      );
    };

    img.src = dataUrl;
  });
}

function compressImageTo512DataUrl(
  img: HTMLImageElement,
  canvasEl?: HTMLCanvasElement | null
): string {
  const TARGET_SIZE = 512;
  const canvas = canvasEl ?? document.createElement('canvas');
  canvas.width = TARGET_SIZE;
  canvas.height = TARGET_SIZE;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Não foi possível inicializar o canvas para processar a imagem.');
  }

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, TARGET_SIZE, TARGET_SIZE);

  // Center-crop cover draw into 512x512
  const srcW = img.naturalWidth || img.width || TARGET_SIZE;
  const srcH = img.naturalHeight || img.height || TARGET_SIZE;
  const scale = Math.max(TARGET_SIZE / srcW, TARGET_SIZE / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const offsetX = (TARGET_SIZE - drawW) / 2;
  const offsetY = (TARGET_SIZE - drawH) / 2;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
  if (webpDataUrl.startsWith('data:image/webp')) {
    return webpDataUrl;
  }
  return canvas.toDataURL('image/jpeg', 0.82);
}

interface GerarRetratoApiResponse {
  image?: string;
  error?: string;
}

export async function generatePortraitWithPollinations(
  params: PortraitGenerationParams,
  canvasEl?: HTMLCanvasElement | null
): Promise<string> {
  const fullPrompt = buildPollinationsPortraitPrompt(params);

  let response: Response;
  try {
    response = await fetch('/api/gerar-retrato', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullPrompt,
      }),
    });
  } catch {
    throw new Error(
      'Falha de conexão com /api/gerar-retrato. Verifique sua rede ou o servidor.'
    );
  }

  let payload: GerarRetratoApiResponse | null = null;
  try {
    payload = (await response.json()) as GerarRetratoApiResponse;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.image) {
    throw new Error(
      payload?.error ||
        'Não foi possível gerar o retrato com I.A. no momento. Tente novamente em instantes.'
    );
  }

  const img = await loadImageFromDataUrl(payload.image);
  return compressImageTo512DataUrl(img, canvasEl);
}
