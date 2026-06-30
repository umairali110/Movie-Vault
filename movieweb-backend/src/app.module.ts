import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoriteMovie } from './favorite/entities/favorite.entity';
import { MovieModule } from './movie/movie.module';
import { FavoriteModule } from './favorite/favorite.module';
import { AuthModule } from './auth/auth.module';
import { User } from './user/entities/user.entity';
import { UsersModule } from './user/user.module';
import { UsersService } from './user/user.service';

@Module({
  imports: [

    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({

      type: "postgres",

      host: process.env.DB_HOST,

      port: Number(process.env.DB_PORT),

      username: process.env.DB_USERNAME,

      password: process.env.DB_PASSWORD,

      database: process.env.DB_DATABASE,

      entities: [User, FavoriteMovie],

      synchronize: true,

    }),

    UsersModule,

    AuthModule,

    MovieModule,

    FavoriteModule,

  ],
})
export class AppModule {}