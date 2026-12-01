import { Module } from "@nestjs/common";

import { ApplicationsModule } from "./applications/applications.module";
import { AuthModule } from "./auth/auth.module";
import { HealthController } from "./health.controller";
import { JobsModule } from "./jobs/jobs.module";
import { PrismaService } from "./prisma.service";

@Module({
  imports: [AuthModule, JobsModule, ApplicationsModule],
  controllers: [HealthController],
  providers: [PrismaService],
})
export class AppModule {}
