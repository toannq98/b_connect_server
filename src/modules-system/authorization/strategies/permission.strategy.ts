// import { Injectable } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { Strategy } from 'passport-custom';
// import { AuthorizationService } from '../authorization.service';
// import type { Request } from 'express';
// import { AuthUser } from 'src/modules-api/auth/types';

// // import { jwtConstants } from './constants';

// @Injectable()
// export class PermissionStrategy extends PassportStrategy(
//   Strategy,
//   'permission',
// ) {
//   constructor(private readonly authorizationService: AuthorizationService) {
//     super();
//   }

//   async validate(req: Request) {
//     const user = req.user as AuthUser;

//     const method = req.method;
//     const endpoint = req.baseUrl + req.route?.path;

//     return await this.authorizationService.checkPermission({
//       user,
//       method,
//       endpoint,
//     });
//   }
// }
