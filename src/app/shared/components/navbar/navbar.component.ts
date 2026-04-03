import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="navbar-brand">
        <a routerLink="/dashboard" class="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="7" height="18" rx="2" fill="var(--primary)"/>
            <rect x="14" y="3" width="7" height="10" rx="2" fill="var(--inprogress)"/>
            <rect x="14" y="16" width="7" height="5" rx="2" fill="var(--done)"/>
          </svg>
          <span>Kanban</span>
        </a>
      </div>
      
      <div class="navbar-user">
        <span class="user-email">{{ auth.currentUser()?.email }}</span>
        <button class="btn btn-ghost" (click)="logout()">Logout</button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      height: 56px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .navbar-brand {
      display: flex;
      align-items: center;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: var(--text-primary);
      font-weight: 600;
      font-size: 18px;
    }

    .logo:hover {
      color: var(--primary);
    }

    .navbar-user {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .user-email {
      font-size: 14px;
      color: var(--text-secondary);
    }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}

  logout(): void {
    this.auth.logout();
  }
}
