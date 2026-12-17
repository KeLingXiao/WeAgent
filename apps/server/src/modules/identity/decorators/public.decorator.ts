import { PUBLIC_METADATA } from '../constants/index.js';
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = PUBLIC_METADATA;
export const Public = () => SetMetadata(IS_PUBLIC, true);
