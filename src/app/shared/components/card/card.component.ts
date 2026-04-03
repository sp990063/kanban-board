import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../../models/card.model';
import { TruncatePipe } from '../../pipes/truncate.pipe';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule, TruncatePipe],
  template: `
    <div 
      class="card-item"
      [class.dragging]="isDragging"
      draggable="true"
      (dragstart)="onDragStart($event)"
      (dragend)="onDragEnd($event)"
      (click)="cardClick.emit(card)"
    >
      <div class="card-priority priority-{{ card.priority }}"></div>
      <div class="card-content">
        <h4 class="card-title">{{ card.title | truncate:40 }}</h4>
        @if (card.description) {
          <p class="card-description">{{ card.description | truncate:60 }}</p>
        }
        <div class="card-footer">
          <span class="priority-badge priority-{{ card.priority }}">
            {{ card.priority | titlecase }}
          </span>
          @if (card.comments.length > 0) {
            <span class="comment-count">
              💬 {{ card.comments.length }}
            </span>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card-item {
      background: var(--surface);
      border-radius: 6px;
      box-shadow: var(--shadow-sm);
      cursor: grab;
      transition: all 150ms ease;
      display: flex;
      gap: 8px;
      overflow: hidden;
    }

    .card-item:hover {
      box-shadow: var(--shadow-md);
      transform: translateY(-1px);
    }

    .card-item.dragging {
      opacity: 0.7;
      box-shadow: var(--shadow-lg);
      transform: rotate(2deg);
    }

    .card-priority {
      width: 4px;
      flex-shrink: 0;
    }

    .priority-low {
      background: var(--priority-low);
    }

    .priority-medium {
      background: var(--priority-medium);
    }

    .priority-high {
      background: var(--priority-high);
    }

    .card-content {
      padding: 12px;
      flex: 1;
      min-width: 0;
    }

    .card-title {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-primary);
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-description {
      font-size: 12px;
      color: var(--text-secondary);
      margin-bottom: 8px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-footer {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .priority-badge {
      font-size: 10px;
      font-weight: 500;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .priority-badge.priority-low {
      background: rgba(148, 163, 184, 0.2);
      color: var(--priority-low);
    }

    .priority-badge.priority-medium {
      background: rgba(59, 130, 246, 0.1);
      color: var(--priority-medium);
    }

    .priority-badge.priority-high {
      background: rgba(239, 68, 68, 0.1);
      color: var(--priority-high);
    }

    .comment-count {
      font-size: 11px;
      color: var(--text-secondary);
    }
  `]
})
export class CardComponent {
  @Input({ required: true }) card!: Card;
  @Input() isDragging = false;
  @Output() cardClick = new EventEmitter<Card>();
  @Output() dragStarted = new EventEmitter<void>();
  @Output() dragEnded = new EventEmitter<void>();

  onDragStart(event: DragEvent): void {
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', this.card.id);
    }
    this.dragStarted.emit();
  }

  onDragEnd(event: DragEvent): void {
    this.dragEnded.emit();
  }
}
