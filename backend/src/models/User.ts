import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum UserType {
  CUSTOMER = 'customer',
  EXPERT = 'expert',
  ADMIN = 'admin'
}

export enum UserRole {
  CUSTOMER = 'customer',
  EXPERT = 'expert',
  ADMIN = 'admin'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  SUSPENDED = 'suspended'
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'first_name' })
  firstName!: string;

  @Column({ name: 'last_name' })
  lastName!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({ nullable: true })
  phone!: string;

  @Column({
    type: 'enum',
    enum: UserType,
    name: 'user_type'
  })
  userType!: UserType;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.CUSTOMER
  })
  role!: UserType;

  @Column({ default: 'active' })
  status!: string;

  @Column({ default: true, name: 'is_verified' })
  isVerified!: boolean;

  // Customer specific fields
  @Column({ nullable: true })
  address!: string;

  @Column({ nullable: true })
  city!: string;

  @Column({ nullable: true, name: 'zip_code' })
  zipCode!: string;

  // Expert specific fields
  @Column({ nullable: true, name: 'business_name' })
  businessName!: string;

  @Column({ nullable: true, name: 'business_type' })
  businessType!: string;

  @Column({ nullable: true })
  experience!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'hourly_rate' })
  hourlyRate!: number;

  @Column({ nullable: true })
  skills!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ nullable: true, name: 'profile_status', default: 'approved' })
  profileStatus!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}