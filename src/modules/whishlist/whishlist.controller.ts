import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { Body, Controller, Delete, Get, Param, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { WishlistService } from './whishlist.service';
import { createWishlistDto } from './whishlist.dto';
import { IdDto } from '../brand/brand.dto';

@Controller('wishlist')
export class  WishlistController {
  constructor(private readonly wishlistService:  WishlistService) {}

  @Post('wishlist-cart')
  @Auth('user')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createWhishlist(@Body() body: createWishlistDto, @User() user: UserDocument) {
    return this.wishlistService.createWishlist({ body, user });
  }

@Get()
@Auth('user')
getWishlist(
  @User() user: UserDocument,
) {
  return this.wishlistService.getWishlist(user);
}

@Delete(':id')
@Auth('user')
removeFromWishlist(
  @Param() params: IdDto,
  @User() user: UserDocument,
) {

  return this.wishlistService.removeFromWishlist({
    productId: params.id,
    user,
  });
}
}
