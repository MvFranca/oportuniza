import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import type { ApplicationStatus as DbStatus } from "@prisma/client";

import { PrismaService } from "../prisma.service";
import {
  readCookie,
  readSession,
  SESSION_COOKIE,
  type SessionClaims,
} from "../auth/session";

const STATUS_TO_API: Record<DbStatus, string> = {
  recebida: "recebida",
  em_analise: "em-analise",
  entrevista: "entrevista",
  recusada: "recusada",
  contratada: "contratada",
};

const STATUS_FROM_API: Record<string, DbStatus> = {
  recebida: "recebida",
  "em-analise": "em_analise",
  entrevista: "entrevista",
  recusada: "recusada",
  contratada: "contratada",
};

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(body: unknown, cookieHeader?: string) {
    const session = await this.requireCandidate(cookieHeader);
    const input = this.applicationInput(body);

    const job = await this.prisma.job.findUnique({ where: { id: input.jobId } });
    if (!job) {
      throw new NotFoundException("Vaga não encontrada.");
    }

    const duplicate = await this.prisma.application.findFirst({
      where: {
        jobId: input.jobId,
        OR: [{ candidateId: session.sub }, { email: session.email }],
      },
    });
    if (duplicate) {
      throw new ConflictException("Você já se candidatou a esta vaga.");
    }

    const candidate = await this.prisma.candidate.findUnique({
      where: { id: session.sub },
    });
    if (!candidate) {
      throw new UnauthorizedException("Entre para continuar.");
    }

    const application = await this.prisma.application.create({
      data: {
        jobId: input.jobId,
        candidateId: session.sub,
        candidateName: input.candidateName || candidate.name,
        email: candidate.email,
        phone: input.phone || candidate.phone,
        presentation: input.presentation,
        status: "recebida",
      },
      include: {
        job: { include: { company: true } },
      },
    });

    return this.toApplication(application);
  }

  async listMine(cookieHeader?: string) {
    const session = await this.requireCandidate(cookieHeader);
    const rows = await this.prisma.application.findMany({
      where: {
        OR: [{ candidateId: session.sub }, { email: session.email }],
      },
      include: {
        job: { include: { company: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { items: rows.map((row) => this.toApplication(row)) };
  }

  async listForCompany(cookieHeader?: string) {
    const session = await this.requireCompany(cookieHeader);
    const rows = await this.prisma.application.findMany({
      where: { job: { companyId: session.sub } },
      include: {
        job: { include: { company: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { items: rows.map((row) => this.toApplication(row)) };
  }

  async updateStatus(id: string, body: unknown, cookieHeader?: string) {
    const session = await this.requireCompany(cookieHeader);
    const statusRaw = text(asRecord(body).status);
    const status = STATUS_FROM_API[statusRaw];
    if (!status) {
      throw new BadRequestException("Status de candidatura inválido.");
    }

    const existing = await this.prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });
    if (!existing) {
      throw new NotFoundException("Candidatura não encontrada.");
    }
    if (existing.job.companyId !== session.sub) {
      throw new ForbiddenException(
        "Só a empresa dona da vaga pode atualizar esta candidatura.",
      );
    }

    const updated = await this.prisma.application.update({
      where: { id },
      data: { status },
      include: {
        job: { include: { company: true } },
      },
    });
    return this.toApplication(updated);
  }

  private applicationInput(body: unknown) {
    const input = asRecord(body);
    const jobId = text(input.jobId);
    if (!jobId) {
      throw new BadRequestException("Informe a vaga.");
    }
    const candidateName = text(input.candidateName);
    const phone = text(input.phone);
    const presentation = text(input.presentation);
    if (presentation.length > 0 && presentation.length < 10) {
      throw new BadRequestException(
        "A apresentação precisa ter pelo menos 10 caracteres.",
      );
    }
    return { jobId, candidateName, phone, presentation };
  }

  private toApplication(row: {
    id: string;
    jobId: string;
    candidateId: string | null;
    candidateName: string;
    email: string;
    phone: string;
    presentation: string;
    status: DbStatus;
    createdAt: Date;
    job?: {
      id: string;
      slug: string;
      title: string;
      companyId: string;
      company?: { id: string; name: string };
    };
  }) {
    return {
      id: row.id,
      jobId: row.jobId,
      candidateId: row.candidateId,
      candidateName: row.candidateName,
      email: row.email,
      phone: row.phone,
      presentation: row.presentation,
      status: STATUS_TO_API[row.status],
      createdAt: row.createdAt.toISOString(),
      job: row.job
        ? {
            id: row.job.id,
            slug: row.job.slug,
            title: row.job.title,
            companyId: row.job.companyId,
            companyName: row.job.company?.name ?? null,
          }
        : undefined,
    };
  }

  private async requireCandidate(cookieHeader?: string): Promise<SessionClaims> {
    const session = await this.requireSession(cookieHeader);
    if (session.role !== "candidato") {
      throw new ForbiddenException("Só contas de candidato enviam candidatura.");
    }
    return session;
  }

  private async requireCompany(cookieHeader?: string): Promise<SessionClaims> {
    const session = await this.requireSession(cookieHeader);
    if (session.role !== "empresa") {
      throw new ForbiddenException(
        "Só contas de empresa gerenciam candidaturas.",
      );
    }
    return session;
  }

  private async requireSession(cookieHeader?: string): Promise<SessionClaims> {
    const token = readCookie(cookieHeader, SESSION_COOKIE);
    if (!token) {
      throw new UnauthorizedException("Entre para continuar.");
    }
    const session = await readSession(token);
    if (!session) {
      throw new UnauthorizedException("Sessão inválida.");
    }
    return session;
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
