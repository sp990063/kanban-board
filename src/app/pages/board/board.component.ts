import { Component, OnInit, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Project, Column } from '../../models/project.model';
import { Card, Priority, Comment } from '../../models/card.model';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ColumnComponent } from '../../shared/components/column/column.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, ColumnComponent, ModalComponent],
  template: `
    <app-navbar />
    
    <main class="board-page">
      <div class="board-header">
        <div class="board-header-left">
          <a routerLink="/dashboard" class="back-btn">
            <span>←</span> Back
          </a>
          <h1>{{ project()?.name }}</h1>
        </div>
      </div>

      <div class="board-content">
        <div class="columns-container">
          @for (column of project()?.columns; track column.id; let i = $index) {
            <app-column 
              [column]="column"
              [cards]="getCardsForColumn(column.id)"
              [columnIndex]="i"
              (cardClick)="openCardDetail($event)"
              (cardDropped)="onCardDropped($event)"
              (addCard)="onAddCard($event)"
            />
          }
        </div>
      </div>
    </main>

    <!-- Card Detail Modal -->
    <app-modal 
      [isOpen]="isCardDetailOpen()" 
      title="Card Details"
      size="lg"
      (close)="closeCardDetail()"
    >
      @if (selectedCard()) {
        <div class="card-detail">
          <div class="card-detail-main">
            <div class="form-group">
              <label>Title</label>
              <input 
                type="text" 
                class="input" 
                [(ngModel)]="editingTitle"
                (blur)="updateCardTitle()"
              />
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea 
                class="input textarea" 
                placeholder="Add a description..."
                [(ngModel)]="editingDescription"
                (blur)="updateCardDescription()"
              ></textarea>
            </div>

            <div class="form-group">
              <label>Priority</label>
              <select 
                class="input" 
                [(ngModel)]="editingPriority"
                (change)="updateCardPriority()"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div class="card-detail-sidebar">
            <div class="comments-section">
              <h4>Comments</h4>
              
              <div class="comments-list">
                @for (comment of selectedCard()!.comments; track comment.id) {
                  <div class="comment">
                    <div class="comment-header">
                      <span class="comment-author">{{ comment.userName }}</span>
                      <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
                      @if (comment.userId === auth.currentUser()?.id) {
                        <button 
                          class="btn btn-ghost btn-sm" 
                          (click)="deleteComment(comment.id)"
                        >
                          🗑️
                        </button>
                      }
                    </div>
                    <p class="comment-text">{{ comment.text }}</p>
                  </div>
                }
              </div>

              <div class="add-comment">
                <textarea 
                  class="input textarea" 
                  placeholder="Add a comment..."
                  [(ngModel)]="newComment"
                ></textarea>
                <button 
                  class="btn btn-primary btn-sm" 
                  (click)="addComment()"
                  [disabled]="!newComment.trim()"
                >
                  Add Comment
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="card-detail-footer">
          <button class="btn btn-danger" (click)="deleteCard()">
            Delete Card
          </button>
        </div>
      }
    </app-modal>
  `,
  styles: [`
    .board-page {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 56px);
    }

    .board-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .board-header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .back-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 14px;
      padding: 6px 12px;
      border-radius: 6px;
      transition: all 150ms ease;
    }

    .back-btn:hover {
      background: var(--background);
      color: var(--text-primary);
    }

    .board-header h1 {
      font-size: 20px;
    }

    .board-content {
      flex: 1;
      overflow-x: auto;
      padding: 24px;
    }

    .columns-container {
      display: flex;
      gap: 16px;
      height: 100%;
      min-width: min-content;
    }

    /* Card Detail Modal */
    .card-detail {
      display: grid;
      grid-template-columns: 1fr 240px;
      gap: 24px;
    }

    .card-detail-main {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .card-detail-sidebar {
      border-left: 1px solid var(--border);
      padding-left: 24px;
    }

    .comments-section h4 {
      font-size: 14px;
      margin-bottom: 12px;
    }

    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 200px;
      overflow-y: auto;
      margin-bottom: 16px;
    }

    .comment {
      padding: 8px;
      background: var(--background);
      border-radius: 6px;
    }

    .comment-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .comment-author {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-primary);
    }

    .comment-date {
      font-size: 11px;
      color: var(--text-secondary);
    }

    .comment-text {
      font-size: 13px;
      color: var(--text-primary);
    }

    .add-comment {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 13px;
    }

    .card-detail-footer {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: flex-end;
    }
  `]
})
export class BoardComponent implements OnInit {
  project = signal<Project | null>(null);
  selectedCard = signal<Card | null>(null);
  isCardDetailOpen = signal(false);
  
