export const ACCESSIBILITY_CRITERIA = [
  {
    id: "acessibilidade-fisica",
    label: "Acessibilidade física",
    description: "Rampas, elevadores, banheiros adaptados e circulação livre.",
  },
  {
    id: "jornada-flexivel",
    label: "Jornada flexível",
    description: "Horários ajustáveis para consultas e tratamentos.",
  },
  {
    id: "ferramentas-assistivas",
    label: "Ferramentas assistivas",
    description: "Equipamentos e softwares assistivos fornecidos pela empresa.",
  },
  {
    id: "interprete-libras",
    label: "Intérprete de Libras",
    description: "Comunicação em Libras no dia a dia e em reuniões.",
  },
  {
    id: "trabalho-remoto",
    label: "Trabalho remoto",
    description: "Atuação total ou parcialmente a distância.",
  },
  {
    id: "leitor-de-tela",
    label: "Sistemas compatíveis com leitor de tela",
    description: "Ferramentas internas testadas com leitores de tela.",
  },
  {
    id: "transporte-adaptado",
    label: "Transporte adaptado",
    description: "Auxílio ou transporte acessível para deslocamento.",
  },
  {
    id: "capacitacao-inclusiva",
    label: "Capacitação inclusiva",
    description: "Treinamento da equipe sobre inclusão e convivência.",
  },
] as const;

export const CRITERION_IDS = new Set<string>(
  ACCESSIBILITY_CRITERIA.map((criterion) => criterion.id),
);
