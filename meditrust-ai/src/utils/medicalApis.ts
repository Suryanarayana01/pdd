export type MedicalQueryIntent =
  | 'greeting'
  | 'personal_assessment'
  | 'reference_ranges'
  | 'medicine'
  | 'disease_or_symptom'
  | 'general';

export interface MedlinePlusResult {
  title: string;
  summary: string;
  sourceUrl: string;
  icd10Code?: string;
}

export interface OpenFdaDrugResult {
  queryName: string;
  brandNames: string[];
  genericNames: string[];
  purposeOrIndications: string;
  warnings: string;
  adverseReactions: string;
  reportedEvents: { term: string; count: number }[];
  sourceUrl: string;
}

export interface MedicalKnowledgeContext {
  intent: MedicalQueryIntent;
  searchTerm: string;
  medlinePlus: MedlinePlusResult | null;
  openFda: OpenFdaDrugResult | null;
  attemptedLookup: boolean;
  foundAny: boolean;
  apiErrors: string[];
}

const MEDICINE_HINT_KEYWORDS = [
  'medicine',
  'medication',
  'medications',
  'drug',
  'drugs',
  'tablet',
  'tablets',
  'pill',
  'pills',
  'capsule',
  'syrup',
  'antibiotic',
  'painkiller',
  'side effect',
  'side effects',
  'adverse event',
  'adverse reaction',
  'drug warning',
  'warnings for',
  'dosage',
  'overdose',
  'interaction',
  'openfda',
  'fda',
  'metformin',
  'ibuprofen',
  'acetaminophen',
  'paracetamol',
  'aspirin',
  'amoxicillin',
  'atorvastatin',
  'lisinopril',
  'losartan',
  'amlodipine',
  'omeprazole',
  'pantoprazole',
  'azithromycin',
  'cetirizine',
  'insulin',
  'levothyroxine',
  'clopidogrel',
  'albuterol',
  'salbutamol',
  'prednisone',
];

const DISEASE_SYMPTOM_HINT_KEYWORDS = [
  'what is',
  'what are',
  'tell me about',
  'explain',
  'symptom',
  'symptoms',
  'disease',
  'condition',
  'disorder',
  'syndrome',
  'illness',
  'infection',
  'prevent',
  'prevention',
  'treatment',
  'causes of',
  'cause of',
  'signs of',
  'diabetes',
  'hypertension',
  'heart disease',
  'stroke',
  'kidney',
  'asthma',
  'copd',
  'migraine',
  'fever',
  'headache',
  'fatigue',
  'nausea',
  'cough',
  'anemia',
  'thyroid',
  'arthritis',
  'pneumonia',
  'cholera',
  'dengue',
  'malaria',
];

const PERSONAL_HINT_KEYWORDS = [
  'my prediction',
  'my risk',
  'my assessment',
  'my health score',
  'my vitals',
  'my bmi',
  'my blood pressure',
  'my sugar',
  'my diabetes',
  'my heart',
  'my stroke',
  'my kidney',
  'my respiratory',
  'my stress',
  'my mood',
  'my anxiety',
  'my sleep',
  'my mental',
  'mental wellness',
  'sleep mood',
  'breathing',
  'cbt',
  'grounding',
  'reframe',
  'overall prediction',
  'overall health',
  'for my vitals',
  'health score calculated',
];

const GREETING_WORDS = [
  'hello',
  'hi',
  'hey',
  'good morning',
  'good afternoon',
  'good evening',
  'who are you',
  'what can meditrust ai bot help',
  'what can mindtrack ai bot help',
];

const STOP_PHRASES = [
  'can you tell me about',
  'please tell me about',
  'tell me more about',
  'tell me about',
  'what are the side effects of',
  'what are side effects of',
  'side effects of',
  'side effects for',
  'what are the warnings for',
  'warnings for',
  'warnings of',
  'what are the symptoms of',
  'what are symptoms of',
  'symptoms of',
  'signs and symptoms of',
  'signs of',
  'causes of',
  'prevention of',
  'how to prevent',
  'how do i treat',
  'treatment for',
  'information about',
  'information on',
  'is used for',
  'used for',
  'what is the medicine',
  'what is',
  'what are',
  'explain',
  'define',
  'about',
  'medicine',
  'medication',
  'drug',
  'tablet',
  'pill',
  'disease',
  'condition',
  'please',
];

const INTERNATIONAL_TO_US_GENERIC: Record<string, string> = {
  paracetamol: 'acetaminophen',
  salbutamol: 'albuterol',
  adrenaline: 'epinephrine',
  frusemide: 'furosemide',
  lignocaine: 'lidocaine',
};

