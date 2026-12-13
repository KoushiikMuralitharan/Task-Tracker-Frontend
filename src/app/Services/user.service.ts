import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { AuthResponse, User, UserDto } from '../Modal/User';

const TOKEN_KEY = 'authToken';
const EXPIRES_KEY = 'authExpiresAtUtc';
const USER_KEY = 'LoggedUser';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(private http: HttpClient) {}

  Adduser(obj: User): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.AUTH_API_URL}/register`, {
        userName: obj.userName,
        password: obj.password
      })
      .pipe(tap((res) => this.saveAuthSession(res)));
  }

  Login(userName: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.AUTH_API_URL}/login`, {
        userName,
        password
      })
      .pipe(tap((res) => this.saveAuthSession(res)));
  }

  Me(): Observable<UserDto> {
    return this.http.get<UserDto>(`${environment.AUTH_API_URL}/me`);
  }

  saveAuthSession(auth: AuthResponse): void {
    sessionStorage.setItem(TOKEN_KEY, auth.token);
    sessionStorage.setItem(EXPIRES_KEY, auth.expiresAtUtc);
    sessionStorage.setItem(
      USER_KEY,
      JSON.stringify({ userId: auth.userId, userName: auth.userName })
    );
  }

  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    const expiresAt = sessionStorage.getItem(EXPIRES_KEY);
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      this.logout();
      return false;
    }
    return true;
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EXPIRES_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  GetLoggedUserFromSession(): UserDto | null {
    const user = sessionStorage.getItem(USER_KEY);
    return user ? (JSON.parse(user) as UserDto) : null;
  }
}
