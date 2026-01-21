import { ApiProperty } from '@nestjs/swagger';

export class UserAccessPermissions {
  [module: string]: string[];
}

export class AuthenticatedUserDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  department_name!: string;

  @ApiProperty()
  mpa_entity_id!: string;

  @ApiProperty()
  mpa_entity_name!: string;

  @ApiProperty()
  mpa_entity_alias!: string;

  @ApiProperty()
  mpa_entity_is_main!: boolean;

  @ApiProperty()
  access_level_id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  level!: string;

  @ApiProperty()
  is_assigned_only!: boolean;

  @ApiProperty()
  is_administrator!: boolean;

  @ApiProperty()
  force_password_change!: boolean;

  @ApiProperty({ type: UserAccessPermissions })
  access!: UserAccessPermissions;
}

export class UserPayloadDto {
  @ApiProperty({ type: AuthenticatedUserDto })
  user!: AuthenticatedUserDto;

  @ApiProperty()
  service!: string;

  @ApiProperty()
  exp?: number;
}
