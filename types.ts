

export type AppStep = 'UPLOAD' | 'CALIBRATION' | 'CONFIG' | 'READY';

export type ShapeType =
  // Construção & Cômodos
  | 'garage' | 'standard' | 'high_ceiling' | 'superior'
  | 'kitchen' | 'bathroom' | 'lavabo'
  // Fachada
  | 'facade_door' | 'facade_window' | 'facade_marquise' | 'facade_cladding' | 'facade_3d' | 'facade_slats'
  // Cobertura
  | 'roof_fiber' | 'roof_thermo' | 'roof_slab' | 'roof_ceramic' | 'roof_ceramic_no_ceiling' | 'roof_ceramic_ceiling'
  // REFACTOR: Generic Roof Tools
  | 'roof_base' | 'pergola' | 'eaves' | 'marquise'
  // Esquadrias
  | 'frame_door' | 'frame_window'
  // Exterior
  | 'terrain' | 'retaining_wall' | 'wall' | 'gate'
  | 'clean_ground' | 'earthwork'
  | 'pool' | 'deck' | 'porcelain_floor' | 'sidewalk' | 'grass' | 'garden'
  // Projetos & Extras (Visual Boards)
  | 'project_board' | 'extras_board'
  // Legacy Shapes (keeping for compatibility if needed, but boards replace them)
  | 'proj_arch' | 'proj_eng' | 'proj_legal'
  | 'extra_solar' | 'extra_ac' | 'extra_landscaping' | 'extra_pool_heat' | 'extra_cleaning' | 'extra_furniture';

// Distinguish between Area-based shapes (Polygon), Linear shapes (Lines), and Point icons
export type DrawMode = 'polygon' | 'line' | 'icon';

export type ToolMode = 'select' | 'pen' | 'line_pen' | 'icon_stamp' | 'scale' | 'measure' | 'pan';

export interface Shape {
  id: string;
  type: ShapeType;
  drawMode: DrawMode;
  points: number[];
  label: string;

  // Geometric Data
  width: number; // fallback/unused mostly
  height: number; // fallback/unused mostly

  // --- Specific Logic Properties ---
  overrideValue?: number; // User manually typed Area (m2) or Length (m)

  // Linear specific
  customHeight?: number; // For linear items (Door height, Window height, Wall height)

  // Construction specific
  hasSlab?: boolean; // Laje Checkbox per item

  // Material/Spec specific
  customSpec?: string; // To store specific selection (e.g. "Alumínio Gold", "Vinil", "Alvenaria", "Alambrado")

  // Cost specific
  customCost?: number; // For items with editable unit cost (e.g. Porcelanato R$ 70)

  // Engineering specific
  earthworkVolume?: number; // Volume de terra (m3) for retaining walls
  earthworkType?: 'cut' | 'fill'; // Colocar (fill) ou Retirar (cut)
  hasCleaning?: boolean; // Limpeza Vegetal for Terrain


  // Board Data
  data?: {
    items: string[];
  };
  rotation?: number; // fallback/unused mostly

  // New per-item structure config
  structuralSystem?: 'concreto' | 'alvenaria_estrutural';

  // Roof Refactor Props
  roofMaterial?: 'fiber' | 'thermo' | 'slab' | 'ceramic_no_ceiling' | 'ceramic_ceiling';
  pergolaMaterial?: 'wood' | 'steel' | 'aluminum';
  isPergolaCovered?: boolean;
}

export interface CalibrationData {
  scale: number; // pixels per meter
  isCalibrated: boolean;
}

export interface CUBFactors {
  // Factors relative to CUB/SP
  GAR: number; PAD: number; ALTO: number; SUP: number;
  PINTURA_ALTO: number;
  ELETRICA_ALTO: number;
  GESSO_COM: number;
  BANCADA_QUARTZO: number;
  // Facade
  FAC_SIMPLES: number; FAC_NORMAL: number; FAC_SOFISTICADA: number;
  // Frames
  ESQ_MEDIO: number; ESQ_AMPLO: number;
  // Structure
  ALVENARIA_ESTRUTURAL: number;
  FUNDACAO_PCT: number;
  // Projects
  PROJ_ARQ: number; PROJ_COMP: number;
}

export interface CalculationInput {
  appMode?: 'advanced' | 'simplified';
  // Configurações Gerais (Settings Modal)
  estadoFator: number;
  // tipoCasa derived from shapes (Superior present = Sobrado)
  // sistemaEstrutural moved to Shape
  // incluirFundacao moved to implicit per shape

  // Contadores (Manual inputs fallback)
  qtdCozinhas: number;
  qtdBanheiros: number;
  qtdLavabos: number;

  // Acabamentos (Settings Modal)
  padraoAcabamento: number;
  acabamentoPintura: 'normal' | 'alto';
  acabamentoEletrica: 'alto' | 'medio' | 'premium';
  acabamentoGesso: 'sim' | 'nao';
  acabamentoMetais: 'alto' | 'medio' | 'premium';
  acabamentoBancada: 'granito' | 'quartzo';
  acabamentoEsquadria: 'normal' | 'alto';
  valorPiso: number;

