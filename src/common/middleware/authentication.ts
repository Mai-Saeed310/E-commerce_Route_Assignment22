import { JwtPayload } from 'jsonwebtoken';
import {Injectable, NestMiddleware, UnauthorizedException,} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import TokenService from '../token/token.service';
import { HydratedDocument } from 'mongoose';
import { User } from 'src/models/user.model';




export interface IRequest extends Request {
  user?: HydratedDocument<User>;
  decoded?: JwtPayload;
}


@Injectable()
export class Authentication implements NestMiddleware {
  constructor(private readonly tokenService: TokenService) {}
  async use(req: IRequest, res: Response, next: NextFunction) {
    // console.log(req.headers.authorization);

    if (!req.headers.authorization) {
      throw new UnauthorizedException('Authorization header is required');
    }

    const [prefix, token] = req.headers.authorization?.split(' ');
    const { ACCESS_SECRET_KEY } = this.tokenService.getSignature(prefix);
    const { user, decoded } = await this.tokenService.decodeToken_and_fetchUser(
      token,
      ACCESS_SECRET_KEY,
    );
    req.user = user;
    req.decoded = decoded;

    next();
  }
}
