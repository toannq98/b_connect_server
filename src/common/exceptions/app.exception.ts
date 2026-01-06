// src/common/exceptions/app.exception.ts
import { HttpException, HttpStatus } from '@nestjs/common';

export interface AppExceptionOptions {
  message: string; // nội dung lỗi hiển thị
  statusCode?: number; // HTTP status code, default 400
  errorCode?: string; // code lỗi cho client hoặc log
}

export class AppException extends HttpException {
  public readonly errorCode?: string;

  constructor(options: AppExceptionOptions) {
    const { message, statusCode = HttpStatus.BAD_REQUEST, errorCode } = options;

    // Gọi HttpException với object
    super({ message, errorCode }, statusCode);

    this.errorCode = errorCode;
  }
}
