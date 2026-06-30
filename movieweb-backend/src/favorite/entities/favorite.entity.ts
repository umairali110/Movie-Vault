import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";

import { User } from "src/user/entities/user.entity";

@Entity("favorite_movies")

@Index(["user", "movieId"], { unique: true })

export class FavoriteMovie {

  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, user => user.favorites, {
    onDelete: "CASCADE",
  })

  @JoinColumn()

  user!: User;

  @Column()
  movieId!: number;

  @Column()
  title!: string;

  @Column()
  posterPath!: string;

  @Column({
    nullable: true,
  })
  backdropPath!: string;

  @Column("text")
  overview!: string;

  @Column()
  releaseDate!: string;

  @Column("float")
  rating!: number;

  @Column()
  mediaType!: string;

  @CreateDateColumn()
  createdAt!: Date;
}