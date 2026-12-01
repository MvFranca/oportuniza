import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";

import { AuthService } from "./auth.service";
import {
  attachSession,
  clearSession,
  readCookie,
  SESSION_COOKIE,
} from "./session";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("candidatos")
  async registerCandidate(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.registerCandidate(body);
    attachSession(response, result.token);
    return result;
  }

  @Post("empresas")
  async registerCompany(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.registerCompany(body);
    attachSession(response, result.token);
    return result;
  }

  @Post("login")
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.login(body);
    attachSession(response, result.token);
    return result;
  }

  @Post("logout")
  logout(@Res({ passthrough: true }) response: Response) {
    clearSession(response);
    return { ok: true };
  }

  @Get("me")
  async me(@Req() request: Request) {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (!token) {
      throw new UnauthorizedException("Entre para continuar.");
    }
    return { user: await this.auth.userFromToken(token) };
  }

  @Patch("candidato")
  async updateCandidate(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.updateCandidate(
      body,
      request.headers.cookie,
    );
    attachSession(response, result.token);
    return { user: result.user };
  }

  @Patch("empresa")
  async updateCompany(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.updateCompany(body, request.headers.cookie);
    attachSession(response, result.token);
    return { user: result.user };
  }

  @Delete("conta")
  async deleteAccount(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.deleteAccount(request.headers.cookie);
    clearSession(response);
    return result;
  }
}
