export class User {
  userId!: number;
  userName: string;
  password: string;

  constructor() {
    this.userName = '';
    this.password = '';
  }
}

export interface AuthResponse {
  userId: number;
  userName: string;
  token: string;
  expiresAtUtc: string;
}

export interface UserDto {
  userId: number;
  userName: string;
}
