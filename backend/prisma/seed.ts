import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

import { ACCESSIBILITY_CRITERIA } from "../src/auth/criteria";

const prisma = new PrismaClient();

const PASSWORD = "oportuniza123";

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
  ] as const;

  for (const company of companies) {
    await prisma.company.upsert({
      where: { id: company.id },
      create: {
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
      update: {
        name: company.name,
        city: company.city,
        state: company.state,
        about: company.about,
        passwordHash,
      },
    });
  }

  await prisma.candidate.upsert({
    where: { email: "camila.duarte@email.com" },
    create: {
      id: "candidato-camila",
      name: "Camila Duarte",
      email: "camila.duarte@email.com",
      passwordHash,
      phone: "(82) 98888-1010",
      city: "Arapiraca, AL",
      about:
        "Técnica em Administração, cega desde o nascimento. Navega com leitor de tela e busca vagas com sistemas acessíveis e jornada flexível.",
      consentAt: new Date("2026-08-01"),
      needs: {
        create: [
          { criterionId: "leitor-de-tela" },
          { criterionId: "ferramentas-assistivas" },
          { criterionId: "jornada-flexivel" },
        ],
      },
    },
    update: { passwordHash },
  });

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
        "Apuração de tributos e rotinas fiscais em escritório térreo acessível, com horário ajustável para consultas médicas.",
      criteria: [
        "acessibilidade-fisica",
        "jornada-flexivel",
        "capacitacao-inclusiva",
      ],
      activities: [
        "Apurar impostos mensais de clientes do escritório",
        "Emitir e conferir guias e obrigações acessórias",
        "Atender clientes por telefone, e-mail ou chat",
      ],
      requirements: [
        "Superior cursando ou completo em Contabilidade",
        "Noções de legislação tributária",
        "Organização e atenção a prazos",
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
        "Atendimento ao público em loja com balcão rebaixado, sinalização visual e apoio de intérprete de Libras.",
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
        "Conferência e organização de mercadorias em centro de distribuição adaptado, com intérprete de Libras na equipe.",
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
  ];

  for (const job of jobs) {
    await prisma.job.upsert({
      where: { id: job.id },
      create: {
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
      update: {
        title: job.title,
        fieldArea: job.fieldArea,
        location: job.location,
        modality: job.modality,
        contractType: job.contractType,
        salary: job.salary,
        summary: job.summary,
        activities: job.activities,
        requirements: job.requirements,
      },
    });
  }

  console.log(
    `Seed ok. Senha das contas demo: ${PASSWORD} (ex.: inclusao@valetech.example)`,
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
