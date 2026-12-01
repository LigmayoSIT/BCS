import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { Auth } from '../auth';

@Component({
  imports: [RouterLink, RouterLinkActive, NgOptimizedImage],
  selector: 'app-navigation-bar',
  styleUrl: './navigation-bar.css',
  templateUrl: './navigation-bar.html',
  standalone: true
})
export class NavigationBar {
  auth = inject(Auth);
}
