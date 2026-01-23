import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { PORT } from './common/constant/app.constant';
import { ValidationPipe } from '@nestjs/common';
import { JwtAuthGuard } from './modules-api/auth/guards/jwt-auth.guard';
import { PermissionGuard } from './modules-system/authorization/guards/permissions.guard';
import { LoggingInterceptor } from './common/interceptor/logging.interceptor';
import { ResponseInterceptor } from './common/interceptor/response.interceptor';
import { AppException } from './common/exceptions/app.exception';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const jwtAuthGuard = app.get(JwtAuthGuard);
  // const permissionGuard = app.get(PermissionGuard);
  const responseInterceptor = app.get(ResponseInterceptor);

  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
     methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  // enable global protected guard (jwt)
  app.useGlobalGuards(jwtAuthGuard);
  // enable global permission guard
  // app.useGlobalGuards(permissionGuard);

  app.useGlobalPipes(
    new ValidationPipe({
      // bật chức năng chuyển kiểu dữ liệu
      transform: true,
      // bật tự suy ra kiểu dữ liệu phổ biến
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors) => {
        // errors là ValidationError[]
        const messages = errors
          .map((err) => {
            // mỗi property có thể có nhiều constraints
            const constraints = err.constraints;
            if (!constraints) return null;
            return Object.values(constraints).join(', ');
          })
          .filter(Boolean); // loại bỏ null

        const message = messages.join('; ');

        return new AppException({
          message: message || 'Validation failed',
          statusCode: 400,
          errorCode: 'ERROR_VALIDATION',
        });
      },
    }),
  );
  // enable global loging interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());
  //enable global response interceptor
  app.useGlobalInterceptors(responseInterceptor);

  // Global Exception Filter
  app.useGlobalFilters(new AllExceptionsFilter());
  // set global prefix (root router)
  app.setGlobalPrefix('api');

  // swagger init
  const config = new DocumentBuilder()
    .setTitle('Cats example')
    .setDescription('The cats API description')
    .setVersion('1.0')
    .addTag('cats')
    .addBearerAuth()
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documentFactory, {
    swaggerOptions: { persistAuthorization: true },
  });

  await app.listen(PORT ?? 3000, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
bootstrap();
