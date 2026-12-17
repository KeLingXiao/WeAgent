import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { IdentityService } from './identity.service.js';

@Controller('identity')
export class IdentityController {
  constructor(private readonly identityService: IdentityService) {}
}
