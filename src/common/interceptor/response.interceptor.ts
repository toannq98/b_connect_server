import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';
import { PAGINATION_KEY } from '../decorators/pagination.decorator';
import { INFINITE_KEY } from '../decorators/infinite.decorator';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const res = context.switchToHttp().getResponse();
    const req = context.switchToHttp().getRequest();

    const isPagination = this.reflector.get<boolean>(
      PAGINATION_KEY,
      context.getHandler(),
    );

    const isInfinite = this.reflector.get<boolean>(
      INFINITE_KEY,
      context.getHandler(),
    );

    const defaultMessage =
      this.reflector.get<string>(RESPONSE_MESSAGE_KEY, context.getHandler()) ||
      'Successfully';

    return next.handle().pipe(
      map((result) => {
        // ==================== Determine message ====================
        let message = defaultMessage;

        if (result?.message) {
          // Service trả dynamic message trực tiếp
          message = result.message;
        }

        // ==================== Pagination ====================
        if (isPagination) {
          const page = Number(req.query.page) || 1;
          const limit = Number(req.query.limit) || 10;
          const data = result?.data ?? result;
          const total = result?.total ?? data.length;

          return {
            status: 'success',
            statusCode: res.statusCode,
            message,
            data,
            meta: {
              page,
              limit,
              total,
              totalPages: Math.ceil(total / limit),
            },
          };
        }

        // ==================== Infinite scroll ====================
        if (isInfinite) {
          return {
            status: 'success',
            statusCode: res.statusCode,
            message,
            data: result?.data ?? result,
            meta: {
              nextCursor: result?.nextCursor ?? null,
              hasMore: Boolean(result?.nextCursor),
            },
          };
        }

        // ==================== Normal response ====================
        return {
          status: 'success',
          statusCode: res.statusCode,
          message,
          data: result?.data ?? result,
        };
      }),
    );
  }
}
