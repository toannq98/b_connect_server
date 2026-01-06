// src/common/exceptions/all-exceptions.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    const errorCode = exception.errorCode || 'ERROR_INTERNAL_SERVER';

    if (exception instanceof HttpException) {
    //   console.log('exception', exception);

      status = exception.getStatus();
      const res = exception.getResponse();
      // console.log('res', res);
      
      // res có thể là string hoặc object { message }
      message =
        typeof res === 'string'
          ? res
          : (res as { message?: string })?.message || 'Internal server error';
    } else if (exception?.message) {
      message = exception.message;
    }

    response.status(status).json({
      status: 'error',
      statusCode: status,
      errorCode,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