function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|li|h1|h2|h3|h4|tr|div)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function truncateText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars).trimEnd()}...`;
}

export function extractMedicalSearchTerm(rawQuery: string): string {
  let cleaned = rawQuery
    .toLowerCase()
    .replace(/[?!.,;:"'()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Sort longer phrases first so multi-word prefixes get stripped cleanly
  const sortedPhrases = [...STOP_PHRASES].sort((a, b) => b.length - a.length);
  for (const phrase of sortedPhrases) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), ' ');
  }

  cleaned = cleaned
    .replace(/\b(the|a|an|and|or|for|of|with|my|is|are|can|i|take|do|does|mean|how|to|why|warnings|warning|side|effects|effect|adverse|events|event|reactions|reaction|uses|used|treat|symptoms|symptom|signs)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned || rawQuery.trim();
}

export function classifyMedicalQueryIntent(rawQuery: string): MedicalQueryIntent {
  const q = rawQuery.trim().toLowerCase();

  if (GREETING_WORDS.some((g) => q === g || q.startsWith(`${g} `) || q.includes(g))) {
    return 'greeting';
  }
  if (q.includes('normal') && (q.includes('range') || q.includes('blood pressure') || q.includes('sugar'))) {
    return 'reference_ranges';
  }
  if (PERSONAL_HINT_KEYWORDS.some((p) => q.includes(p))) {
    return 'personal_assessment';
  }
  if (MEDICINE_HINT_KEYWORDS.some((m) => q.includes(m))) {
    return 'medicine';
  }
  if (DISEASE_SYMPTOM_HINT_KEYWORDS.some((d) => q.includes(d))) {
    return 'disease_or_symptom';
  }
  return 'general';
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return (await resp.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function queryMedlinePlusTopic(term: string): Promise<MedlinePlusResult | null> {
  const cleanTerm = term.trim();
  if (cleanTerm.length < 2) return null;

  // Step 1: Resolve condition/symptom via official NLM Clinical Tables API (CORS-safe)
  const ctUrl = `https://clinicaltables.nlm.nih.gov/api/conditions/v3/search?terms=${encodeURIComponent(
    cleanTerm
  )}&ef=primary_name,consumer_name,icd10cm_codes,info_link_data&maxList=3`;

  const ctData = await fetchJsonWithTimeout<
    [
      number,
      string[],
      {
        primary_name?: string[];
        consumer_name?: string[];
        icd10cm_codes?: string[];
        info_link_data?: [string, string][][];
      }
    ]
  >(ctUrl);

  const count = ctData?.[0] ?? 0;
  const extras = ctData?.[2];
  if (!count || !extras) {
    return null;
  }

  const title =
    extras.consumer_name?.[0] || extras.primary_name?.[0] || cleanTerm;
  const rawIcdField = extras.icd10cm_codes?.[0] || '';
  const firstIcd = rawIcdField
    .split(',')
    .map((s) => s.trim())
    .find(Boolean);
  const infoLink = extras.info_link_data?.[0]?.[0]?.[0];
  const fallbackUrl = infoLink
    ? infoLink.replace(/^http:\/\/www\.nlm\.nih\.gov\/medlineplus/i, 'https://medlineplus.gov')
    : `https://medlineplus.gov/search/?query=${encodeURIComponent(cleanTerm)}`;

  // Step 2: Fetch rich MedlinePlus patient-education summary via MedlinePlus Connect API (CORS-safe)
  if (firstIcd) {
    try {
      const mpUrl = `https://connect.medlineplus.gov/service?mainSearchCriteria.v.cs=2.16.840.1.113883.6.90&mainSearchCriteria.v.c=${encodeURIComponent(
        firstIcd
      )}&knowledgeResponseType=application/json`;

      const mpData = await fetchJsonWithTimeout<{
        feed?: {
          entry?: {
            title?: { _value?: string };
            link?: { href?: string }[];
            summary?: { _value?: string };
          }[];
        };
      }>(mpUrl);

      const entry = mpData?.feed?.entry?.[0];
      if (entry?.summary?._value) {
        const plain = stripHtmlToPlainText(entry.summary._value);
        const cleanLink = (entry.link?.[0]?.href || fallbackUrl).split('?')[0];
        return {
          title: entry.title?._value || title,
          summary: truncateText(plain, 650),
          sourceUrl: cleanLink,
          icd10Code: firstIcd,
        };
      }
    } catch {
      // Fall back to NLM info_link_data summary if Connect service has no match for this code
    }
  }

  return {
    title,
    summary: `Matched NLM/MedlinePlus health topic: ${title}${firstIcd ? ` (ICD-10-CM: ${firstIcd})` : ''}.`,
    sourceUrl: fallbackUrl,
    icd10Code: firstIcd,
  };
}

