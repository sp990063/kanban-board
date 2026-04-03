import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSignal = signal<User | null>(null);
  
  currentUser = this.currentUserSignal.asReadonly();
  isLoggedIn = computed(() => this.currentUserSignal() !== null);

  constructor(private storage: StorageService) {
    const user = this.storage.loadCurrentUser();
    if (user) {
      this.currentUserSignal.set(user);
    }
  }

  register(name: string, email: string, password: string): { success: boolean; error?: string } {
    const users = this.storage.loadUsers();
    
    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }

    const newUser: User = {
      id: this.generateId(),
      name,
      email,
      password
    };

    users.push(newUser);
    this.storage.saveUsers(users);
    this.storage.saveCurrentUser(newUser);
    this.currentUserSignal.set(newUser);
    
    return { success: true };
  }

  login(email: string, password: string): { success: boolean; error?: string } {
    const users = this.storage.loadUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    this.storage.saveCurrentUser(user);
    this.currentUserSignal.set(user);
    
    return { success: true };
  }

  logout(): void {
    this.storage.saveCurrentUser(null);
    this.currentUserSignal.set(null);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
}
