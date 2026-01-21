import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { UtilityService } from './utility.service';
import { UtilityPingDto } from './dto/utility-ping.dto';
import { UtilityHealthcheckDto } from './dto/utility-healthcheck.dto';
import { WebResponseDto } from 'src/common/dto/web-response.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Public()
@Controller('/v1/utilities')
export class UtilityController {
  constructor(private readonly utilityService: UtilityService) {}
  @Get('/ping')
  @HttpCode(HttpStatus.OK)
  ping(): WebResponseDto<UtilityPingDto> {
    const result = this.utilityService.ping();

    return new WebResponseDto({
      data: result,
      message: 'Successfully pinged the utility service',
    });
  }

  @Get('/healthcheck')
  @HttpCode(HttpStatus.OK)
  async healthcheck(): Promise<WebResponseDto<UtilityHealthcheckDto>> {
    const result = await this.utilityService.healthcheck();

    return new WebResponseDto({
      data: result,
      message: 'Successfully performed health check on the utility service',
    });
  }
}
