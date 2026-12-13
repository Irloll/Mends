export type LightingMode = 'daylight' | 'sunset' | 'night';

export interface TourStage {
  id: string;
  index: number;
  title: string;
  shortLabel: string;
  serviceFocus: string;
  cameraNote: string;
  referenceImage: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  hotspotPosition: [number, number, number];
  zone: 'interior' | 'exterior';
  /** Optional custom spline waypoints for arrival from interior/exterior */
  approachWaypoints?: [number, number, number][];
}

export const TOUR_STAGES: TourStage[] = [
  {
    id: 'entrada',
    index: 1,
    title: 'Entrada — Hub Central',
    shortLabel: '1. Entrada',
    serviceFocus: 'House Renovation',
    cameraNote:
      'Visão panorâmica inicial conectando a parede estrutural em corte, transição de pisos, cozinha, sala e portas de vidro para o deck.',
    referenceImage: '/assets/aistudio/Img1_ac5efb2f.jpeg',
    cameraPosition: [0.22, 1.56, 6.75],
    cameraTarget: [0.15, 1.38, -2.2],
    fov: 50,
    hotspotPosition: [0.1, 1.15, 3.65],
    zone: 'interior',
  },
  {
    id: 'parede-escada',
    index: 2,
    title: 'Parede em Corte & Escada',
    shortLabel: '2. Parede & Escada',
    serviceFocus: 'General Framing',
    cameraNote:
      'Aproximação lateral destacando montantes de madeira, prumo, eletrodutos metálicos, isolamento térmico e acesso à escada em carvalho.',
    referenceImage: '/assets/aistudio/Img3_2d616c2c.jpeg',
    cameraPosition: [-0.25, 1.52, 5.95],
    cameraTarget: [-2.85, 1.48, 2.35],
    fov: 50,
    hotspotPosition: [-1.95, 1.62, 3.1],
    zone: 'interior',
  },
  {
    id: 'corredor-cozinha',
    index: 3,
    title: 'Corredor e Cozinha',
    shortLabel: '3. Piso & Cozinha',
    serviceFocus: 'Flooring & Tiling',
    cameraNote:
      'Câmera mais baixa destacando o encontro milimétrico entre madeira e porcelanato, ilha em mármore cascata e backsplash cerâmico.',
    referenceImage: '/assets/aistudio/Img4_5201a731.jpeg',
    cameraPosition: [1.02, 1.12, 5.55],
    cameraTarget: [2.65, 1.22, 1.15],
    fov: 48,
    hotspotPosition: [0.92, 0.32, 2.35],
    zone: 'interior',
  },
  {
    id: 'vista-superior',
    index: 4,
    title: 'Vista Superior — Forro',
    shortLabel: '4. Forro & Luz',
    serviceFocus: 'Drop Ceiling',
    cameraNote:
      'Inclinação suave para cima evidenciando as sancas rebaixadas, iluminação indireta em LED 3000K e nuvem suspensa sobre a ilha.',
    referenceImage: '/assets/aistudio/Img5_68e9f485.jpeg',
    cameraPosition: [-0.08, 1.32, 5.15],
    cameraTarget: [0.15, 2.98, 0.35],
    fov: 56,
    hotspotPosition: [-0.35, 3.12, 2.45],
    zone: 'interior',
  },
  {
    id: 'sala-jantar',
    index: 5,
    title: 'Sala de Estar & Jantar',
    shortLabel: '5. Sala & Vidro',
    serviceFocus: 'Living Integration',
    cameraNote:
      'Avanço pelo living e sala de jantar em direção às portas de vidro panorâmicas totalmente integradas ao jardim.',
    referenceImage: '/assets/aistudio/Img2_c34fc803.jpeg',
    cameraPosition: [0.18, 1.36, 1.75],
    cameraTarget: [-0.15, 1.18, -5.2],
    fov: 50,
    hotspotPosition: [-1.45, 0.95, -1.55],
    zone: 'interior',
  },
  {
    id: 'area-externa',
    index: 6,
    title: 'Área Externa & Deck (180°)',
    shortLabel: '6. Deck 180°',
    serviceFocus: 'Decking & Facade',
    cameraNote:
      'Passagem pelas portas de vidro até o deck de madeira com giro de 180° revelando a fachada traseira e o espaço gourmet.',
    referenceImage: '/assets/aistudio/Img6_d938f415.jpeg',
    cameraPosition: [-2.45, 1.92, -9.85],
    cameraTarget: [0.55, 2.05, -2.0],
    fov: 48,
    hotspotPosition: [0.2, 1.05, -6.35],
    zone: 'exterior',
    approachWaypoints: [
      [0.15, 1.52, -2.8],
      [0.1, 1.58, -5.6],
      [-1.35, 1.78, -8.4],
    ],
  },
];
