import { Type } from 'class-transformer';
import {
  IsBooleanString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const NOTIFICATION_TYPES = [
  'transaction',
  'inventory',
  'catalog',
  'team',
  'device',
  'settings',
  'operations',
] as const;

export class ListNotificationsDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit = 10;
  @IsOptional() @IsBooleanString() unreadOnly?: string;
  @IsOptional()
  @IsIn(NOTIFICATION_TYPES)
  type?: (typeof NOTIFICATION_TYPES)[number];
  @IsOptional() @IsString() @MaxLength(100) search?: string;
}
