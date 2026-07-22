import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { Auth } from '../users/entities/auth.entity';
import { User } from '../users/entities/user.entity';
import type { RegisterDto } from './dto/register.dto';
import type { Repository } from 'typeorm';

describe('AuthService', () => {
  let service: AuthService;
  let authRepository: jest.Mocked<Repository<Auth>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockOrgId = '550e8400-e29b-41d4-a716-446655440001';
  const mockRoleId = '550e8400-e29b-41d4-a716-446655440002';

  const mockUser: User = {
    id: mockUserId,
    firstName: 'John',
    lastName: 'Doe',
    profile: null,
    organizationId: mockOrgId,
    roleId: mockRoleId,
    organization: null as any,
    role: null as any,
    auth: null as any,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockAuth: Auth = {
    id: 'auth-uuid',
    userId: mockUserId,
    email: 'john@example.com',
    passwordHash: '$2b$10$abcdefghijklmnopqrstuuABCDEFGHijklmnopqrstuvWXyz',
    lastLoggedInAt: null,
    user: null as any,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRegisterDto: RegisterDto = {
    email: 'john@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
    organizationId: mockOrgId,
    roleId: mockRoleId,
  };

  beforeEach(async () => {
    const mockAuthRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const mockUserRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Auth), useValue: mockAuthRepository },
        { provide: getRepositoryToken(User), useValue: mockUserRepository },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    authRepository = module.get(getRepositoryToken(Auth));
    userRepository = module.get(getRepositoryToken(User));
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      authRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);
      authRepository.create.mockReturnValue(mockAuth);
      authRepository.save.mockResolvedValue(mockAuth);

      const result = await service.register(mockRegisterDto);

      expect(result).toEqual({
        id: mockUserId,
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe',
        organizationId: mockOrgId,
        roleId: mockRoleId,
      });
      expect(authRepository.findOne).toHaveBeenCalledWith({ where: { email: 'john@example.com' } });
      expect(userRepository.create).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        organizationId: mockOrgId,
        roleId: mockRoleId,
      });
      expect(authRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate email', async () => {
      authRepository.findOne.mockResolvedValue(mockAuth);

      await expect(service.register(mockRegisterDto)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should hash the password before saving', async () => {
      authRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);
      authRepository.create.mockReturnValue(mockAuth);
      authRepository.save.mockResolvedValue(mockAuth);

      await service.register(mockRegisterDto);

      const authCreateCall = authRepository.create.mock.calls[0][0];
      expect(authCreateCall.passwordHash).not.toBe('password123');
      expect(authCreateCall.passwordHash).toMatch(/^\$2[ab]\$\d+/);
    });
  });

  describe('validateUser', () => {
    it('should return user for valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      const authWithHash = { ...mockAuth, passwordHash: hashedPassword };
      authRepository.findOne.mockResolvedValue(authWithHash);
      authRepository.save.mockResolvedValue(authWithHash);
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.validateUser('john@example.com', 'password123');

      expect(result).toEqual(mockUser);
      expect(authRepository.save).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for non-existent email', async () => {
      authRepository.findOne.mockResolvedValue(null);

      await expect(
        service.validateUser('nonexistent@example.com', 'password123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for wrong password', async () => {
      const hashedPassword = await bcrypt.hash('correctpassword', 10);
      const authWithHash = { ...mockAuth, passwordHash: hashedPassword };
      authRepository.findOne.mockResolvedValue(authWithHash);

      await expect(
        service.validateUser('john@example.com', 'wrongpassword'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should update lastLoggedInAt on successful validation', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      const authWithHash = { ...mockAuth, passwordHash: hashedPassword };
      authRepository.findOne.mockResolvedValue(authWithHash);
      authRepository.save.mockResolvedValue(authWithHash);
      userRepository.findOne.mockResolvedValue(mockUser);

      await service.validateUser('john@example.com', 'password123');

      const saveCall = authRepository.save.mock.calls[0][0] as Auth;
      expect(saveCall.lastLoggedInAt).toBeInstanceOf(Date);
    });
  });

  describe('login', () => {
    it('should return user and token', async () => {
      jwtService.sign.mockReturnValue('mock-jwt-token');

      const result = await service.login(mockUser);

      expect(result).toEqual({
        user: mockUser,
        token: 'mock-jwt-token',
      });
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: mockUserId });
    });
  });

  describe('validateJwtPayload', () => {
    it('should return user for valid payload', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.validateJwtPayload({ sub: mockUserId });

      expect(result).toEqual(mockUser);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockUserId },
        relations: { organization: true, role: true },
      });
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        service.validateJwtPayload({ sub: 'nonexistent-id' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
