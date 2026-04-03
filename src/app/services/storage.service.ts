import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly USERS_KEY = 'kanban_users';
  private readonly CURRENT_USER_KEY = 'kanban_current_user';
  private readonly PROJECTS_KEY = 'kanban_projects';
  private readonly CARDS_KEY = 'kanban_cards';

  saveUsers(users: any[]): void {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  loadUsers(): any[] {
    const data = localStorage.getItem(this.USERS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveCurrentUser(user: any | null): void {
    if (user) {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.CURRENT_USER_KEY);
    }
  }

  loadCurrentUser(): any | null {
    const data = localStorage.getItem(this.CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  }

  saveProjects(projects: any[]): void {
    localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(projects));
  }

  loadProjects(): any[] {
    const data = localStorage.getItem(this.PROJECTS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveCards(cards: any[]): void {
    localStorage.setItem(this.CARDS_KEY, JSON.stringify(cards));
  }

  loadCards(): any[] {
    const data = localStorage.getItem(this.CARDS_KEY);
    return data ? JSON.parse(data) : [];
  }

  clear(): void {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }
}
