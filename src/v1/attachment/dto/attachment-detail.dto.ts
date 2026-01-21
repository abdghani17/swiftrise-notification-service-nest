import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class AttachmentDetailItemDto {
  @Expose()
  @ApiProperty()
  id!: string;

  @Expose()
  @ApiProperty()
  name!: string;
}

export class AttachmentDetailDto {
  @ApiProperty({ type: [AttachmentDetailItemDto] })
  attachment!: AttachmentDetailItemDto;
}
