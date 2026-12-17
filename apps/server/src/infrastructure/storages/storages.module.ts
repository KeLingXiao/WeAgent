import { Module } from '@nestjs/common';
import { StoragesService } from './storages.service.js';

@Module({
  providers: [StoragesService],
  exports: [StoragesService],
})
export class StoragesModule {}
