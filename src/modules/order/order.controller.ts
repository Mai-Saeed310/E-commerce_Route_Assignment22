import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFiles,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { OrderService } from './order.service';
import {  createOrderDto } from './order.dto';
import { Types } from 'mongoose';

@Controller('order')
export class OrderController {
  constructor(private readonly productService: OrderService) {}

  @Post('create-order')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createOrder(@Body() body: createOrderDto,
  @User() user: UserDocument) {
    return this.productService.createOrder({ body, user });
  }

  @Post('payment-strip/:id')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  paymentWithStripe( @User() user: UserDocument ,
  @Param('id') id: Types.ObjectId,
) {
    return this.productService.paymentWithStripe(id, user );
  }

  @Post('webhook')
  webhook( @Body() body : any ,
) {
    return this.productService.webhook(body );
  }

  @Post('refund/:id')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  refundOrder( @User() user: UserDocument ,
  @Param('id') id: Types.ObjectId,
) {
    return this.productService.refundOrder(id, user );
  }
}
