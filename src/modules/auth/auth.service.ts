import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { Role } from 'src/common/constants/roles';
import { normalizePhone } from 'src/common/constants/phone';
import { sanitizeAdmin, sanitizeClient } from 'src/common/utils/sanitize';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { AdminRegisterDto } from './dto/admin-register.dto';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

const BCRYPT_ROUNDS = 12;
const OTP_TTL_MS = 5 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async registerAdmin(dto: AdminRegisterDto, requesterRole?: Role) {
    const phone = normalizePhone(dto.phone_number);
    const adminCount = await this.prisma.admins.count();
    const isBootstrap = adminCount === 0;

    if (!isBootstrap && requesterRole !== Role.SUPER_ADMIN) {
      throw new ForbiddenException(
        'Only a super admin can create new admin accounts',
      );
    }

    const existing = await this.prisma.admins.findUnique({
      where: { phone_number: phone },
    });
    if (existing) throw new ConflictException('Admin already exists');

    const isSuperAdmin = isBootstrap ? true : Boolean(dto.is_super_admin);
    const password_hash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const admin = await this.prisma.admins.create({
      data: {
        first_name: dto.first_name,
        last_name: dto.last_name,
        phone_number: phone,
        password_hash,
        is_super_admin: isSuperAdmin,
      },
    });

    const tokens = await this.signTokens({
      sub: admin.id,
      role: admin.is_super_admin ? Role.SUPER_ADMIN : Role.ADMIN,
      phone_number: admin.phone_number,
    });

    return {
      ...tokens,
      admin: sanitizeAdmin(admin as unknown as Record<string, unknown>),
    };
  }

  async loginAdmin(dto: AdminLoginDto) {
    const phone = normalizePhone(dto.phone_number);
    const admin = await this.prisma.admins.findUnique({
      where: { phone_number: phone },
    });
    if (!admin) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, admin.password_hash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.signTokens({
      sub: admin.id,
      role: admin.is_super_admin ? Role.SUPER_ADMIN : Role.ADMIN,
      phone_number: admin.phone_number,
    });

    return {
      ...tokens,
      admin: sanitizeAdmin(admin as unknown as Record<string, unknown>),
    };
  }

  async requestOtp(dto: RequestOtpDto) {
    const phone = normalizePhone(dto.phone_number);
    const otp = randomInt(100000, 1000000).toString();
    const otp_hash = await bcrypt.hash(otp, BCRYPT_ROUNDS);
    const otp_expires = new Date(Date.now() + OTP_TTL_MS);

    await this.prisma.clients.upsert({
      where: { phone_number: phone },
      create: {
        first_name: dto.first_name,
        last_name: dto.last_name,
        phone_number: phone,
        language: dto.language ?? 'uz',
        otp_hash,
        otp_expires,
      },
      update: {
        first_name: dto.first_name,
        last_name: dto.last_name,
        ...(dto.language ? { language: dto.language } : {}),
        otp_hash,
        otp_expires,
      },
    });

    // In production, send via SMS provider. Never log OTPs in production.
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    if (nodeEnv !== 'production') {
      this.logger.debug(`Dev OTP for ${phone}: ${otp}`);
    }

    return {
      message: 'OTP sent successfully',
      expires_in_seconds: OTP_TTL_MS / 1000,
      ...(nodeEnv !== 'production' ? { debug_otp: otp } : {}),
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const phone = normalizePhone(dto.phone_number);
    const client = await this.prisma.clients.findUnique({
      where: { phone_number: phone },
    });

    if (!client?.otp_hash || !client.otp_expires) {
      throw new BadRequestException('No OTP requested for this phone number');
    }

    if (client.otp_expires.getTime() < Date.now()) {
      throw new UnauthorizedException('OTP has expired');
    }

    const valid = await bcrypt.compare(dto.otp, client.otp_hash);
    if (!valid) throw new UnauthorizedException('Invalid OTP');

    const updated = await this.prisma.clients.update({
      where: { id: client.id },
      data: { otp_hash: null, otp_expires: null },
    });

    const tokens = await this.signTokens({
      sub: updated.id,
      role: Role.CLIENT,
      phone_number: updated.phone_number,
    });

    return {
      ...tokens,
      client: sanitizeClient(updated as unknown as Record<string, unknown>),
    };
  }

  private async signTokens(payload: {
    sub: number;
    role: Role;
    phone_number: string;
  }) {
    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN', '7d');
    const access_token = await this.jwtService.signAsync(payload, {
      expiresIn: expiresIn as `${number}d`,
    });
    return { access_token, token_type: 'Bearer' as const };
  }
}
