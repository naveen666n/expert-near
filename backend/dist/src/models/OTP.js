"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OTP = exports.OTPStatus = exports.OTPType = void 0;
const typeorm_1 = require("typeorm");
var OTPType;
(function (OTPType) {
    OTPType["EMAIL_VERIFICATION"] = "email_verification";
    OTPType["PASSWORD_RESET"] = "password_reset";
    OTPType["MOBILE_VERIFICATION"] = "mobile_verification";
})(OTPType || (exports.OTPType = OTPType = {}));
var OTPStatus;
(function (OTPStatus) {
    OTPStatus["PENDING"] = "pending";
    OTPStatus["VERIFIED"] = "verified";
    OTPStatus["EXPIRED"] = "expired";
})(OTPStatus || (exports.OTPStatus = OTPStatus = {}));
let OTP = class OTP {
    id;
    email;
    otp_code;
    type;
    status;
    expires_at;
    attempts;
    user_id;
    created_at;
    // Check if OTP is expired
    get isExpired() {
        return new Date() > this.expires_at;
    }
    // Check if OTP is valid (not expired and pending)
    get isValid() {
        return this.status === OTPStatus.PENDING && !this.isExpired;
    }
    // Generate new OTP code
    static generateOTPCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    // Create OTP with expiration
    static createWithExpiration(email, type, expirationMinutes = 10, userId) {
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
};
exports.OTP = OTP;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], OTP.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], OTP.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 6 }),
    __metadata("design:type", String)
], OTP.prototype, "otp_code", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: OTPType
    }),
    __metadata("design:type", String)
], OTP.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: OTPStatus,
        default: OTPStatus.PENDING
    }),
    __metadata("design:type", String)
], OTP.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Date)
], OTP.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], OTP.prototype, "attempts", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], OTP.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], OTP.prototype, "created_at", void 0);
exports.OTP = OTP = __decorate([
    (0, typeorm_1.Entity)('otps'),
    (0, typeorm_1.Index)(['email', 'type', 'status'])
], OTP);
//# sourceMappingURL=OTP.js.map