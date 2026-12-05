import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsArray,
  ArrayUnique,
  IsString,
  IsObject,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum TaxMode {
  EXCLUSIVE = 'exclusive',
  INCLUSIVE = 'inclusive',
  NONE = 'none',
}

export enum ReceiptField {
  LOGO = 'logo',
  STORE_NAME = 'storeName',
  STORE_ADDRESS = 'storeAddress',
  TRANSACTION_NUMBER = 'transactionNumber',
  DATE = 'date',
  CASHIER_NAME = 'cashierName',
  PAYMENT_METHOD = 'paymentMethod',
  SHIFT_ID = 'shiftId',
  ITEMS = 'items',
  SUBTOTAL = 'subtotal',
  DISCOUNT = 'discount',
  TOTAL = 'total',
  PAID_AMOUNT = 'paidAmount',
  CHANGE = 'change',
  FOOTER = 'footer',
}

export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  storeName?: string;

  @IsOptional()
  @IsString()
  store_name?: string;

  @IsOptional()
  @IsString()
  storeAddress?: string;

  @IsOptional()
  @IsString()
  store_address?: string;

  @IsOptional()
  @IsString()
  receiptFooter?: string;

  @IsOptional()
  @IsString()
  receipt_footer?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(ReceiptField, { each: true })
  receiptFields?: ReceiptField[];

  @IsOptional()
  @IsObject()
  @IsString({ each: true })
  receiptLabels?: Record<string, string>;

  @IsOptional()
  @IsEnum(TaxMode)
  taxMode?: TaxMode;

  @IsOptional()
  @IsEnum(TaxMode)
  tax_mode?: TaxMode;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  taxRate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tax_rate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  defaultMinStock?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  default_min_stock?: number;
}
