import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Auth } from '../users/entities/auth.entity';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth)
    private readonly authRepository: Repository<Auth>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, firstName, lastName, organizationId, roleId } =
      registerDto;

    const existingAuth = await this.authRepository.findOne({
      where: { email },
    });
    if (existingAuth) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      firstName,
      lastName,
      organizationId,
      roleId,
    });
    const savedUser = await this.userRepository.save(user);

    const auth = this.authRepository.create({
      userId: savedUser.id,
      email,
      passwordHash,
    });
    await this.authRepository.save(auth);

    return {
      id: savedUser.id,
      email,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      organizationId: savedUser.organizationId,
      roleId: savedUser.roleId,
    };
  }

  async validateUser(email: string, password: string): Promise<User> {
    const auth = await this.authRepository.findOne({ where: { email } });
    if (!auth) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, auth.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    auth.lastLoggedInAt = new Date();
    await this.authRepository.save(auth);

    const user = await this.userRepository.findOne({
      where: { id: auth.userId },
      relations: { organization: true, role: true },
    });

    return user!;
  }

  async login(user: User) {
    const token = this.generateToken(user.id);
    return {
      user,
      token,
    };
  }

  async validateJwtPayload(payload: { sub: string }): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
      relations: { organization: true, role: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }

  private generateToken(userId: string): string {
    return this.jwtService.sign({ sub: userId });
  }
}
