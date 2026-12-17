import { Module } from '@nestjs/common';
import { ActivationService } from './activation.service.js';
import { ActivationController } from './activation.controller.js';

@Module({
  controllers: [ActivationController],
  providers: [ActivationService],
})
export class ActivationModule {}
