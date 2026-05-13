import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User } from '../../shared/models/user-response-model';

@Injectable({
    providedIn: 'root',
})
export class LoginAuthService {
    baseUrl = 'http://localhost:3000/auth';

    constructor(private http: HttpClient) { console.log('HttpClient injected:', this.http); }


    postAuth(email: string, password: string) {
        return this.http.post(`${this.baseUrl}/login`, { email, password }, { withCredentials: true });
    }

    getMe() {
        return this.http.get<User>(`${this.baseUrl}/me`, { withCredentials: true });
    }

    refresh() {
        return this.http.post(`${this.baseUrl}/refresh`, {}, { withCredentials: true });
    }

    logout() {
        return this.http.post(`${this.baseUrl}/logout`, {}, { withCredentials: true });
    }
}





