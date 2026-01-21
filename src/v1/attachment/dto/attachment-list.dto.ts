import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class AttachmentListItemDto {
  @Expose()
  @ApiProperty()
  id!: string;

  @Expose()
  @ApiProperty()
  name!: string;
}

export class AttachmentListDto {
  @ApiProperty({ type: [AttachmentListItemDto] })
  attachments!: AttachmentListItemDto[];
}
