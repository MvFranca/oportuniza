export type LibrasVideoId =
  | "cadastro-candidato"
  | "cadastro-empresa"
  | "candidatura";

export interface LibrasInstruction {
  id: LibrasVideoId;
  title: string;
  transcript: string;
}

/** Instruções curtas para o VLibras traduzir. */
export const LIBRAS_INSTRUCTIONS: Record<LibrasVideoId, LibrasInstruction> = {
  "cadastro-candidato": {
    id: "cadastro-candidato",
    title: "Cadastro de candidato",
    transcript:
      "Preencha nome, e-mail, senha, telefone e cidade. Conte um pouco sobre você, marque suas necessidades de acessibilidade, autorize o uso dos dados e confirme o cadastro.",
  },
  "cadastro-empresa": {
    id: "cadastro-empresa",
    title: "Cadastro de empresa",
    transcript:
      "Informe o nome da empresa, e-mail, senha, cidade e UF. Descreva as adaptações oferecidas, marque os critérios de acessibilidade, autorize o uso dos dados e conclua o cadastro.",
  },
  candidatura: {
    id: "candidatura",
    title: "Como se candidatar",
    transcript:
      "Confira seus dados, escreva uma apresentação breve, autorize o compartilhamento com a empresa e envie a candidatura. O status aparece em Minhas candidaturas.",
  },
};

/** @deprecated Use LIBRAS_INSTRUCTIONS */
export const LIBRAS_VIDEOS = LIBRAS_INSTRUCTIONS;

export function getLibrasVideo(id: LibrasVideoId): LibrasInstruction {
  return LIBRAS_INSTRUCTIONS[id];
}

export function getLibrasInstruction(id: LibrasVideoId): LibrasInstruction {
  return LIBRAS_INSTRUCTIONS[id];
}
