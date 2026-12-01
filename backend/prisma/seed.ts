import { hash } from "bcryptjs";
import { PrismaClient, type ApplicationStatus } from "@prisma/client";

import { ACCESSIBILITY_CRITERIA } from "../src/auth/criteria";

const prisma = new PrismaClient();

const PASSWORD = "oportuniza123";

const ALL_CRITERIA = ACCESSIBILITY_CRITERIA.map((c) => c.id);

function pick<T>(items: readonly T[], count: number): T[] {
  return items.slice(0, Math.min(count, items.length));
}

async function main() {
  const passwordHash = await hash(PASSWORD, 10);

  for (const criterion of ACCESSIBILITY_CRITERIA) {
    await prisma.accessibilityCriterion.upsert({
      where: { id: criterion.id },
      create: criterion,
      update: {
        label: criterion.label,
        description: criterion.description,
      },
    });
  }

  // Limpa dados de negócio para reseed completo (critérios permanecem).
  await prisma.application.deleteMany();
  await prisma.jobCriterion.deleteMany();
  await prisma.job.deleteMany();
  await prisma.candidateNeed.deleteMany();
  await prisma.companyAccessibility.deleteMany();
  await prisma.candidate.deleteMany();
  await prisma.company.deleteMany();

  const companies = [
    {
      id: "vale-tech",
      name: "Vale Tech Sistemas",
      city: "Maceió",
      state: "AL",
      about:
        "Fábrica de software com times remotos e ferramentas auditadas para leitores de tela.",
      email: "inclusao@valetech.example",
      accessibility: [
        "trabalho-remoto",
        "leitor-de-tela",
        "ferramentas-assistivas",
        "jornada-flexivel",
        "interprete-libras",
      ],
    },
    {
      id: "nordeste-log",
      name: "Nordeste Log",
      city: "Arapiraca",
      state: "AL",
      about:
        "Operadora logística com centro de distribuição totalmente adaptado e programa interno de inclusão.",
      email: "rh@nordestelog.example",
      accessibility: [
        "acessibilidade-fisica",
        "jornada-flexivel",
        "ferramentas-assistivas",
        "leitor-de-tela",
        "interprete-libras",
        "transporte-adaptado",
        "capacitacao-inclusiva",
      ],
    },
    {
      id: "contaviva",
      name: "ContaViva Contabilidade",
      city: "Arapiraca",
      state: "AL",
      about:
        "Escritório contábil em prédio térreo acessível, com jornada flexível para toda a equipe.",
      email: "vagas@contaviva.example",
      accessibility: [
        "acessibilidade-fisica",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
    },
    {
      id: "rede-sertao",
      name: "Rede Sertão Varejo",
      city: "Palmeira dos Índios",
      state: "AL",
      about:
        "Rede de lojas com lideranças treinadas em Libras e apoio de intérprete presencial.",
      email: "pessoas@redesertao.example",
      accessibility: [
        "interprete-libras",
        "acessibilidade-fisica",
        "ferramentas-assistivas",
      ],
    },
    {
      id: "saude-mais",
      name: "Saúde Mais Clínica",
      city: "Maceió",
      state: "AL",
      about:
        "Rede de clínicas com acessibilidade física, intérprete de Libras e sistemas internos com leitor de tela.",
      email: "rh@saudemais.example",
      accessibility: [
        "acessibilidade-fisica",
        "interprete-libras",
        "leitor-de-tela",
        "jornada-flexivel",
        "transporte-adaptado",
      ],
    },
    {
      id: "edu-livre",
      name: "EduLivre Ensino",
      city: "Maceió",
      state: "AL",
      about:
        "Plataforma de educação a distância com conteúdo em Libras e materiais acessíveis.",
      email: "equipe@edulivre.example",
      accessibility: [
        "trabalho-remoto",
        "interprete-libras",
        "leitor-de-tela",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
    },
    {
      id: "agro-campo",
      name: "AgroCampo Alimentos",
      city: "Penedo",
      state: "AL",
      about:
        "Indústria de alimentos com planta adaptada, transporte assistido e capacitação inclusiva.",
      email: "trabalhe@agrocampo.example",
      accessibility: [
        "acessibilidade-fisica",
        "transporte-adaptado",
        "capacitacao-inclusiva",
        "jornada-flexivel",
      ],
    },
    {
      id: "finan-norte",
      name: "FinanNorte Crédito",
      city: "Recife",
      state: "PE",
      about:
        "Fintech nordestina com atendimento híbrido, ferramentas assistivas e cultura de inclusão.",
      email: "carreiras@finannorte.example",
      accessibility: [
        "trabalho-remoto",
        "ferramentas-assistivas",
        "leitor-de-tela",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
    },
    {
      id: "hotel-mar",
      name: "Hotel Mar Aberto",
      city: "Maceió",
      state: "AL",
      about:
        "Hotelaria com rotas acessíveis, balcão rebaixado e equipe treinada em Libras.",
      email: "rh@hotelmaraberto.example",
      accessibility: [
        "acessibilidade-fisica",
        "interprete-libras",
        "capacitacao-inclusiva",
        "transporte-adaptado",
      ],
    },
    {
      id: "code-alagoas",
      name: "Code Alagoas",
      city: "Arapiraca",
      state: "AL",
      about:
        "Estúdio de produto digital 100% remoto, com onboarding acessível e mentoria inclusiva.",
      email: "hello@codealagoas.example",
      accessibility: [
        "trabalho-remoto",
        "leitor-de-tela",
        "ferramentas-assistivas",
        "jornada-flexivel",
        "interprete-libras",
        "capacitacao-inclusiva",
      ],
    },
  ] as const;

  for (const company of companies) {
    await prisma.company.create({
      data: {
        id: company.id,
        name: company.name,
        city: company.city,
        state: company.state,
        about: company.about,
        email: company.email,
        passwordHash,
        consentAt: new Date("2026-08-01"),
        accessibility: {
          create: company.accessibility.map((criterionId) => ({
            criterionId,
          })),
        },
      },
    });
  }

  const candidates = [
    {
      id: "candidato-camila",
      name: "Camila Duarte",
      email: "camila.duarte@email.com",
      phone: "(82) 98888-1010",
      city: "Arapiraca, AL",
      about:
        "Técnica em Administração, cega desde o nascimento. Navega com leitor de tela e busca sistemas acessíveis.",
      needs: ["leitor-de-tela", "ferramentas-assistivas", "jornada-flexivel"],
    },
    {
      id: "candidato-joao",
      name: "João Pedro Nunes",
      email: "joao.nunes@email.com",
      phone: "(82) 99111-2020",
      city: "Maceió, AL",
      about:
        "Surdo, fluente em Libras. Experiência em atendimento e organização de estoque.",
      needs: ["interprete-libras", "acessibilidade-fisica", "capacitacao-inclusiva"],
    },
    {
      id: "candidato-ana",
      name: "Ana Beatriz Lima",
      email: "ana.lima@email.com",
      phone: "(82) 99222-3030",
      city: "Palmeira dos Índios, AL",
      about:
        "Cadeirante, formada em Contabilidade. Prefere escritórios térreos e jornada flexível.",
      needs: [
        "acessibilidade-fisica",
        "jornada-flexivel",
        "transporte-adaptado",
      ],
    },
    {
      id: "candidato-rafael",
      name: "Rafael Souza",
      email: "rafael.souza@email.com",
      phone: "(81) 99333-4040",
      city: "Recife, PE",
      about:
        "Desenvolvedor frontend com baixa visão. Trabalha bem em remoto com leitores e alto contraste.",
      needs: ["trabalho-remoto", "leitor-de-tela", "ferramentas-assistivas"],
    },
    {
      id: "candidato-lucia",
      name: "Lúcia Ferreira",
      email: "lucia.ferreira@email.com",
      phone: "(82) 99444-5050",
      city: "Penedo, AL",
      about:
        "Técnica de enfermagem com mobilidade reduzida. Busca clínicas acessíveis e transporte adaptado.",
      needs: [
        "acessibilidade-fisica",
        "transporte-adaptado",
        "jornada-flexivel",
      ],
    },
    {
      id: "candidato-bruno",
      name: "Bruno Almeida",
      email: "bruno.almeida@email.com",
      phone: "(82) 99555-6060",
      city: "Maceió, AL",
      about:
        "Designer de interfaces neurodivergente. Precisa de jornada flexível e trabalho remoto.",
      needs: ["jornada-flexivel", "trabalho-remoto", "capacitacao-inclusiva"],
    },
    {
      id: "candidato-mariana",
      name: "Mariana Costa",
      email: "mariana.costa@email.com",
      phone: "(82) 99666-7070",
      city: "Arapiraca, AL",
      about:
        "Professora de Libras e pedagogia. Quer atuar em educação inclusiva e conteúdo digital.",
      needs: ["interprete-libras", "trabalho-remoto", "capacitacao-inclusiva"],
    },
    {
      id: "candidato-diego",
      name: "Diego Martins",
      email: "diego.martins@email.com",
      phone: "(82) 99777-8080",
      city: "Maceió, AL",
      about:
        "Operador de logística com deficiência auditiva. Busca ambientes com Libras e capacitação.",
      needs: [
        "interprete-libras",
        "acessibilidade-fisica",
        "transporte-adaptado",
        "capacitacao-inclusiva",
      ],
    },
    {
      id: "candidato-helena",
      name: "Helena Rocha",
      email: "helena.rocha@email.com",
      phone: "(82) 99888-9090",
      city: "Maceió, AL",
      about:
        "Analista de dados com deficiência visual. Domina planilhas e ferramentas com leitor de tela.",
      needs: ["leitor-de-tela", "trabalho-remoto", "ferramentas-assistivas"],
    },
    {
      id: "candidato-paulo",
      name: "Paulo Henrique Dias",
      email: "paulo.dias@email.com",
      phone: "(82) 98901-1111",
      city: "Arapiraca, AL",
      about:
        "Auxiliar administrativo com mobilidade reduzida. Experiência em RH e rotinas de escritório.",
      needs: [
        "acessibilidade-fisica",
        "jornada-flexivel",
        "ferramentas-assistivas",
      ],
    },
    {
      id: "candidato-sofia",
      name: "Sofia Mendes",
      email: "sofia.mendes@email.com",
      phone: "(81) 98802-2222",
      city: "Recife, PE",
      about:
        "Atendente de hotelaria fluente em Libras e português. Experiência com público diverso.",
      needs: ["interprete-libras", "acessibilidade-fisica", "capacitacao-inclusiva"],
    },
    {
      id: "candidato-igor",
      name: "Igor Teixeira",
      email: "igor.teixeira@email.com",
      phone: "(82) 98703-3333",
      city: "Maceió, AL",
      about:
        "QA de software. Usa leitor de tela e busca times com cultura inclusiva e remoto.",
      needs: [
        "trabalho-remoto",
        "leitor-de-tela",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
    },
  ] as const;

  for (const candidate of candidates) {
    await prisma.candidate.create({
      data: {
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        passwordHash,
        phone: candidate.phone,
        city: candidate.city,
        about: candidate.about,
        consentAt: new Date("2026-08-01"),
        needs: {
          create: candidate.needs.map((criterionId) => ({ criterionId })),
        },
      },
    });
  }

  const jobs = [
    {
      id: "job-suporte-remoto",
      slug: "suporte-remoto",
      title: "Analista de Suporte Remoto",
      companyId: "vale-tech",
      fieldArea: "tecnologia",
      location: "Remoto (Brasil)",
      modality: "remoto" as const,
      contractType: "clt" as const,
      salary: "R$ 3.200 a R$ 4.100",
      summary:
        "Atendimento a clientes por chat e chamados, em sistemas internos auditados para leitores de tela.",
      criteria: [
        "trabalho-remoto",
        "leitor-de-tela",
        "ferramentas-assistivas",
        "jornada-flexivel",
      ],
      activities: [
        "Responder chamados de suporte nível 1 e 2",
        "Registrar e acompanhar incidentes",
        "Documentar soluções na base de conhecimento",
      ],
      requirements: [
        "Experiência com atendimento ao cliente",
        "Boa comunicação escrita",
        "Conhecimento básico de redes e sistemas",
      ],
      createdAt: new Date("2026-08-12"),
    },
    {
      id: "job-assistente-adm",
      slug: "assistente-adm",
      title: "Assistente Administrativo",
      companyId: "nordeste-log",
      fieldArea: "administrativo",
      location: "Arapiraca, AL",
      modality: "hibrido" as const,
      contractType: "clt" as const,
      salary: "R$ 2.200 a R$ 2.600",
      summary:
        "Rotinas administrativas com possibilidade de dias em casa e materiais em formato acessível.",
      criteria: [
        "jornada-flexivel",
        "acessibilidade-fisica",
        "ferramentas-assistivas",
        "leitor-de-tela",
      ],
      activities: [
        "Organizar documentos e planilhas",
        "Apoiar o setor de pessoal",
        "Controlar agenda de reuniões",
      ],
      requirements: ["Ensino médio completo", "Pacote Office básico"],
      createdAt: new Date("2026-08-18"),
    },
    {
      id: "job-estagio-dados",
      slug: "estagio-dados",
      title: "Estágio em Análise de Dados",
      companyId: "vale-tech",
      fieldArea: "tecnologia",
      location: "Maceió, AL",
      modality: "remoto" as const,
      contractType: "estagio" as const,
      salary: "Bolsa de R$ 1.400",
      summary:
        "Apoio à construção de relatórios, com onboarding gravado em Libras e mentoria semanal.",
      criteria: [
        "trabalho-remoto",
        "jornada-flexivel",
        "interprete-libras",
        "leitor-de-tela",
      ],
      activities: [
        "Organizar bases de dados",
        "Montar relatórios e painéis simples",
        "Apoiar o time de produto com análises",
      ],
      requirements: [
        "Cursando superior em área de dados ou TI",
        "Noções de planilhas",
      ],
      createdAt: new Date("2026-08-20"),
    },
    {
      id: "job-analista-fiscal",
      slug: "analista-fiscal",
      title: "Analista Fiscal Júnior",
      companyId: "contaviva",
      fieldArea: "administrativo",
      location: "Arapiraca, AL",
      modality: "hibrido" as const,
      contractType: "clt" as const,
      salary: "R$ 2.800 a R$ 3.400",
      summary:
        "Apuração de tributos e rotinas fiscais em escritório térreo acessível, com horário ajustável.",
      criteria: [
        "acessibilidade-fisica",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
      activities: [
        "Apurar impostos mensais de clientes",
        "Emitir e conferir guias e obrigações acessórias",
        "Atender clientes por telefone, e-mail ou chat",
      ],
      requirements: [
        "Superior cursando ou completo em Contabilidade",
        "Noções de legislação tributária",
      ],
      createdAt: new Date("2026-08-22"),
    },
    {
      id: "job-atendente-loja",
      slug: "atendente-loja",
      title: "Atendente de Loja",
      companyId: "rede-sertao",
      fieldArea: "atendimento",
      location: "Palmeira dos Índios, AL",
      modality: "presencial" as const,
      contractType: "clt" as const,
      salary: "R$ 1.800 + comissão",
      summary:
        "Atendimento ao público em loja com balcão rebaixado e apoio de intérprete de Libras.",
      criteria: [
        "interprete-libras",
        "acessibilidade-fisica",
        "ferramentas-assistivas",
      ],
      activities: [
        "Atender e orientar clientes na loja",
        "Organizar vitrines e produtos",
        "Registrar vendas no sistema",
      ],
      requirements: [
        "Ensino médio completo",
        "Gosto por atendimento ao público",
      ],
      createdAt: new Date("2026-08-25"),
    },
    {
      id: "job-auxiliar-estoque",
      slug: "auxiliar-estoque",
      title: "Auxiliar de Estoque",
      companyId: "nordeste-log",
      fieldArea: "operacoes",
      location: "Arapiraca, AL",
      modality: "presencial" as const,
      contractType: "clt" as const,
      salary: "R$ 1.900 + benefícios",
      summary:
        "Conferência e organização de mercadorias em centro de distribuição adaptado.",
      criteria: [
        "acessibilidade-fisica",
        "interprete-libras",
        "transporte-adaptado",
        "capacitacao-inclusiva",
      ],
      activities: [
        "Conferir recebimento de mercadorias",
        "Organizar endereçamento no estoque",
        "Apoiar a separação de pedidos",
      ],
      requirements: [
        "Ensino médio completo",
        "Noções de organização de estoque",
      ],
      createdAt: new Date("2026-08-28"),
    },
    {
      id: "job-recepcao-clinica",
      slug: "recepcao-clinica",
      title: "Recepcionista de Clínica",
      companyId: "saude-mais",
      fieldArea: "saude",
      location: "Maceió, AL",
      modality: "presencial" as const,
      contractType: "clt" as const,
      salary: "R$ 2.100 a R$ 2.500",
      summary:
        "Recepção e agendamento em clínica com rotas acessíveis e intérprete de Libras.",
      criteria: [
        "acessibilidade-fisica",
        "interprete-libras",
        "jornada-flexivel",
        "transporte-adaptado",
      ],
      activities: [
        "Receber pacientes e acompanhar agendamentos",
        "Atualizar prontuários no sistema",
        "Orientar fluxos de atendimento",
      ],
      requirements: ["Ensino médio completo", "Boa comunicação"],
      createdAt: new Date("2026-09-02"),
    },
    {
      id: "job-tutor-ead",
      slug: "tutor-ead",
      title: "Tutor(a) EAD Inclusivo",
      companyId: "edu-livre",
      fieldArea: "educacao",
      location: "Remoto (Brasil)",
      modality: "remoto" as const,
      contractType: "pj" as const,
      salary: "R$ 2.500 a R$ 3.200",
      summary:
        "Tutoria em cursos online com materiais em Libras e suporte a leitores de tela.",
      criteria: [
        "trabalho-remoto",
        "interprete-libras",
        "leitor-de-tela",
        "jornada-flexivel",
      ],
      activities: [
        "Acompanhar fóruns e dúvidas dos alunos",
        "Revisar materiais para acessibilidade",
        "Participar de lives e plantões",
      ],
      requirements: [
        "Experiência em educação ou Libras",
        "Boa comunicação escrita",
      ],
      createdAt: new Date("2026-09-05"),
    },
    {
      id: "job-operador-producao",
      slug: "operador-producao",
      title: "Operador(a) de Produção",
      companyId: "agro-campo",
      fieldArea: "operacoes",
      location: "Penedo, AL",
      modality: "presencial" as const,
      contractType: "clt" as const,
      salary: "R$ 1.850 + VT adaptado",
      summary:
        "Linha de produção com planta adaptada, transporte assistido e capacitação inclusiva.",
      criteria: [
        "acessibilidade-fisica",
        "transporte-adaptado",
        "capacitacao-inclusiva",
        "jornada-flexivel",
      ],
      activities: [
        "Operar equipamentos da linha",
        "Conferir qualidade do lote",
        "Registrar apontamentos de produção",
      ],
      requirements: ["Ensino fundamental completo", "Disponibilidade de turnos"],
      createdAt: new Date("2026-09-08"),
    },
    {
      id: "job-analista-credito",
      slug: "analista-credito",
      title: "Analista de Crédito",
      companyId: "finan-norte",
      fieldArea: "administrativo",
      location: "Recife, PE / Remoto",
      modality: "hibrido" as const,
      contractType: "clt" as const,
      salary: "R$ 3.500 a R$ 4.800",
      summary:
        "Análise de propostas com sistemas acessíveis e regime híbrido flexível.",
      criteria: [
        "trabalho-remoto",
        "leitor-de-tela",
        "ferramentas-assistivas",
        "jornada-flexivel",
      ],
      activities: [
        "Avaliar risco de crédito",
        "Emitir pareceres",
        "Acompanhar indicadores da carteira",
      ],
      requirements: [
        "Superior em Administração, Economia ou afins",
        "Excel intermediário",
      ],
      createdAt: new Date("2026-09-10"),
    },
    {
      id: "job-camareira",
      slug: "camareira-acessivel",
      title: "Camareira / Camareiro",
      companyId: "hotel-mar",
      fieldArea: "operacoes",
      location: "Maceió, AL",
      modality: "presencial" as const,
      contractType: "clt" as const,
      salary: "R$ 1.700 + benefícios",
      summary:
        "Manutenção de apartamentos em hotel com rotas acessíveis e equipe treinada em Libras.",
      criteria: [
        "acessibilidade-fisica",
        "interprete-libras",
        "capacitacao-inclusiva",
      ],
      activities: [
        "Organizar apartamentos",
        "Reabastecer amenities",
        "Reportar manutenção",
      ],
      requirements: ["Experiência em hotelaria ou limpeza"],
      createdAt: new Date("2026-09-12"),
    },
    {
      id: "job-dev-frontend",
      slug: "dev-frontend-acessivel",
      title: "Desenvolvedor(a) Frontend",
      companyId: "code-alagoas",
      fieldArea: "tecnologia",
      location: "Remoto (Brasil)",
      modality: "remoto" as const,
      contractType: "pj" as const,
      salary: "R$ 5.000 a R$ 7.500",
      summary:
        "Construção de interfaces acessíveis (WCAG) em time 100% remoto e inclusivo.",
      criteria: pick(ALL_CRITERIA, 6),
      activities: [
        "Implementar interfaces em React",
        "Garantir conformidade WCAG",
        "Pair programming e code review",
      ],
      requirements: [
        "Experiência com React/TypeScript",
        "Noções de acessibilidade web",
      ],
      createdAt: new Date("2026-09-15"),
    },
    {
      id: "job-qa-acessivel",
      slug: "qa-acessibilidade",
      title: "Analista de QA Acessibilidade",
      companyId: "code-alagoas",
      fieldArea: "tecnologia",
      location: "Remoto (Brasil)",
      modality: "remoto" as const,
      contractType: "clt" as const,
      salary: "R$ 4.200 a R$ 5.800",
      summary:
        "Testes manuais e automatizados com foco em leitor de tela e teclado.",
      criteria: [
        "trabalho-remoto",
        "leitor-de-tela",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
      activities: [
        "Planejar e executar testes de acessibilidade",
        "Registrar bugs com evidências",
        "Apoiar o time de produto",
      ],
      requirements: [
        "Experiência com QA",
        "Familiaridade com leitores de tela",
      ],
      createdAt: new Date("2026-09-18"),
    },
    {
      id: "job-enfermeiro",
      slug: "tecnico-enfermagem",
      title: "Técnico(a) de Enfermagem",
      companyId: "saude-mais",
      fieldArea: "saude",
      location: "Maceió, AL",
      modality: "presencial" as const,
      contractType: "clt" as const,
      salary: "R$ 2.400 a R$ 3.000",
      summary:
        "Apoio ambulatorial em clínica acessível, com transporte adaptado e jornada flexível.",
      criteria: [
        "acessibilidade-fisica",
        "transporte-adaptado",
        "jornada-flexivel",
        "interprete-libras",
      ],
      activities: [
        "Acolher pacientes",
        "Apoiar procedimentos ambulatoriais",
        "Registrar evolução no prontuário",
      ],
      requirements: ["COREN ativo", "Experiência ambulatorial desejável"],
      createdAt: new Date("2026-09-20"),
    },
    {
      id: "job-conteudo-libras",
      slug: "produtor-conteudo-libras",
      title: "Produtor(a) de Conteúdo em Libras",
      companyId: "edu-livre",
      fieldArea: "educacao",
      location: "Remoto (Brasil)",
      modality: "remoto" as const,
      contractType: "pj" as const,
      salary: "R$ 3.000 a R$ 4.000",
      summary:
        "Produção de vídeos e materiais didáticos em Libras para cursos online.",
      criteria: [
        "trabalho-remoto",
        "interprete-libras",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
      activities: [
        "Roteirizar e gravar conteúdos em Libras",
        "Revisar legendas e acessibilidade",
        "Colaborar com o time pedagógico",
      ],
      requirements: ["Fluência em Libras", "Experiência com produção de vídeo"],
      createdAt: new Date("2026-09-22"),
    },
  ];

  for (const job of jobs) {
    await prisma.job.create({
      data: {
        id: job.id,
        slug: job.slug,
        title: job.title,
        companyId: job.companyId,
        fieldArea: job.fieldArea,
        location: job.location,
        modality: job.modality,
        contractType: job.contractType,
        salary: job.salary,
        summary: job.summary,
        activities: job.activities,
        requirements: job.requirements,
        createdAt: job.createdAt,
        criteria: {
          create: job.criteria.map((criterionId) => ({ criterionId })),
        },
      },
    });
  }

  const applicationSeeds: {
    id: string;
    jobId: string;
    candidateId: string;
    presentation: string;
    status: ApplicationStatus;
    createdAt: Date;
  }[] = [
    {
      id: "app-camila-suporte",
      jobId: "job-suporte-remoto",
      candidateId: "candidato-camila",
      presentation:
        "Tenho experiência em atendimento e uso NVDA diariamente. Busco vaga remota com sistemas acessíveis.",
      status: "em_analise",
      createdAt: new Date("2026-09-01"),
    },
    {
      id: "app-camila-dados",
      jobId: "job-estagio-dados",
      candidateId: "candidato-camila",
      presentation:
        "Estou migrando para dados e já montei painéis em planilhas com leitor de tela.",
      status: "recebida",
      createdAt: new Date("2026-09-03"),
    },
    {
      id: "app-joao-loja",
      jobId: "job-atendente-loja",
      candidateId: "candidato-joao",
      presentation:
        "Surdo fluente em Libras, com experiência de balcão e organização de loja.",
      status: "entrevista",
      createdAt: new Date("2026-09-04"),
    },
    {
      id: "app-joao-estoque",
      jobId: "job-auxiliar-estoque",
      candidateId: "candidato-joao",
      presentation:
        "Já trabalhei em depósito e me comunico bem com intérprete no time.",
      status: "recebida",
      createdAt: new Date("2026-09-05"),
    },
    {
      id: "app-ana-fiscal",
      jobId: "job-analista-fiscal",
      candidateId: "candidato-ana",
      presentation:
        "Cursando Contabilidade. Preciso de escritório acessível e horário flexível para fisioterapia.",
      status: "em_analise",
      createdAt: new Date("2026-09-06"),
    },
    {
      id: "app-ana-adm",
      jobId: "job-assistente-adm",
      candidateId: "candidato-ana",
      presentation:
        "Experiência administrativa e boa organização. Transporte adaptado é diferencial.",
      status: "recebida",
      createdAt: new Date("2026-09-07"),
    },
    {
      id: "app-rafael-dev",
      jobId: "job-dev-frontend",
      candidateId: "candidato-rafael",
      presentation:
        "3 anos com React. Entrego interfaces com foco em contraste e teclado.",
      status: "entrevista",
      createdAt: new Date("2026-09-16"),
    },
    {
      id: "app-rafael-suporte",
      jobId: "job-suporte-remoto",
      candidateId: "candidato-rafael",
      presentation:
        "Posso apoiar suporte técnico remoto enquanto avanço na carreira de frontend.",
      status: "recusada",
      createdAt: new Date("2026-09-08"),
    },
    {
      id: "app-lucia-enfermagem",
      jobId: "job-enfermeiro",
      candidateId: "candidato-lucia",
      presentation:
        "Técnica de enfermagem com COREN. Preciso de clínica acessível e transporte adaptado.",
      status: "em_analise",
      createdAt: new Date("2026-09-21"),
    },
    {
      id: "app-lucia-recepcao",
      jobId: "job-recepcao-clinica",
      candidateId: "candidato-lucia",
      presentation:
        "Também tenho experiência de recepção e agendamento em saúde.",
      status: "recebida",
      createdAt: new Date("2026-09-09"),
    },
    {
      id: "app-bruno-dev",
      jobId: "job-dev-frontend",
      candidateId: "candidato-bruno",
      presentation:
        "Designer com base em HTML/CSS. Busco time remoto com jornada flexível.",
      status: "recebida",
      createdAt: new Date("2026-09-17"),
    },
    {
      id: "app-bruno-tutor",
      jobId: "job-tutor-ead",
      candidateId: "candidato-bruno",
      presentation:
        "Posso apoiar tutoria EAD e revisão de materiais acessíveis.",
      status: "em_analise",
      createdAt: new Date("2026-09-11"),
    },
    {
      id: "app-mariana-tutor",
      jobId: "job-tutor-ead",
      candidateId: "candidato-mariana",
      presentation:
        "Professora de Libras com experiência em EAD. Quero produzir e tutorar conteúdos inclusivos.",
      status: "contratada",
      createdAt: new Date("2026-09-06"),
    },
    {
      id: "app-mariana-conteudo",
      jobId: "job-conteudo-libras",
      candidateId: "candidato-mariana",
      presentation:
        "Produzo vídeos didáticos em Libras e reviso legendas.",
      status: "entrevista",
      createdAt: new Date("2026-09-23"),
    },
    {
      id: "app-diego-estoque",
      jobId: "job-auxiliar-estoque",
      candidateId: "candidato-diego",
      presentation:
        "Operador logístico com deficiência auditiva. Trabalho bem com intérprete na equipe.",
      status: "entrevista",
      createdAt: new Date("2026-09-10"),
    },
    {
      id: "app-diego-producao",
      jobId: "job-operador-producao",
      candidateId: "candidato-diego",
      presentation:
        "Interessado em produção industrial com planta adaptada.",
      status: "recebida",
      createdAt: new Date("2026-09-13"),
    },
    {
      id: "app-helena-dados",
      jobId: "job-estagio-dados",
      candidateId: "candidato-helena",
      presentation:
        "Analista de dados iniciante, fluente em Excel com NVDA.",
      status: "em_analise",
      createdAt: new Date("2026-09-14"),
    },
    {
      id: "app-helena-credito",
      jobId: "job-analista-credito",
      candidateId: "candidato-helena",
      presentation:
        "Tenho perfil analítico e busco fintech com sistemas acessíveis.",
      status: "recebida",
      createdAt: new Date("2026-09-15"),
    },
    {
      id: "app-paulo-adm",
      jobId: "job-assistente-adm",
      candidateId: "candidato-paulo",
      presentation:
        "Auxiliar administrativo com foco em RH e rotinas de escritório acessível.",
      status: "em_analise",
      createdAt: new Date("2026-09-12"),
    },
    {
      id: "app-paulo-fiscal",
      jobId: "job-analista-fiscal",
      candidateId: "candidato-paulo",
      presentation:
        "Apoiaria rotinas fiscais e atendimento a clientes do escritório.",
      status: "recebida",
      createdAt: new Date("2026-09-13"),
    },
    {
      id: "app-sofia-loja",
      jobId: "job-atendente-loja",
      candidateId: "candidato-sofia",
      presentation:
        "Fluente em Libras e atendimento ao público. Experiência em varejo.",
      status: "contratada",
      createdAt: new Date("2026-09-02"),
    },
    {
      id: "app-sofia-hotel",
      jobId: "job-camareira",
      candidateId: "candidato-sofia",
      presentation:
        "Também tenho disponibilidade para hotelaria com equipe treinada em Libras.",
      status: "recebida",
      createdAt: new Date("2026-09-14"),
    },
    {
      id: "app-igor-qa",
      jobId: "job-qa-acessivel",
      candidateId: "candidato-igor",
      presentation:
        "QA com foco em acessibilidade. Testo teclado, leitor de tela e contraste.",
      status: "entrevista",
      createdAt: new Date("2026-09-19"),
    },
    {
      id: "app-igor-dev",
      jobId: "job-dev-frontend",
      candidateId: "candidato-igor",
      presentation:
        "Posso apoiar QA e também contribuir com testes de regressão no frontend.",
      status: "recebida",
      createdAt: new Date("2026-09-20"),
    },
  ];

  for (const app of applicationSeeds) {
    const candidate = candidates.find((item) => item.id === app.candidateId);
    if (!candidate) continue;
    await prisma.application.create({
      data: {
        id: app.id,
        jobId: app.jobId,
        candidateId: app.candidateId,
        candidateName: candidate.name,
        email: candidate.email,
        phone: candidate.phone,
        presentation: app.presentation,
        status: app.status,
        createdAt: app.createdAt,
      },
    });
  }

  console.log(
    [
      "Seed ok.",
      `${companies.length} empresas, ${candidates.length} candidatos, ${jobs.length} vagas, ${applicationSeeds.length} candidaturas.`,
      `Senha de todas as contas demo: ${PASSWORD}`,
      "Exemplos: camila.duarte@email.com | inclusao@valetech.example",
    ].join(" "),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
