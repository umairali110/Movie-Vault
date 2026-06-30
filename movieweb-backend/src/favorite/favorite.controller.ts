import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import { FavoriteService } from './favorite.service';

import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guards';
import { CurrentUser } from "src/auth/decorators/current-user.decorator";
import { User } from "src/user/entities/user.entity";

import { CreateFavoriteDto } from './dto/creaate-favorite.dto';

@Controller('favorite')
@UseGuards(JwtAuthGuard)
export class FavoriteController {
  constructor(
    private favoriteService: FavoriteService,
  ) {}

  @Post()
  create(
    @Req() req,
    @Body() dto: CreateFavoriteDto,
  ) {
    return this.favoriteService.create(
      req.user,
      dto,
    );
  }

@Get()
findAll(
   @CurrentUser() user: User
){
   return this.favoriteService.findAll(user);
}

  @Delete(':movieId')
  remove(
    @Req() req,
    @Param('movieId') movieId: string,
  ) {
    return this.favoriteService.remove(
      req.user,
      Number(movieId),
    );
  }
}
