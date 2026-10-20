-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "WorkModality" AS ENUM ('presencial', 'hibrido', 'remoto');

-- CreateEnum
CREATE TYPE "ContractType" AS ENUM ('clt', 'estagio', 'pj');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('recebida', 'em_analise', 'entrevista', 'recusada', 'contratada');

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "about" TEXT NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "about" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccessibilityCriterion" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "AccessibilityCriterion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CandidateNeed" (
    "candidateId" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,

    CONSTRAINT "CandidateNeed_pkey" PRIMARY KEY ("candidateId","criterionId")
);

-- CreateTable
CREATE TABLE "CompanyAccessibility" (
    "companyId" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,

    CONSTRAINT "CompanyAccessibility_pkey" PRIMARY KEY ("companyId","criterionId")
);

-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "modality" "WorkModality" NOT NULL,
    "contractType" "ContractType" NOT NULL,
    "salary" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "activities" TEXT[],
    "requirements" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobCriterion" (
    "jobId" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,

    CONSTRAINT "JobCriterion_pkey" PRIMARY KEY ("jobId","criterionId")
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "candidateId" TEXT,
    "candidateName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "presentation" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'recebida',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_email_key" ON "Candidate"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Company_email_key" ON "Company"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Job_slug_key" ON "Job"("slug");

-- AddForeignKey
ALTER TABLE "CandidateNeed" ADD CONSTRAINT "CandidateNeed_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateNeed" ADD CONSTRAINT "CandidateNeed_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "AccessibilityCriterion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyAccessibility" ADD CONSTRAINT "CompanyAccessibility_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyAccessibility" ADD CONSTRAINT "CompanyAccessibility_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "AccessibilityCriterion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobCriterion" ADD CONSTRAINT "JobCriterion_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobCriterion" ADD CONSTRAINT "JobCriterion_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "AccessibilityCriterion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed
INSERT INTO "AccessibilityCriterion" ("id", "label", "description") VALUES
('acessibilidade-fisica', 'Acessibilidade física', 'Rampas, elevadores, banheiros adaptados e circulação livre.'),
('jornada-flexivel', 'Jornada flexível', 'Horários ajustáveis para consultas e tratamentos.'),
('ferramentas-assistivas', 'Ferramentas assistivas', 'Equipamentos e softwares assistivos fornecidos pela empresa.'),
('interprete-libras', 'Intérprete de Libras', 'Comunicação em Libras no dia a dia e em reuniões.'),
('trabalho-remoto', 'Trabalho remoto', 'Atuação total ou parcialmente a distância.'),
('leitor-de-tela', 'Sistemas compatíveis com leitor de tela', 'Ferramentas internas testadas com leitores de tela.'),
('transporte-adaptado', 'Transporte adaptado', 'Auxílio ou transporte acessível para deslocamento.'),
('capacitacao-inclusiva', 'Capacitação inclusiva', 'Treinamento da equipe sobre inclusão e convivência.');
