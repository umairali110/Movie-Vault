import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { FavoriteMovie } from './entities/favorite.entity';

import { User } from 'src/user/entities/user.entity';

import { CreateFavoriteDto } from './dto/creaate-favorite.dto';

@Injectable()
export class FavoriteService {
  constructor(
    @InjectRepository(FavoriteMovie)
    private favoriteRepo: Repository<FavoriteMovie>,
  ) {}

  async create(user: User, dto: CreateFavoriteDto) {
    const exists = await this.favoriteRepo.findOne({
      where: {
        user: {
          id: user.id,
        },
        movieId: dto.movieId,
      },
      relations: {
  user: true,
},
    });

    if (exists) {
      throw new BadRequestException(
        'Movie already added to favorites',
      );
    }

    const favorite = this.favoriteRepo.create({
      ...dto,
      user,
    });

    return this.favoriteRepo.save(favorite);
  }

  async findAll(user: User) {
    return this.favoriteRepo.find({
      where: {
        user: {
          id: user.id,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async remove(user: User, movieId: number) {
    const favorite = await this.favoriteRepo.findOne({
      where: {
        user: {
          id: user.id,
        },
        movieId,
      },
      relations: {
  user: true,
},
    });

    if (!favorite) {
      throw new BadRequestException(
        'Favorite not found',
      );
    }

    await this.favoriteRepo.remove(favorite);

    return {
      message: 'Removed successfully',
    };
  }
}