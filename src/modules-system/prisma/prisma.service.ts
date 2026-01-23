// src/prisma/prisma.service.ts
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit
} from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import {
  DATABASE_HOST,
  DATABASE_NAME,
  DATABASE_PASSWORD,
  DATABASE_PORT,
  DATABASE_USER,
} from 'src/common/constant/app.constant';
import { PrismaClient } from './generated/prisma/client';
// import { PrismaClient } from '@prisma/client/extension';
// import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaMariaDb({
      host: DATABASE_HOST,
      port: Number(DATABASE_PORT),
      user: DATABASE_USER,
      password: DATABASE_PASSWORD,
      database: DATABASE_NAME,
      connectionLimit: 5,
      ssl: false,
      allowPublicKeyRetrieval: true,
      logger: {
        // network: (info) => {
        //   console.log('PrismaAdapterNetwork', info);
        // },
        // query: (info) => {
        //   console.log('PrismaAdapterQuery', info);
        // },
        error: (error) => {
          console.error('PrismaAdapterError', error);
        },
        // warning: (info) => {
        //   console.warn('PrismaAdapterWarning', info);
        // },
      },
    });
    super({ adapter });
  }
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