async function fetchOpenFdaLabelForDrug(drugName: string) {
  const safe = drugName.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
  if (safe.length < 2) return null;
  const encoded = encodeURIComponent(`"${safe}"`);
  const url = `https://api.fda.gov/drug/label.json?search=(openfda.generic_name:${encoded}+OR+openfda.brand_name:${encoded})&limit=1`;
  try {
    const data = await fetchJsonWithTimeout<{
      results?: {
        openfda?: {
          brand_name?: string[];
          generic_name?: string[];
        };
        purpose?: string[];
        indications_and_usage?: string[];
        boxed_warning?: string[];
        warnings?: string[];
        warnings_and_cautions?: string[];
        stop_use?: string[];
        adverse_reactions?: string[];
      }[];
    }>(url);
    return data?.results?.[0] ?? null;
  } catch (err) {
    if (err instanceof Error && err.message.includes('HTTP 404')) {
      return null;
    }
    throw err;
  }
}

async function fetchOpenFdaEventsForDrug(drugName: string): Promise<{ term: string; count: number }[]> {
  const safe = drugName.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
  if (safe.length < 2) return [];
  const encoded = encodeURIComponent(`"${safe}"`);
  const url = `https://api.fda.gov/drug/event.json?search=patient.drug.medicinalproduct:${encoded}&count=patient.reaction.reactionmeddrapt.exact&limit=5`;
  try {
    const data = await fetchJsonWithTimeout<{
      results?: { term: string; count: number }[];
    }>(url);
    return Array.isArray(data?.results) ? data.results.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export async function queryOpenFdaDrug(term: string): Promise<OpenFdaDrugResult | null> {
  const tokens = term
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9-]/g, ''))
    .filter((t) => t.length >= 3);

  const candidates: string[] = [];
  if (term.trim().length >= 3) candidates.push(term.trim());
  for (const tok of tokens) {
    if (!candidates.includes(tok)) candidates.push(tok);
    const mapped = INTERNATIONAL_TO_US_GENERIC[tok];
    if (mapped && !candidates.includes(mapped)) candidates.push(mapped);
  }

  for (const candidate of candidates) {
    const label = await fetchOpenFdaLabelForDrug(candidate);
    const events = await fetchOpenFdaEventsForDrug(candidate);
    if (label || events.length > 0) {
      const brandNames = label?.openfda?.brand_name?.slice(0, 3) ?? [];
      const genericNames = label?.openfda?.generic_name?.slice(0, 3) ?? [];
      const purposeRaw =
        label?.purpose?.[0] || label?.indications_and_usage?.[0] || '';
      const warningRaw =
        label?.boxed_warning?.[0] ||
        label?.warnings_and_cautions?.[0] ||
        label?.warnings?.[0] ||
        label?.stop_use?.[0] ||
        '';
      const adverseRaw = label?.adverse_reactions?.[0] || '';

      return {
        queryName: candidate,
        brandNames,
        genericNames,
        purposeOrIndications: purposeRaw ? truncateText(purposeRaw, 380) : '',
        warnings: warningRaw ? truncateText(warningRaw, 420) : '',
        adverseReactions: adverseRaw ? truncateText(adverseRaw, 360) : '',
        reportedEvents: events,
        sourceUrl: 'https://open.fda.gov/apis/drug/label/',
      };
    }
  }

  return null;
}

export async function fetchMedicalKnowledge(rawQuery: string): Promise<MedicalKnowledgeContext> {
  const intent = classifyMedicalQueryIntent(rawQuery);
  const searchTerm = extractMedicalSearchTerm(rawQuery);

  if (intent === 'greeting' || intent === 'reference_ranges') {
    return {
      intent,
      searchTerm,
      medlinePlus: null,
      openFda: null,
      attemptedLookup: false,
      foundAny: false,
      apiErrors: [],
    };
  }

  const apiErrors: string[] = [];
  let medlinePlus: MedlinePlusResult | null = null;
  let openFda: OpenFdaDrugResult | null = null;

  if (intent === 'medicine') {
    const [fdaRes, mpRes] = await Promise.allSettled([
      queryOpenFdaDrug(searchTerm),
      queryMedlinePlusTopic(searchTerm),
    ]);
    if (fdaRes.status === 'fulfilled') openFda = fdaRes.value;
    else apiErrors.push(`openFDA lookup error: ${String(fdaRes.reason)}`);

    if (mpRes.status === 'fulfilled') medlinePlus = mpRes.value;
    else apiErrors.push(`MedlinePlus lookup error: ${String(mpRes.reason)}`);
  } else {
    // Check MedlinePlus first for disease/symptom/general queries; if general & no topic found, also check openFDA in case user typed just a medicine name (e.g. "ibuprofen")
    const mpRes = await Promise.allSettled([queryMedlinePlusTopic(searchTerm)]);
    if (mpRes[0].status === 'fulfilled') {
      medlinePlus = mpRes[0].value;
    } else {
      apiErrors.push(`MedlinePlus lookup error: ${String(mpRes[0].reason)}`);
    }

    if (!medlinePlus && intent === 'general') {
      try {
        openFda = await queryOpenFdaDrug(searchTerm);
      } catch (err) {
        apiErrors.push(`openFDA lookup error: ${String(err)}`);
      }
    }
  }

  return {
    intent,
    searchTerm,
    medlinePlus,
    openFda,
    attemptedLookup: true,
    foundAny: Boolean(medlinePlus || openFda),
    apiErrors,
  };
}