  editingTitle = '';
  editingDescription = '';
  editingPriority: Priority = 'medium';
  newComment = '';

  private draggedCardId: string | null = null;
  private draggedFromColumnId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    public auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('id');
    if (projectId) {
      this.loadProject(projectId);
    }
  }

  loadProject(projectId: string): void {
    const project = this.projectService.getProject(projectId);
    if (project) {
      this.project.set(project);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  getCardsForColumn(columnId: string): Card[] {
    const project = this.project();
    if (!project) return [];
    
    const column = project.columns.find(c => c.id === columnId);
    if (!column) return [];

    return column.cardIds
      .map(id => this.projectService.getCard(id))
      .filter((card): card is Card => card !== undefined);
  }

  onCardDropped(event: { cardId: string; fromColumnId: string; toColumnId: string; newIndex: number }): void {
    const { cardId, toColumnId, newIndex } = event;
    
    // Find which column the card is currently in
    const project = this.project();
    if (!project) return;

    let fromColumnId = '';
    for (const column of project.columns) {
      if (column.cardIds.includes(cardId)) {
        fromColumnId = column.id;
        break;
      }
    }

    this.projectService.moveCard(cardId, fromColumnId, toColumnId, newIndex);
    this.loadProject(project.id);
  }

  onAddCard(event: { columnId: string; title: string }): void {
    const project = this.project();
    if (!project) return;

    const card = this.projectService.createCard(project.id, event.columnId, event.title);
    this.loadProject(project.id);
    this.toast.success('Card added!');
  }

  openCardDetail(card: Card): void {
    this.selectedCard.set(card);
    this.editingTitle = card.title;
    this.editingDescription = card.description;
    this.editingPriority = card.priority;
    this.isCardDetailOpen.set(true);
  }

  closeCardDetail(): void {
    this.isCardDetailOpen.set(false);
    this.selectedCard.set(null);
    this.newComment = '';
  }

  updateCardTitle(): void {
    const card = this.selectedCard();
    if (!card || !this.editingTitle.trim()) return;

    this.projectService.updateCard(card.id, { title: this.editingTitle.trim() });
    this.selectedCard.update(c => c ? { ...c, title: this.editingTitle.trim() } : null);
    const project = this.project();
    if (project) this.loadProject(project.id);
  }

  updateCardDescription(): void {
    const card = this.selectedCard();
    if (!card) return;

    this.projectService.updateCard(card.id, { description: this.editingDescription });
    this.selectedCard.update(c => c ? { ...c, description: this.editingDescription } : null);
  }

  updateCardPriority(): void {
    const card = this.selectedCard();
    if (!card) return;

    this.projectService.updateCard(card.id, { priority: this.editingPriority });
    this.selectedCard.update(c => c ? { ...c, priority: this.editingPriority } : null);
  }

  addComment(): void {
    const card = this.selectedCard();
    const user = this.auth.currentUser();
    if (!card || !user || !this.newComment.trim()) return;

    this.projectService.addComment(card.id, user.id, user.name, this.newComment.trim());
    const updatedCard = this.projectService.getCard(card.id);
    if (updatedCard) {
      this.selectedCard.set(updatedCard);
    }
    this.newComment = '';
  }

  deleteComment(commentId: string): void {
    const card = this.selectedCard();
    if (!card) return;

    this.projectService.deleteComment(card.id, commentId);
    const updatedCard = this.projectService.getCard(card.id);
    if (updatedCard) {
      this.selectedCard.set(updatedCard);
    }
  }

  deleteCard(): void {
    const card = this.selectedCard();
    if (!card) return;

    this.projectService.deleteCard(card.id);
    this.closeCardDetail();
    const project = this.project();
    if (project) this.loadProject(project.id);
    this.toast.success('Card deleted');
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
