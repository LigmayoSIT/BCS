import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class Auth {
    private http = inject(HttpClient);
    private router = inject(Router);

    token = signal<string | null>(sessionStorage.getItem('adminToken'));
    isLoggedIn = computed(() => this.token() !== null);

    login(username: string, password: string){
        return this.http.post<{ token: string }>('http://localhost:5000/api/login', { username, password }).pipe(
            tap(result => {
                sessionStorage.setItem('adminToken', result.token);
                this.token.set(result.token);
            })
        );
    }
    logout(){
        sessionStorage.removeItem('adminToken');
        this.token.set(null);
        this.router.navigate(['/admin-login']);
    }
}
