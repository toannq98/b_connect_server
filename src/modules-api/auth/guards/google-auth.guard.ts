// google-auth.guard.ts
import { AuthGuard } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  handleRequest(err, user) {
    if (err || !user) {
      // tương đương failureRedirect: "/login"
      throw err || new UnauthorizedException('Google authentication failed');
    }
    return user;
  }
}