export function formatReferenceContextForPrompt(knowledge: MedicalKnowledgeContext): string {
  const sections: string[] = [];

  if (knowledge.medlinePlus) {
    const mp = knowledge.medlinePlus;
    sections.push(
      [
        `[MedlinePlus Reference — ${mp.title}${mp.icd10Code ? ` | ICD-10: ${mp.icd10Code}` : ''}]`,
        `Summary: ${mp.summary}`,
        `Source URL: ${mp.sourceUrl}`,
      ].join('\n')
    );
  }

  if (knowledge.openFda) {
    const fda = knowledge.openFda;
    const eventText =
      fda.reportedEvents.length > 0
        ? fda.reportedEvents.map((e) => `${e.term.toLowerCase()} (${e.count} reports)`).join(', ')
        : 'None retrieved';
    sections.push(
      [
        `[openFDA Drug Reference — ${fda.queryName}]`,
        `Generic Name(s): ${fda.genericNames.join(', ') || 'Not listed'}`,
        `Brand Name(s): ${fda.brandNames.join(', ') || 'Not listed'}`,
        fda.purposeOrIndications ? `Purpose / Indications: ${fda.purposeOrIndications}` : '',
        fda.warnings ? `Label Warnings: ${fda.warnings}` : '',
        fda.adverseReactions ? `Label Side Effects: ${fda.adverseReactions}` : '',
        `FAERS Reported Adverse Events (not proof of causation): ${eventText}`,
        `Source URL: ${fda.sourceUrl}`,
      ]
        .filter(Boolean)
        .join('\n')
    );
  }

  if (sections.length === 0) {
    return '';
  }
  return `Verified External Medical References:\n${sections.join('\n\n')}`;
}

export function buildSourceLinksFooter(knowledge: MedicalKnowledgeContext): string {
  const links: string[] = [];
  if (knowledge.medlinePlus) {
    links.push(`• MedlinePlus (NIH/NLM — ${knowledge.medlinePlus.title}): ${knowledge.medlinePlus.sourceUrl}`);
  }
  if (knowledge.openFda) {
    links.push(`• openFDA Drug Label & Adverse Event Data: ${knowledge.openFda.sourceUrl}`);
  }
  return links.length > 0 ? `\n\nSources:\n${links.join('\n')}` : '';
}

export function formatOfflineKnowledgeAnswer(knowledge: MedicalKnowledgeContext): string {
  const parts: string[] = [];

  if (knowledge.medlinePlus) {
    const mp = knowledge.medlinePlus;
    parts.push(`MedlinePlus Health Information — ${mp.title}`);
    parts.push(mp.summary);
  }

  if (knowledge.openFda) {
    const fda = knowledge.openFda;
    parts.push(
      `openFDA Medication Information — ${
        fda.genericNames[0] || fda.brandNames[0] || fda.queryName.toUpperCase()
      }`
    );
    if (fda.brandNames.length > 0 || fda.genericNames.length > 0) {
      parts.push(
        `• Generic: ${fda.genericNames.join(', ') || 'N/A'} | Brand(s): ${
          fda.brandNames.join(', ') || 'N/A'
        }`
      );
    }
    if (fda.purposeOrIndications) {
      parts.push(`• Indications / Purpose: ${fda.purposeOrIndications}`);
    }
    if (fda.warnings) {
      parts.push(`• Key Warnings: ${fda.warnings}`);
    }
    if (fda.adverseReactions) {
      parts.push(`• Labeled Side Effects: ${fda.adverseReactions}`);
    }
    if (fda.reportedEvents.length > 0) {
      parts.push(
        `• Most Frequently Reported FAERS Events: ${fda.reportedEvents
          .map((e) => `${e.term.toLowerCase()} (${e.count})`)
          .join(', ')}`
      );
      parts.push(
        'Note: openFDA adverse event reports represent submitted reports and do NOT prove that the medicine caused these reactions.'
      );
    }
  }

  parts.push(
    'Medical Safety Notice: This information is for general patient education only—not a medical diagnosis or prescription. Never stop or change a prescribed medication without consulting a licensed healthcare professional.'
  );

  return `${parts.join('\n\n')}${buildSourceLinksFooter(knowledge)}`;
}
