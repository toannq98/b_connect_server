import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { TokenService } from 'src/modules-system/token/token.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { AccessTokenPayload, AuthUser } from './types';
import { omit } from 'src/common/helpers/omit.helper';
import { GoogleProfile } from './types/google-profile.type';
import { TokenDataDto } from './dto/token-data.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly tokenService: TokenService,
    private readonly prismaService: PrismaService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, full_name } = registerDto;

    const userExist = await this.prismaService.users.findUnique({
      where: { email },
    });

    if (userExist) {
      throw new ConflictException('Email already exists.');
    }

    const hashPassword = bcrypt.hashSync(password, 10);

    const user = await this.prismaService.users.create({
      data: {
        email,
        password: hashPassword,
        full_name,
      },
    });

    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.prismaService.users.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (!user.password) {
      throw new ForbiddenException(
        'This account uses Google login. Please sign in with Google.',
      );
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.tokenService.createTokens(user.id);
  }
  async validateUserFromJwt(payload: AccessTokenPayload): Promise<AuthUser> {
    const user = await this.prismaService.users.findUnique({
      where: { id: payload.userId },
    });

    if (!payload.userId) {
      throw new UnauthorizedException('Token invalid');
    }

    if (!user) {
      throw new UnauthorizedException("User don't exits");
    }

    return omit(user, ['password']) as AuthUser;
  }
  async validateGoogleUser(profile: GoogleProfile) {
    // 1. tìm user theo email
    let user = await this.prismaService.users.findUnique({
      where: { email: profile.email },
    });

    // 2. nếu chưa có → tạo user mới
    if (!user) {
      user = await this.prismaService.users.create({
        data: {
          email: profile.email,
          full_name: profile.fullName,
          avatar: profile.avatar,
          google_id: profile.googleId,
          first_name: profile.firstName,
          last_name: profile.lastName,
        },
      });
    }

    // 3. generate token
    const { accessToken, refreshToken } = this.tokenService.createTokens(
      user.id,
    );

    return `http://localhost:5173/auth/login-callback?accessToken=${accessToken}&refreshToken=${refreshToken}`;
  }
  async refreshToken(tokenData: TokenDataDto) {
    const { accessToken, refreshToken } = tokenData;

    const decodeAccessToken = this.tokenService.verifyAccessToken(accessToken, {
      ignoreExpiration: true,
    });

    const decodeRefreshToken =
      this.tokenService.verifyRefreshToken(refreshToken);

    if (decodeAccessToken.userId !== decodeRefreshToken.userId) {
      throw new UnauthorizedException('Unauthorized: Token không hợp lệ');
    }

    const userExists = await this.prismaService.users.findUnique({
      where: { id: decodeAccessToken.userId },
    });

    if (!userExists) {
      throw new UnauthorizedException('Unauthorized: User không tồn tại');
    }

    // TH1: trả cả accessToken + refreshToken
    return this.tokenService.createTokens(userExists.id);
  }
}
