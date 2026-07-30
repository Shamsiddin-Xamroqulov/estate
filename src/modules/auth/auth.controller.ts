import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Role } from 'src/common/constants/roles';
import { AuthUser } from 'src/common/decorators/current-user.decorator';
import { Public, Roles } from 'src/common/decorators/roles.decorator';
import { AuthService } from './auth.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { AdminRegisterDto } from './dto/admin-register.dto';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('admin/register')
  @HttpCode(201)
  registerAdmin(
    @Body() dto: AdminRegisterDto,
    @Req() req: { user?: AuthUser },
  ) {
    return this.authService.registerAdmin(dto, req.user?.role);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('admin/login')
  @HttpCode(200)
  loginAdmin(@Body() dto: AdminLoginDto) {
    return this.authService.loginAdmin(dto);
  }

  @Roles(Role.SUPER_ADMIN)
  @Post('admin/create')
  @HttpCode(201)
  createAdminBySuper(
    @Body() dto: AdminRegisterDto,
    @Req() req: { user: AuthUser },
  ) {
    return this.authService.registerAdmin(dto, req.user.role);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('otp/request')
  @HttpCode(200)
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('otp/verify')
  @HttpCode(200)
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }
}
