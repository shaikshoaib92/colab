import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Auth } from './entities/auth.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';

export interface UserListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  profile: string | null;
}

export interface UsersPage {
  data: UserListItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    hasMore: boolean;
  };
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Auth)
    private readonly authRepository: Repository<Auth>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create(createUserDto);
    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      relations: { organization: true, role: true },
    });
  }

  async findAllPaginated(query: QueryUsersDto): Promise<UsersPage> {
    const { page = 1, pageSize = 20 } = query;
    const term = query.search?.trim();

    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.auth', 'auth')
      .select([
        'user.id',
        'user.firstName',
        'user.lastName',
        'user.profile',
        'auth.email',
      ]);

    if (term) {
      qb.andWhere(
        '("user"."firstName" ILIKE :q OR "user"."lastName" ILIKE :q OR "auth"."email" ILIKE :q)',
        { q: `%${term}%` },
      );
    }

    const { entities: users, raw } = await qb
      .orderBy('user.createdAt', 'DESC')
      .limit(pageSize)
      .offset((page - 1) * pageSize)
      .getRawAndEntities<User>();

    const data: UserListItem[] = users.map((user, i) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      profile: user.profile,
      email:
        (raw[i] as unknown as Record<string, string | null> | undefined)
          ?.auth_email ?? null,
    }));

    const countQb = this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.auth', 'auth')
      .select('COUNT(DISTINCT "user"."id")', 'count');

    if (term) {
      countQb.andWhere(
        '("user"."firstName" ILIKE :q OR "user"."lastName" ILIKE :q OR "auth"."email" ILIKE :q)',
        { q: `%${term}%` },
      );
    }

    const countRow = await countQb.getRawOne<{ count: string }>();
    const total = Number(countRow?.count ?? 0);

    return {
      data,
      pagination: {
        page,
        pageSize,
        total,
        hasMore: page * pageSize < total,
      },
    };
  }

  async findOne(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: { organization: true, role: true },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User | null> {
    await this.userRepository.update(id, updateUserDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }

  async findByAuthEmail(email: string): Promise<Auth | null> {
    return this.authRepository.findOne({
      where: { email },
      relations: { user: true },
    });
  }
}
