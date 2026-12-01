import { Routes } from '@angular/router';
import { NavigationBar } from './navigation-bar/navigation-bar';
import { MainPage } from './main-page/main-page';
import { FormsPage } from './forms-page/forms-page';
import { PublicViewingPage } from './public-viewing-page/public-viewing-page';
import { AboutPage } from './about-page/about-page';
import { LoginPage } from './login-page/login-page';
import { TicketDetailPage } from './ticket-detail-page/ticket-detail-page';
import { TicketEditPage } from './ticket-edit-page/ticket-edit-page';
import { NotFoundPage } from './not-found-page/not-found-page';
import { adminGuard } from './auth-guard';

export const routes: Routes = [
    {path: 'main-page', component: MainPage},
    {path: 'forms-page', component: FormsPage},
    {path: 'public-viewing-page', component: PublicViewingPage, canActivate: [adminGuard]},
    {path: 'public-viewing-page/:id', component: TicketDetailPage, canActivate: [adminGuard]},
    {path: 'public-viewing-page/:id/edit', component: TicketEditPage, canActivate: [adminGuard]},
    {path: 'admin-login', component: LoginPage},
    {path: 'about-page', component: AboutPage},
    {path: '', redirectTo: 'main-page', pathMatch: 'full'},
    {path: '**', component: NotFoundPage}
];
