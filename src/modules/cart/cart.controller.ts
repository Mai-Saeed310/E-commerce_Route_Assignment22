import { FileInterceptor } from '@nestjs/platform-express';
import {Body,Controller,Delete,Get,Param,ParseFilePipe,Patch,Post,Query,UploadedFile,UseInterceptors,UsePipes,ValidationPipe,} from '@nestjs/common';
import multerCloud from 'src/common/middleware/multer.cloud';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { createCartDto, UpdateQuantityDto } from './cart.dto';
import { CartService } from './cart.service';
import { Types } from 'mongoose';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('creat-cart')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createCart(
    @Body() body: createCartDto,
    @User() user: UserDocument,
  ) {
    return this.cartService.createCart({ body, user });
  }

@Delete(':productId')
@Auth('user')
removeFromCart(
  @Param('productId') productId: Types.ObjectId,
  @User() user: UserDocument,
) {
  return this.cartService.removeFromCart({productId, user,});
}

@Patch('update-quantity/:productId')
@Auth('user')
updateQuantity(
  @Param('productId') productId: Types.ObjectId,
  @Body() body: UpdateQuantityDto,
  @User() user: UserDocument,
) {
  return this.cartService.updateQuantity({
    productId,
    quantity: body.quantity,
    user,
  });
}
}
