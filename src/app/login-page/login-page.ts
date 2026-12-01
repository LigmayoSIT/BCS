import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth } from '../auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login-page',
  styleUrl: './login-page.css',
  templateUrl: './login-page.html',
})
export class LoginPage {
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  auth = inject(Auth);
  errorMessage = signal('');

  loginForm = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  onSubmit(){
    if (this.loginForm.invalid) return;
    const { username, password } = this.loginForm.getRawValue();

    this.auth.login(username, password).subscribe({
      next: () => this.router.navigate(['/public-viewing-page']),
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.status === 401 ? 'Wrong username or password.' : 'Cannot reach the server.');
      },
    });
  }
}
