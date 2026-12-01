import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from "@nestjs/common";
import type { Request } from "express";

import { ApplicationsService } from "./applications.service";

@Controller("candidaturas")
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Post()
  create(@Body() body: unknown, @Req() request: Request) {
    return this.applications.create(body, request.headers.cookie);
  }

  @Get("minhas")
  listMine(@Req() request: Request) {
    return this.applications.listMine(request.headers.cookie);
  }

  @Get("empresa")
  listForCompany(@Req() request: Request) {
    return this.applications.listForCompany(request.headers.cookie);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() body: unknown,
    @Req() request: Request,
  ) {
    return this.applications.updateStatus(id, body, request.headers.cookie);
  }
}
