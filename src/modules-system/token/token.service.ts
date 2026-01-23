import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import {
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
} from 'src/common/constant/app.constant';

@Injectable()
export class TokenService {
  createTokens(userId: number) {
    const accessToken = jwt.sign({ userId }, ACCESS_TOKEN_SECRET as string, {
      expiresIn: '7d',
    });

    const refreshToken = jwt.sign({ userId }, REFRESH_TOKEN_SECRET as string, {
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }

  verifyAccessToken(
    accessToken: string,
    options?: jwt.VerifyOptions,
  ): jwt.JwtPayload {
    return jwt.verify(
      accessToken,
      ACCESS_TOKEN_SECRET as string,
      options,
    ) as jwt.JwtPayload;
  }

  verifyRefreshToken(refreshToken: string): jwt.JwtPayload {
    return jwt.verify(
      refreshToken,
      REFRESH_TOKEN_SECRET as string,
    ) as jwt.JwtPayload;
  }
}
