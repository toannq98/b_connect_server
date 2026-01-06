// google.strategy.ts
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
} from 'src/common/constant/app.constant';
import { GoogleProfile } from '../types/google-profile.type';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: GOOGLE_CLIENT_ID as string,
      clientSecret: GOOGLE_CLIENT_SECRET as string,
      callbackURL: 'http://localhost:3069/api/auth/google/callback',
      scope: ['profile', 'email'], // 👈 giống Express
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
  ): Promise<GoogleProfile> {
    // console.log('profile', profile);

    return {
      email: profile.emails?.[0]?.value,
      fullName: profile.displayName,
      avatar: profile.photos?.[0]?.value,
      googleId: profile.id,
      firstName: profile.name?.familyName,
      lastName: profile.name?.givenName,
    };
  }
}
