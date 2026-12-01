import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import type { Request } from "express";

import { JobsService } from "./jobs.service";

@Controller("vagas")
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  search(
    @Query() query: Record<string, string | string[] | undefined>,
    @Req() request: Request,
  ) {
    return this.jobs.search(query, request.headers.cookie);
  }

  @Get("minhas")
  listMine(@Req() request: Request) {
    return this.jobs.listMine(request.headers.cookie);
  }

  @Get("slug/:slug")
  getBySlug(@Param("slug") slug: string) {
    return this.jobs.getBySlug(slug);
  }

  @Post()
  create(@Body() body: unknown, @Req() request: Request) {
    return this.jobs.create(body, request.headers.cookie);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() body: unknown,
    @Req() request: Request,
  ) {
    return this.jobs.update(id, body, request.headers.cookie);
  }

  @Delete(":id")
  remove(@Param("id") id: string, @Req() request: Request) {
    return this.jobs.remove(id, request.headers.cookie);
  }
}
