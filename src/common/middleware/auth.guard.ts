import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import TokenService from "../token/token.service";
import { IRequest } from "./authentication";





@Injectable()
export class AuthGuard implements CanActivate {

  constructor(
    private readonly tokenService: TokenService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request = context.switchToHttp().getRequest<IRequest>();

    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException(
        'Authorization header is required',
      );
    }

    const [prefix, token] = authorization.split(' ');

    const { ACCESS_SECRET_KEY } = this.tokenService.getSignature(prefix);

    const { user, decoded } = await this.tokenService.decodeToken_and_fetchUser(token,ACCESS_SECRET_KEY,);

    request.user = user;
    request.decoded = decoded;

    return true;
  }
}