  // Exterior Specs
  // Note: Most specific exterior logic moved to Shape properties, 
  // but Topography helps default estimates if needed.
  topografia: 'plano' | 'leve' | 'medio' | 'forte';

  // Exterior Defaults (Global)
  areaTerreno: number;  // Facade & Roof
  tipoMuro?: 'alvenaria' | 'alambrado';
  incluirPortao?: boolean;
  // Excess Roof Override
  beiralArea?: number; // User override for excess roof area
  estilo_fachada?: 'simples' | 'normal' | 'sofisticada';
  porta_entrada_tipo?: 'aluminio' | 'alum_ripado' | 'madeira' | 'acm';
  tipo_vidro_fachada?: 'gold' | 'pele_vidro';

  // Projetos & Extras Options
  aquecimentoSolar: boolean;
  tipoSolar: 'prep' | 'completo' | 'both'; // both for prep + sistema
  fotovoltaica: boolean;

  infraArCondicionado: boolean;
  qtdPontosAr: number;

  paisagismo: boolean;
  tipoPaisagismo: 'basico' | 'completo';

  aquecimentoPiscina: boolean;
  tipoPiscina: 'vinil' | 'revestida';

  marcenaria: boolean;
  padraoMarcenaria: 'medio' | 'alto';

  limpezaFinal: boolean;
  documentacaoObra: boolean;
  engenheiroObra: boolean;

  // Legacy/Unused (kept for strict ref if needed but prefer above)
  hasTopography: boolean;
  hasArchitectural: boolean;
  hasInteriors: boolean;
  interiorsCount: number;
  hasSondagem: boolean;
  hasStructural: boolean;
  hasElectrical: boolean;
  hasHydraulic: boolean;
  hasBankEngineering: boolean;
  hasLegalFees: boolean;

  // Extras - Energy & Climate
  // Mobilia
  // (marcenaria and padraoMarcenaria defined in Extras Options above)

  furnitureCounts: {
    kitchen: number;
    gourmet: number;
    living: number;
    dining: number;
    laundry: number;
    pantry: number;
    bedroom: number;
    closet: number;
    linen: number; // Rouparia
    bathroom: number;
    lavabo: number;
    office: number;
  };

  // Board Arrays (checkboxes from UI)
  boardProjects: string[];
  boardExtras: string[];

  // Simplified Mode Manual Inputs
  manualAreas?: {
    garagem: number;
    padrao: number;
    alto: number;
    superior: number;
    terreno: number;
    beiral: number;
    // Laje options
    lajeGaragem: boolean;
    lajePadrao: boolean;
    lajeAlto: boolean;
    lajeSuperior: boolean;
    lajeBeiral: boolean;
    // Roof types
    telhadoGaragem: string;
    telhadoPadrao: string;
    telhadoAlto: string;
    telhadoSuperior: string;
    // Facade details
    facadeMarquise: number;
    facade3D: number;
    facadePorcelain: number;
    facadeStone: number;
    facadeSlats: number;
    // Exterior details
    limpezaTerreno: boolean;
    volumeTerra: number;
    arrimoArea: number;
    arrimoAltura: number;
    muroPerimetro: number;
    muroAreaFace: number;
    // Calçada
    tipoCalcada: 'concreto' | 'pedra_portuguesa';
    areaCalcada: number;
    // Escada
    tipoEscada: 'simples' | 'plissada';
    incluirFundacao: boolean;
    sistemaEstrutural: 'concreto' | 'alvenaria_estrutural';
    tipoCasa: '1.0' | '1.1'; // 1.0 = Térrea, 1.1 = Sobrado
  };
  sondagemHoles?: number;
  hasTaxasAlvaras?: boolean;
  energiaFotovoltaica?: boolean;
  marcenariaSobMedida?: boolean;
}

export type AppMode = 'advanced' | 'simplified';

export interface CalculationResult {
  totalGeral: number;
  areaTotal: number;
  prazoMeses: number;
  custoCasa: number;
  custoExterno: number;
  custoProjetos: number;
  custoExtras: number;
  detalhes: {
    estrutura: number;
    complementos: number; // New field for Fund + Roof + Room Deltas
    acabamento: number;
    fachada: number;
    esquadrias: number;
    muros: number;
    lazer: number;
    projetosTecnicos: number;
    taxas: number;
    moveis: number;
    energia: number;
  };
  breakdown: Array<{ id: string; label: string; value: number; category: string }>;

  // Debug / Step-by-Step Data
  calculationDebug?: {
    b91: {
      curveValue: number;
      finishFactor: number;
      finalValue: number;
    };
    weightedArea: {
      total: number;
      items: Array<{ type: string; area: number; factor: number; result: number }>;
    };
    roof: {
      total: number;
      items: Array<{ type: string; area: number; factor: number; value: number }>;
    };
    foundation: {
      value: number;
      formula: string;
    };
  };
}