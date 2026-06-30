import {
  Injectable,
  ConflictException,
} from "@nestjs/common";

import * as bcrypt from "bcrypt";

import { RegisterDto } from "./dto/register-auth.dto";
import { LoginDto } from "./dto/login-auth.dto";
import { UsersService } from "src/user/user.service";
import { JwtService } from '@nestjs/jwt';
import {
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()

export class AuthService {

constructor(

private usersService:UsersService,
 private jwtService: JwtService,

){}

async register(dto:RegisterDto){

const exists=await this.usersService.findByEmail(dto.email);

if(exists){

throw new ConflictException("Email already exists");

}

const hash=await bcrypt.hash(dto.password,10);

const user=await this.usersService.create({

name:dto.name,

email:dto.email,

password:hash

});

const { password, ...safeUser } = user;

return {
  message: "User registered successfully",
  user: safeUser,
};

}
async login(dto: LoginDto) {
  const user = await this.usersService.findByEmail(dto.email);

  if (!user) {
    throw new UnauthorizedException('Invalid email or password');
  }

  const matched = await bcrypt.compare(dto.password, user.password);

  if (!matched) {
    throw new UnauthorizedException('Invalid email or password');
  }

  const payload = {
    sub: user.id,
    email: user.email,
  };

  const token = await this.jwtService.signAsync(payload);

  return {
    access_token: token,

    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
}

}