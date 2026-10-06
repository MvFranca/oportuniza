import "reflect-metadata";

import { config } from "dotenv";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? "3001";
  await app.listen(port);
}

void bootstrap();
