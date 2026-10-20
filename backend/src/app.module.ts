import { Module } from "@nestjs/common";

import { AuthModule } from "./auth/auth.module";
import { HealthController } from "./health.controller";
import { PrismaService } from "./prisma.service";

@Module({
  imports: [AuthModule],
  controllers: [HealthController],
  providers: [PrismaService],
})
export class AppModule {}
