import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { ToastService } from '../../services/toast.service';
import { Project } from '../../models/project.model';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, ModalComponent, TruncatePipe],
  template: `
    <app-navbar />
    
    <main class="dashboard">
      <div class="dashboard-header">
        <h1>My Projects</h1>
        <button class="btn btn-primary" (click)="openNewProjectModal()">
          <span>+</span> New Project
        </button>
      </div>

      @if (projects().length === 0) {
        <div class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="7" height="18" rx="2" fill="var(--border)"/>
            <rect x="14" y="3" width="7" height="10" rx="2" fill="var(--border)"/>
            <rect x="14" y="16" width="7" height="5" rx="2" fill="var(--border)"/>
          </svg>
          <h2>No projects yet</h2>
          <p>Create your first project to get started</p>
          <button class="btn btn-primary" (click)="openNewProjectModal()">Create Project</button>
        </div>
      } @else {
        <div class="projects-grid">
          @for (project of projects(); track project.id) {
            <div class="project-card" (click)="openProject(project)">
              <div class="project-card-header">
                <h3>{{ project.name | truncate:30 }}</h3>
                <button 
                  class="btn btn-ghost btn-icon" 
                  (click)="confirmDeleteProject($event, project)"
                  title="Delete project"
                >
                  🗑️
                </button>
              </div>
              <p class="project-description">
                {{ project.description | truncate:80 }}
              </p>
              <div class="project-footer">
                <span class="card-count">
                  📋 {{ getCardCount(project.id) }} cards
                </span>
                <span class="created-date">
                  {{ formatDate(project.createdAt) }}
                </span>
              </div>
            </div>
          }
        </div>
      }
    </main>

    <!-- New Project Modal -->
    <app-modal 
      [isOpen]="isNewProjectModalOpen()" 
      title="Create New Project"
      (close)="closeNewProjectModal()"
    >
      <form (ngSubmit)="createProject()">
        <div class="form-group">
          <label for="projectName">Project Name</label>
          <input 
            type="text" 
            id="projectName" 
            class="input" 
            placeholder="Enter project name"
            [(ngModel)]="newProjectName"
            name="projectName"
            required
          />
        </div>

        <div class="form-group" style="margin-top: 16px;">
          <label for="projectDescription">Description (optional)</label>
          <textarea 
            id="projectDescription" 
            class="input textarea" 
            placeholder="Enter project description"
            [(ngModel)]="newProjectDescription"
            name="projectDescription"
          ></textarea>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" (click)="closeNewProjectModal()">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!newProjectName.trim()">
            Create Project
          </button>
        </div>
      </form>
    </app-modal>

    <!-- Delete Confirmation Modal -->
    <app-modal 
      [isOpen]="isDeleteModalOpen()" 
      title="Delete Project"
      (close)="closeDeleteModal()"
    >
      <p>Are you sure you want to delete "{{ projectToDelete()?.name }}"? This action cannot be undone.</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" (click)="closeDeleteModal()">
          Cancel
        </button>
        <button type="button" class="btn btn-danger" (click)="deleteProject()">
          Delete
        </button>
      </div>
    </app-modal>
  `,
  styles: [`
    .dashboard {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .dashboard-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }

    .dashboard-header h1 {
      font-size: 28px;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 24px;
      text-align: center;
    }

    .empty-state h2 {
      margin-top: 16px;
      font-size: 20px;
    }

    .empty-state p {
      color: var(--text-secondary);
      margin: 8px 0 24px;
    }

    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .project-card {
      background: var(--surface);
      border-radius: 12px;
      padding: 20px;
      box-shadow: var(--shadow-sm);
      cursor: pointer;
      transition: all 150ms ease;
    }

    .project-card:hover {
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }

    .project-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }

    .project-card-header h3 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .btn-icon {
      padding: 4px 8px;
      font-size: 14px;
      opacity: 0;
      transition: opacity 150ms ease;
    }

    .project-card:hover .btn-icon {
      opacity: 1;
    }

    .project-description {
      font-size: 14px;
      color: var(--text-secondary);
      margin-bottom: 16px;
      min-height: 40px;
    }

    .project-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      color: var(--text-secondary);
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }
  `]
})
export class DashboardComponent {
  projects = signal<Project[]>([]);
  isNewProjectModalOpen = signal(false);
  isDeleteModalOpen = signal(false);
  projectToDelete = signal<Project | null>(null);
  
  newProjectName = '';
  newProjectDescription = '';

  constructor(
    private auth: AuthService,
    private projectService: ProjectService,
    private toast: ToastService,
    private router: Router
  ) {
    this.loadProjects();
  }

  loadProjects(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.projects.set(this.projectService.getProjectsByUser(user.id));
    }
  }

  getCardCount(projectId: string): number {
    return this.projectService.getCardCount(projectId);
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  openNewProjectModal(): void {
    this.newProjectName = '';
    this.newProjectDescription = '';
    this.isNewProjectModalOpen.set(true);
  }

  closeNewProjectModal(): void {
    this.isNewProjectModalOpen.set(false);
  }

  createProject(): void {
    const user = this.auth.currentUser();
    if (!user || !this.newProjectName.trim()) return;

    const project = this.projectService.createProject(
      user.id,
      this.newProjectName.trim(),
      this.newProjectDescription.trim()
    );

    this.closeNewProjectModal();
    this.loadProjects();
    this.toast.success('Project created!');
    this.router.navigate(['/board', project.id]);
  }

  openProject(project: Project): void {
    this.router.navigate(['/board', project.id]);
  }

  confirmDeleteProject(event: MouseEvent, project: Project): void {
    event.stopPropagation();
    this.projectToDelete.set(project);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.projectToDelete.set(null);
  }

  deleteProject(): void {
    const project = this.projectToDelete();
    if (!project) return;

    this.projectService.deleteProject(project.id);
    this.closeDeleteModal();
    this.loadProjects();
    this.toast.success('Project deleted');
  }
}
