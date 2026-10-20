import "reflect-metadata";

import { config } from "dotenv";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
  });
  const port = process.env.PORT ?? "3001";
  await app.listen(port);
}

void bootstrap();
