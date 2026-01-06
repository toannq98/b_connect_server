// common/decorators/pagination.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const INFINITE_KEY = 'infinite';
export const Infinite = () => SetMetadata(INFINITE_KEY, true);
