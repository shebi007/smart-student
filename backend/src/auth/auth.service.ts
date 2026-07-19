import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { User } from '../entities/user.entity';
import { AuthLog } from '../entities/auth-log.entity';
import { PasswordResetToken } from '../entities/password-reset-token.entity';
import { AuthEvent } from '../common/enums';
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { EmailService } from './email.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    @InjectRepository(AuthLog)
    private authLogRepo: Repository<AuthLog>,
    @InjectRepository(PasswordResetToken)
    private resetTokenRepo: Repository<PasswordResetToken>,
    private jwtService: JwtService,
    private config: ConfigService,
    private emailService: EmailService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersRepo.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashed = await bcrypt.hash(dto.password, 12);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = this.usersRepo.create({
      name: dto.name,
      email: dto.email,
      password: hashed,
      role: dto.role,
      emailVerified: false,
      emailVerificationToken: verificationToken,
    });
    await this.usersRepo.save(user);

    await this.emailService.sendVerificationEmail(dto.email, verificationToken);

    return {
      message:
        'Registration successful. Please check your email to verify your account.',
      verificationToken:
        this.config.get('NODE_ENV') === 'development'
          ? verificationToken
          : undefined,
    };
  }

  async verifyEmail(token: string) {
    const user = await this.usersRepo.findOne({
      where: { emailVerificationToken: token },
    });

    if (!user) {
      throw new BadRequestException('Invalid verification token');
    }

    user.emailVerified = true;
    user.emailVerificationToken = null;
    await this.usersRepo.save(user);
    return { message: 'Email verified successfully. You can now login.' };
  }

  async login(dto: LoginDto, ipAddress?: string) {
    const user = await this.usersRepo.findOne({ where: { email: dto.email } });

    if (!user) {
      await this.logAuth(null, AuthEvent.FAILED, ipAddress, dto.email);
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException(
        `Account locked until ${user.lockedUntil.toISOString()}`,
      );
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000);
        user.failedLoginAttempts = 0;
        await this.usersRepo.save(user);
        await this.logAuth(user.id, AuthEvent.LOCKED, ipAddress);
        throw new UnauthorizedException(
          'Account locked after 5 failed attempts. Try again in 30 minutes.',
        );
      }
      await this.usersRepo.save(user);
      await this.logAuth(user.id, AuthEvent.FAILED, ipAddress);
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException('Please verify your email before login');
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    await this.usersRepo.save(user);
    await this.logAuth(user.id, AuthEvent.LOGIN, ipAddress);

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async logout(userId: number, ipAddress?: string) {
    await this.logAuth(userId, AuthEvent.LOGOUT, ipAddress);
    return { message: 'Logged out successfully' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersRepo.findOne({
      where: { email: dto.email },
    });
    if (!user) {
      return { message: 'If the email exists, a reset link has been sent.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const resetToken = this.resetTokenRepo.create({
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    await this.resetTokenRepo.save(resetToken);
    await this.emailService.sendPasswordResetEmail(dto.email, token);

    return {
      message: 'If the email exists, a reset link has been sent.',
      resetToken:
        this.config.get('NODE_ENV') === 'development' ? token : undefined,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const resetToken = await this.resetTokenRepo.findOne({
      where: { token: dto.token, used: false },
      relations: ['user'],
    });

    if (!resetToken || resetToken.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    resetToken.user.password = await bcrypt.hash(dto.password, 12);
    resetToken.used = true;
    await this.usersRepo.save(resetToken.user);
    await this.resetTokenRepo.save(resetToken);

    return { message: 'Password reset successfully' };
  }

  private async logAuth(
    userId: number | null,
    event: AuthEvent,
    ipAddress?: string,
    email?: string,
  ) {
    await this.authLogRepo.save(
      this.authLogRepo.create({ userId, event, ipAddress, email }),
    );
  }
}
