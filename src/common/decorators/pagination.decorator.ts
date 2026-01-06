// common/decorators/pagination.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const PAGINATION_KEY = 'pagination';
export const Pagination = () => SetMetadata(PAGINATION_KEY, true);
