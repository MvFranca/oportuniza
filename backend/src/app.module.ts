import { Module } from "@nestjs/common";

import { AuthModule } from "./auth/auth.module";
import { HealthController } from "./health.controller";
import { JobsModule } from "./jobs/jobs.module";
import { PrismaService } from "./prisma.service";

@Module({
  imports: [AuthModule, JobsModule],
  controllers: [HealthController],
  providers: [PrismaService],
})
export class AppModule {}
