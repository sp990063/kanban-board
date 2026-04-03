import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Card as CardModel, Priority } from '../../../models/card.model';
import { Column, ColumnTitle } from '../../../models/project.model';
import { CardComponent } from '../card/card.component';

@Component({
  selector: 'app-column',
  standalone: true,
  imports: [CommonModule, FormsModule, CardComponent],
  template: `
    <div 
      class="column"
      [class.drag-over]="isDragOver()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave()"
      (drop)="onDrop($event)"
    >
      <div class="column-header column-{{ column.title }}">
        <div class="column-title-wrapper">
          <span class="column-indicator"></span>
          <h3 class="column-title">{{ getColumnTitle(column.title) }}</h3>
          <span class="column-count">{{ cards.length }}</span>
        </div>
      </div>
      
      <div class="column-content">
        @for (card of cards; track card.id) {
          <app-card 
            [card]="card"
            (cardClick)="cardClick.emit($event)"
            (dragStarted)="isDragOver.set(true)"
            (dragEnded)="isDragOver.set(false)"
          />
        }
        
        @if (isAddingCard()) {
          <div class="add-card-form">
            <input 
              type="text" 
              class="input"
              placeholder="Card title..."
              [(ngModel)]="newCardTitle"
              (keydown.enter)="submitCard()"
              (keydown.escape)="cancelAddCard()"
              #cardInput
            />
            <div class="add-card-actions">
              <button class="btn btn-primary btn-sm" (click)="submitCard()">Add</button>
              <button class="btn btn-ghost btn-sm" (click)="cancelAddCard()">Cancel</button>
            </div>
          </div>
        } @else {
          <button class="add-card-btn" (click)="startAddCard()">
            <span>+</span> Add card
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .column {
      background: var(--background);
      border-radius: 8px;
      min-width: 280px;
      max-width: 320px;
      flex: 1;
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 140px);
      transition: background-color 150ms ease;
    }

    .column.drag-over {
      background: rgba(99, 102, 241, 0.05);
    }

    .column-header {
      padding: 12px 16px;
      border-radius: 8px 8px 0 0;
    }

    .column-title-wrapper {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .column-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .column-todo .column-indicator {
      background: var(--todo);
    }

    .column-inprogress .column-indicator {
      background: var(--inprogress);
    }

    .column-done .column-indicator {
      background: var(--done);
    }

    .column-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .column-count {
      font-size: 12px;
      color: var(--text-secondary);
      background: var(--surface);
      padding: 2px 8px;
      border-radius: 10px;
    }

    .column-content {
      padding: 8px;
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .add-card-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      width: 100%;
      padding: 8px 12px;
      background: transparent;
      border: 1px dashed var(--border);
      border-radius: 6px;
      color: var(--text-secondary);
      font-size: 14px;
      cursor: pointer;
      transition: all 150ms ease;
    }

    .add-card-btn:hover {
      background: var(--surface);
      border-color: var(--primary);
      color: var(--primary);
    }

    .add-card-form {
      background: var(--surface);
      padding: 12px;
      border-radius: 6px;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .add-card-actions {
      display: flex;
      gap: 8px;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 13px;
    }
  `]
})
export class ColumnComponent {
  @Input({ required: true }) column!: Column;
  @Input({ required: true }) cards: CardModel[] = [];
  @Input() columnIndex = 0;
  @Output() cardClick = new EventEmitter<CardModel>();
  @Output() cardDropped = new EventEmitter<{ cardId: string; fromColumnId: string; toColumnId: string; newIndex: number }>();
  @Output() addCard = new EventEmitter<{ columnId: string; title: string }>();

  isDragOver = signal(false);
  isAddingCard = signal(false);
  newCardTitle = '';

  getColumnTitle(title: ColumnTitle): string {
    const titles: Record<ColumnTitle, string> = {
      todo: 'To Do',
      inprogress: 'In Progress',
      done: 'Done'
    };
    return titles[title];
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    
    const cardId = event.dataTransfer?.getData('text/plain');
    if (cardId) {
      // Calculate drop index based on mouse position
      const dropIndex = this.calculateDropIndex(event);
      this.cardDropped.emit({
        cardId,
        fromColumnId: '', // Will be determined by the board component
        toColumnId: this.column.id,
        newIndex: dropIndex
      });
    }
  }

  private calculateDropIndex(event: DragEvent): number {
    const columnContent = document.querySelector('.column-content');
    if (!columnContent) return this.cards.length;

    const cardElements = columnContent.querySelectorAll('.card-item');
    let dropIndex = this.cards.length;

    for (let i = 0; i < cardElements.length; i++) {
      const cardEl = cardElements[i] as HTMLElement;
      const rect = cardEl.getBoundingClientRect();
      const midY = rect.top + rect.height / 2;
      
      if (event.clientY < midY) {
        dropIndex = i;
        break;
      }
    }

    return dropIndex;
  }

  startAddCard(): void {
    this.isAddingCard.set(true);
    this.newCardTitle = '';
    setTimeout(() => {
      const input = document.querySelector('.add-card-form input') as HTMLInputElement;
      input?.focus();
    }, 0);
  }

  cancelAddCard(): void {
    this.isAddingCard.set(false);
    this.newCardTitle = '';
  }

  submitCard(): void {
    if (this.newCardTitle.trim()) {
      this.addCard.emit({
        columnId: this.column.id,
        title: this.newCardTitle.trim()
      });
      this.cancelAddCard();
    }
  }
}
