import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index
} from 'typeorm';

export enum OTPType {
  EMAIL_VERIFICATION = 'email_verification',
  PASSWORD_RESET = 'password_reset',
  MOBILE_VERIFICATION = 'mobile_verification'
}

export enum OTPStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  EXPIRED = 'expired'
}

@Entity('otps')
@Index(['email', 'type', 'status'])
export class OTP {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  email!: string;

  @Column({ length: 6 })
  otp_code!: string;

  @Column({
    type: 'enum',
    enum: OTPType
  })
  type!: OTPType;

  @Column({
    type: 'enum',
    enum: OTPStatus,
    default: OTPStatus.PENDING
  })
  status!: OTPStatus;

  @Column()
  expires_at!: Date;

  @Column({ default: 0 })
  attempts!: number;

  @Column({ nullable: true })
  user_id?: number;

  @CreateDateColumn()
  created_at!: Date;

  // Check if OTP is expired
  get isExpired(): boolean {
    return new Date() > this.expires_at;
  }

  // Check if OTP is valid (not expired and pending)
  get isValid(): boolean {
    return this.status === OTPStatus.PENDING && !this.isExpired;
  }

  // Generate new OTP code
  static generateOTPCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Create OTP with expiration
  static createWithExpiration(
    email: string, 
    type: OTPType, 
    expirationMinutes: number = 10,
    userId: number
  ): Partial<OTP> {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expirationMinutes);

    return {
      email,
      otp_code: this.generateOTPCode(),
      type,
      expires_at: expiresAt,
      user_id: userId,
      status: OTPStatus.PENDING,
      attempts: 0
    };
  }
}