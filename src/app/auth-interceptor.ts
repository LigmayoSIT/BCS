import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Auth } from './auth';

// Sends the admin token with every request, and logs out if the server says it is no longer valid.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const auth = inject(Auth);
    const token = auth.token();

    if (token){
        req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }
    return next(req).pipe(
        catchError(err => {
            if (token && err.status === 401) auth.logout();
            return throwError(() => err);
        })
    );
};
