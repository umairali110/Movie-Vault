import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';

import { FavoriteMovie } from 'src/favorite/entities/favorite.entity';

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    length: 100,
  })
  name!: string;

  @Column({
    unique: true,
  })
  email!: string;

  @Column()
  password!: string;

  @OneToMany(() => FavoriteMovie, (favorite) => favorite.user)
  favorites!: FavoriteMovie[];

  @CreateDateColumn()
  createdAt!: Date;

   @Column({ nullable: true })
  avatar!: string;
}