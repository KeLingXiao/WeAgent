import { Module } from '@nestjs/common';
import { EsService } from './es.service.js';

@Module({
  providers: [EsService],
  exports: [EsService],
})
export class EsModule {}
