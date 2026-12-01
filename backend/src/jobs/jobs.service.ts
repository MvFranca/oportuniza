import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import type { ContractType, Prisma, WorkModality } from "@prisma/client";

import { PrismaService } from "../prisma.service";
import { CRITERION_IDS } from "../auth/criteria";
import {
  readCookie,
  readSession,
  SESSION_COOKIE,
  type SessionClaims,
} from "../auth/session";
import { FIELD_AREA_IDS } from "./field-areas";

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  async search(
    query: Record<string, string | string[] | undefined>,
    cookieHeader?: string,
  ) {
    const page = Math.max(1, Number(text(query.page)) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(text(query.pageSize)) || 10));
    const q = text(query.q).toLowerCase();
    const location = text(query.location);
    const fieldArea = text(query.fieldArea);
    const modality = text(query.modality);
    const sort = text(query.sort);
    const criteria = parseCriteria(query.criteria);
    const candidateNeeds =
      sort === "compatibility"
        ? await this.candidateNeedsFromCookie(cookieHeader)
        : [];

    const where: Prisma.JobWhereInput = {
      AND: [
        q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { summary: { contains: q, mode: "insensitive" } },
                { location: { contains: q, mode: "insensitive" } },
                {
                  company: {
                    name: { contains: q, mode: "insensitive" },
                  },
                },
              ],
            }
          : {},
        location
          ? { location: { contains: location, mode: "insensitive" } }
          : {},
        fieldArea && FIELD_AREA_IDS.has(fieldArea) ? { fieldArea } : {},
        modality && modality !== "todas"
          ? { modality: modality as WorkModality }
          : {},
        ...criteria.map((criterionId) => ({
          criteria: { some: { criterionId } },
        })),
      ],
    };

    if (sort === "compatibility" && candidateNeeds.length > 0) {
      const rows = await this.prisma.job.findMany({
        where,
        include: {
          criteria: true,
          company: {
            include: { accessibility: true },
          },
        },
      });

      const scored = rows
        .map((job) => ({
          job,
          score: compatibilityScore(
            job.criteria.map((item) => item.criterionId),
            candidateNeeds,
          ),
        }))
        .sort((left, right) => {
          if (right.score !== left.score) {
            return right.score - left.score;
          }
          return left.job.title.localeCompare(right.job.title, "pt-BR");
        });

      const total = scored.length;
      const pageRows = scored.slice((page - 1) * pageSize, page * pageSize);

      return {
        items: pageRows.map(({ job, score }) => ({
          ...this.toJob(job),
          compatibility: score,
        })),
        total,
        page,
        pageSize,
      };
    }

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.job.count({ where }),
      this.prisma.job.findMany({
        where,
        include: {
          criteria: true,
          company: {
            include: { accessibility: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      items: rows.map((job) => this.toJob(job)),
      total,
      page,
      pageSize,
    };
  }

  private async candidateNeedsFromCookie(cookieHeader?: string) {
    const token = readCookie(cookieHeader, SESSION_COOKIE);
    if (!token) {
      return [] as string[];
    }
    const session = await readSession(token);
    if (!session || session.role !== "candidato") {
      return [] as string[];
    }
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: session.sub },
      include: { needs: true },
    });
    return candidate?.needs.map((need) => need.criterionId) ?? [];
  }

  async getBySlug(slug: string) {
    const job = await this.prisma.job.findUnique({
      where: { slug },
      include: {
        criteria: true,
        company: { include: { accessibility: true } },
      },
    });
    if (!job) {
      throw new NotFoundException("Vaga não encontrada.");
    }
    return this.toJob(job);
  }

  async listMine(cookieHeader?: string) {
    const session = await this.requireCompany(cookieHeader);
    const rows = await this.prisma.job.findMany({
      where: { companyId: session.sub },
      include: {
        criteria: true,
        company: { include: { accessibility: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { items: rows.map((job) => this.toJob(job)) };
  }

  async create(body: unknown, cookieHeader?: string) {
    const session = await this.requireCompany(cookieHeader);
    const input = this.jobInput(body);
    const slug = await this.uniqueSlug(input.title);

    const job = await this.prisma.job.create({
      data: {
        slug,
        title: input.title,
        companyId: session.sub,
        fieldArea: input.fieldArea,
        location: input.location,
        modality: input.modality,
        contractType: input.contractType,
        salary: input.salary,
        summary: input.summary,
        activities: input.activities,
        requirements: input.requirements,
        criteria: {
          create: input.criteria.map((criterionId) => ({ criterionId })),
        },
      },
      include: {
        criteria: true,
        company: { include: { accessibility: true } },
      },
    });

    return this.toJob(job);
  }

  async update(id: string, body: unknown, cookieHeader?: string) {
    const session = await this.requireCompany(cookieHeader);
    const existing = await this.prisma.job.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Vaga não encontrada.");
    }
    if (existing.companyId !== session.sub) {
      throw new ForbiddenException("Só a empresa dona pode editar esta vaga.");
    }

    const input = this.jobInput(body);
    const job = await this.prisma.job.update({
      where: { id },
      data: {
        title: input.title,
        fieldArea: input.fieldArea,
        location: input.location,
        modality: input.modality,
        contractType: input.contractType,
        salary: input.salary,
        summary: input.summary,
        activities: input.activities,
        requirements: input.requirements,
        criteria: {
          deleteMany: {},
          create: input.criteria.map((criterionId) => ({ criterionId })),
        },
      },
      include: {
        criteria: true,
        company: { include: { accessibility: true } },
      },
    });

    return this.toJob(job);
  }

  async remove(id: string, cookieHeader?: string) {
    const session = await this.requireCompany(cookieHeader);
    const existing = await this.prisma.job.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Vaga não encontrada.");
    }
    if (existing.companyId !== session.sub) {
      throw new ForbiddenException("Só a empresa dona pode excluir esta vaga.");
    }
    await this.prisma.job.delete({ where: { id } });
    return { ok: true };
  }

  private async requireCompany(cookieHeader?: string): Promise<SessionClaims> {
    const token = readCookie(cookieHeader, SESSION_COOKIE);
    if (!token) {
      throw new UnauthorizedException("Entre para continuar.");
    }
    const session = await readSession(token);
    if (!session) {
      throw new UnauthorizedException("Sessão inválida.");
    }
    if (session.role !== "empresa") {
      throw new ForbiddenException("Só contas de empresa publicam vagas.");
    }
    return session;
  }

  private jobInput(body: unknown) {
    const input = asRecord(body);
    const title = text(input.title);
    const fieldArea = text(input.fieldArea);
    const location = text(input.location);
    const modality = text(input.modality) as WorkModality;
    const contractType = text(input.contractType) as ContractType;
    const salary = text(input.salary);
    const summary = text(input.summary);
    const activities = lines(input.activities);
    const requirements = lines(input.requirements);
    const criteria = Array.isArray(input.criteria)
      ? input.criteria.map((item) => String(item))
      : [];

    if (title.length < 3) {
      throw new BadRequestException("Informe o cargo da vaga.");
    }
    if (!FIELD_AREA_IDS.has(fieldArea)) {
      throw new BadRequestException("Informe a área de atuação.");
    }
    if (location.length < 2) {
      throw new BadRequestException("Informe o local.");
    }
    if (!["presencial", "hibrido", "remoto"].includes(modality)) {
      throw new BadRequestException("Informe a modalidade.");
    }
    if (!["clt", "estagio", "pj"].includes(contractType)) {
      throw new BadRequestException("Informe o tipo de contrato.");
    }
    if (salary.length < 3) {
      throw new BadRequestException("Informe a faixa salarial ou a bolsa.");
    }
    if (summary.length < 16) {
      throw new BadRequestException("Descreva a vaga de forma objetiva.");
    }
    if (activities.length === 0) {
      throw new BadRequestException("Liste ao menos uma atividade.");
    }
    if (requirements.length === 0) {
      throw new BadRequestException("Liste ao menos um requisito.");
    }
    if (criteria.length === 0 || criteria.some((id) => !CRITERION_IDS.has(id))) {
      throw new BadRequestException(
        "Informe os critérios de acessibilidade atendidos.",
      );
    }

    return {
      title,
      fieldArea,
      location,
      modality,
      contractType,
      salary,
      summary,
      activities,
      requirements,
      criteria,
    };
  }

  private async uniqueSlug(title: string) {
    const base =
      title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "vaga";

    let slug = base;
    let attempt = 0;
    while (await this.prisma.job.findUnique({ where: { slug } })) {
      attempt += 1;
      slug = `${base}-${attempt}`;
    }
    return slug;
  }

  private toJob(
    job: {
      id: string;
      slug: string;
      title: string;
      companyId: string;
      fieldArea: string;
      location: string;
      modality: WorkModality;
      contractType: ContractType;
      salary: string;
      summary: string;
      activities: string[];
      requirements: string[];
      createdAt: Date;
      criteria: { criterionId: string }[];
      company: {
        id: string;
        name: string;
        city: string;
        state: string;
        about: string;
        email: string;
        accessibility: { criterionId: string }[];
      };
    },
  ) {
    return {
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
      criteria: job.criteria.map((item) => item.criterionId),
      createdAt: job.createdAt.toISOString().slice(0, 10),
      company: {
        id: job.company.id,
        name: job.company.name,
        city: job.company.city,
        state: job.company.state,
        about: job.company.about,
        email: job.company.email,
        accessibilityOffered: job.company.accessibility.map(
          (item) => item.criterionId,
        ),
      },
    };
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function lines(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

function parseCriteria(
  value: string | string[] | undefined,
): string[] {
  if (!value) {
    return [];
  }
  const raw = Array.isArray(value) ? value.join(",") : value;
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => CRITERION_IDS.has(item));
}

function compatibilityScore(jobCriteria: string[], candidateNeeds: string[]) {
  if (candidateNeeds.length === 0) {
    return 0;
  }
  const matched = candidateNeeds.filter((need) =>
    jobCriteria.includes(need),
  ).length;
  return Math.round((matched / candidateNeeds.length) * 100);
}
