import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';
import { JwtPayload } from 'jsonwebtoken';
import { UserRepository } from 'src/Repository/user.repository';

@Injectable()
class TokenService {
  constructor(
    private jwtService: JwtService,
    private readonly UserRepository: UserRepository,
  ) {}

  GenerateToken = ({
    payload,
    options,
  }: {
    payload: object;
    options?: JwtSignOptions;
  }): Promise<string> => {
    return this.jwtService.signAsync(payload, options);
  };

  VerifyToken = ({
    token,
    options,
  }: {
    options: JwtVerifyOptions;
    token: string;
  }): Promise<JwtPayload> => {
    return this.jwtService.verifyAsync(token, options);
  };

  getSignature = (prefix: string) => {
    let ACCESS_SECRET_KEY = '';
    let REFRESH_SECRET_KEY = '';
    if (prefix === process.env.PREFIX_USER) {
      ACCESS_SECRET_KEY = process.env.ACCESS_SECRET_KEY_USER!;
      REFRESH_SECRET_KEY = process.env.REFRESH_SECRET_KEY_USER!;
    } else if (prefix === process.env.PREFIX_ADMIN) {
      ACCESS_SECRET_KEY = process.env.ACCESS_SECRET_KEY_ADMIN!;
      REFRESH_SECRET_KEY = process.env.REFRESH_SECRET_KEY_ADMIN!;
    } else {
      throw new BadRequestException('inValid prefix');
    }
    return { ACCESS_SECRET_KEY, REFRESH_SECRET_KEY };
  };

  decodeToken_and_fetchUser = async (token: string, secret_key: string) => {
    const decoded = await this.VerifyToken({
      token,
      options: { secret: secret_key },
    });
    if (!decoded ?.id) {
      throw new BadRequestException('inValid token payload');
    }

    const user = await this.UserRepository.findOne({ filter: { _id: decoded.id } });
    if (!user) {
      throw new BadRequestException('user not exist');
    }

    return { user, decoded };
  };

  
}

export default TokenService;
