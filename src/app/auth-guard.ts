import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

// Only a logged-in admin may open the ticket pages.
export const adminGuard: CanActivateFn = () => {
    const auth = inject(Auth);
    const router = inject(Router);
    return auth.isLoggedIn() ? true : router.createUrlTree(['/admin-login']);
};
