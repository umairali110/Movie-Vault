import * as bcrypt from 'bcrypt';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/changepassword.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  // --- existing methods auth.service.ts / jwt.strategy.ts depend on ---

  async findByEmail(email: string) {
    return this.userRepo.findOne({ where: { email } });
  }

  async findById(id: number) {
    return this.userRepo.findOne({ where: { id } });
  }

  async create(data: Partial<User>) {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  // --- profile/password/avatar methods ---

  async findSafeById(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const { password, ...safe } = user;
    return safe;
  }

  async updateProfile(id: number, dto: UpdateProfileDto) {
    await this.userRepo.update(id, dto);
    return this.findSafeById(id);
  }

  async updateAvatar(id: number, filename: string) {
    const avatarUrl = `/uploads/avatars/${filename}`;
    await this.userRepo.update(id, { avatar: avatarUrl });
    return this.findSafeById(id);
  }

  async changePassword(id: number, dto: ChangePasswordDto) {
    const user = await this.userRepo.findOne({
  where: { id },
  select: { id: true, password: true },
});
    if (!user) throw new NotFoundException('User not found');

    const matches = await bcrypt.compare(dto.currentPassword, user.password);
    if (!matches) throw new BadRequestException('Current password is incorrect');

    const sameAsOld = await bcrypt.compare(dto.newPassword, user.password);
    if (sameAsOld) throw new BadRequestException('New password must be different');

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    await this.userRepo.update(id, { password: hashed });
    return { message: 'Password updated successfully' };
  }
}