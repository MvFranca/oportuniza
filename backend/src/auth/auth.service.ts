import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { hash, compare } from "bcryptjs";

import { PrismaService } from "../prisma.service";
import { ACCESSIBILITY_CRITERIA, CRITERION_IDS } from "./criteria";
import { readSession, signSession, type SessionRole } from "./session";

export interface PublicUser {
  id: string;
  role: SessionRole;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
  about?: string;
  needs?: string[];
  accessibilityOffered?: string[];
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async registerCandidate(body: unknown) {
    const input = this.candidateInput(body);
    await this.ensureCriteria();
    await this.ensureEmailAvailable(input.email);

    const candidate = await this.prisma.candidate.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await hash(input.password, 10),
        phone: input.phone,
        city: input.city,
        about: input.about,
        consentAt: new Date(),
        needs: {
          create: input.needs.map((criterionId) => ({ criterionId })),
        },
      },
      include: { needs: true },
    });

    const user = this.toCandidateUser(candidate);
    return { user, token: await this.tokenFor(user) };
  }

  async registerCompany(body: unknown) {
    const input = this.companyInput(body);
    await this.ensureCriteria();
    await this.ensureEmailAvailable(input.email);

    const company = await this.prisma.company.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await hash(input.password, 10),
        city: input.city,
        state: input.state,
        about: input.about,
        consentAt: new Date(),
        accessibility: {
          create: input.accessibilityOffered.map((criterionId) => ({
            criterionId,
          })),
        },
      },
      include: { accessibility: true },
    });

    const user = this.toCompanyUser(company);
    return { user, token: await this.tokenFor(user) };
  }

  async login(body: unknown) {
    const input = asRecord(body);
    const email = text(input.email).toLowerCase();
    const password = text(input.password);

    if (!email || !password) {
      throw new UnauthorizedException("E-mail ou senha não conferem.");
    }

    const candidate = await this.prisma.candidate.findUnique({
      where: { email },
      include: { needs: true },
    });
    if (candidate && (await compare(password, candidate.passwordHash))) {
      const user = this.toCandidateUser(candidate);
      return { user, token: await this.tokenFor(user) };
    }

    const company = await this.prisma.company.findUnique({
      where: { email },
      include: { accessibility: true },
    });
    if (company && (await compare(password, company.passwordHash))) {
      const user = this.toCompanyUser(company);
      return { user, token: await this.tokenFor(user) };
    }

    throw new UnauthorizedException("E-mail ou senha não conferem.");
  }

  async userFromToken(token: string) {
    let claims;
    try {
      claims = await readSession(token);
    } catch {
      claims = null;
    }

    if (!claims) {
      throw new UnauthorizedException("Entre para continuar.");
    }

    if (claims.role === "candidato") {
      const candidate = await this.prisma.candidate.findUnique({
        where: { id: claims.sub },
        include: { needs: true },
      });
      if (!candidate) {
        throw new UnauthorizedException("Entre para continuar.");
      }
      return this.toCandidateUser(candidate);
    }

    const company = await this.prisma.company.findUnique({
      where: { id: claims.sub },
      include: { accessibility: true },
    });
    if (!company) {
      throw new UnauthorizedException("Entre para continuar.");
    }
    return this.toCompanyUser(company);
  }

  private async tokenFor(user: PublicUser) {
    return signSession({
      sub: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    });
  }

  private async ensureEmailAvailable(email: string) {
    const [candidate, company] = await Promise.all([
      this.prisma.candidate.findUnique({ where: { email } }),
      this.prisma.company.findUnique({ where: { email } }),
    ]);
    if (candidate || company) {
      throw new ConflictException("Já existe uma conta com este e-mail.");
    }
  }

  private async ensureCriteria() {
    await this.prisma.accessibilityCriterion.createMany({
      data: ACCESSIBILITY_CRITERIA.map((criterion) => ({ ...criterion })),
      skipDuplicates: true,
    });
  }

  private candidateInput(body: unknown) {
    const input = asRecord(body);
    const name = required(input.name, "Informe o nome completo.", 3);
    const email = emailOf(input.email);
    const password = required(
      input.password,
      "A senha precisa ter pelo menos 8 caracteres.",
      8,
    );
    const phone = required(input.phone, "Informe um telefone com DDD.", 8);
    const city = required(input.city, "Informe a cidade.", 2);
    const about = required(input.about, "Conte um pouco sobre você.", 10);
    const needs = criteriaOf(
      input.needs,
      "Selecione ao menos uma necessidade de acessibilidade.",
    );
    requireConsent(input.consent);
    return { name, email, password, phone, city, about, needs };
  }

  private companyInput(body: unknown) {
    const input = asRecord(body);
    const name = required(input.name, "Informe o nome da empresa.", 3);
    const email = emailOf(input.email);
    const password = required(
      input.password,
      "A senha precisa ter pelo menos 8 caracteres.",
      8,
    );
    const city = required(input.city, "Informe a cidade.", 2);
    const state = required(input.state, "Informe a UF.", 2).toUpperCase();
    if (state.length !== 2) {
      throw new BadRequestException("Use a sigla da UF.");
    }
    const about = required(
      input.about,
      "Descreva as adaptações que a empresa já oferece.",
      16,
    );
    const accessibilityOffered = criteriaOf(
      input.accessibilityOffered,
      "Selecione ao menos uma adaptação oferecida.",
    );
    requireConsent(input.consent);
    return { name, email, password, city, state, about, accessibilityOffered };
  }

  private toCandidateUser(candidate: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    about: string;
    needs: { criterionId: string }[];
  }): PublicUser {
    return {
      id: candidate.id,
      role: "candidato",
      name: candidate.name,
      email: candidate.email,
      phone: candidate.phone,
      city: candidate.city,
      about: candidate.about,
      needs: candidate.needs.map((need) => need.criterionId),
    };
  }

  private toCompanyUser(company: {
    id: string;
    name: string;
    email: string;
    city: string;
    state: string;
    about: string;
    accessibility: { criterionId: string }[];
  }): PublicUser {
    return {
      id: company.id,
      role: "empresa",
      name: company.name,
      email: company.email,
      city: company.city,
      state: company.state,
      about: company.about,
      accessibilityOffered: company.accessibility.map(
        (item) => item.criterionId,
      ),
    };
  }
}

function asRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new BadRequestException("Envie os dados do formulário.");
  }
  return body as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function required(value: unknown, message: string, min: number) {
  const parsed = text(value);
  if (parsed.length < min) {
    throw new BadRequestException(message);
  }
  return parsed;
}

function emailOf(value: unknown) {
  const email = text(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BadRequestException("Informe um e-mail válido.");
  }
  return email;
}

function criteriaOf(value: unknown, message: string) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new BadRequestException(message);
  }
  const ids = value.map((item) => text(item));
  if (ids.some((id) => !CRITERION_IDS.has(id))) {
    throw new BadRequestException("Há um critério de acessibilidade inválido.");
  }
  return [...new Set(ids)];
}

function requireConsent(value: unknown) {
  if (value !== true) {
    throw new BadRequestException(
      "É preciso autorizar o uso dos dados para criar a conta.",
    );
  }
}
