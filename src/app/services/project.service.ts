import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { Project, Column } from '../models/project.model';
import { Card, Comment } from '../models/card.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private projectsSignal = signal<Project[]>([]);
  private cardsSignal = signal<Card[]>([]);

  projects = this.projectsSignal.asReadonly();
  cards = this.cardsSignal.asReadonly();

  constructor(private storage: StorageService) {
    this.projectsSignal.set(this.storage.loadProjects());
    this.cardsSignal.set(this.storage.loadCards());
  }

  private saveProjects(): void {
    this.storage.saveProjects(this.projectsSignal());
  }

  private saveCards(): void {
    this.storage.saveCards(this.cardsSignal());
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  getProjectsByUser(userId: string): Project[] {
    return this.projectsSignal().filter(p => p.userId === userId);
  }

  getProject(projectId: string): Project | undefined {
    return this.projectsSignal().find(p => p.id === projectId);
  }

  createProject(userId: string, name: string, description: string): Project {
    const defaultColumns: Column[] = [
      { id: this.generateId(), title: 'todo', cardIds: [] },
      { id: this.generateId(), title: 'inprogress', cardIds: [] },
      { id: this.generateId(), title: 'done', cardIds: [] }
    ];

    const project: Project = {
      id: this.generateId(),
      userId,
      name,
      description,
      columns: defaultColumns,
      createdAt: new Date().toISOString()
    };

    this.projectsSignal.update(projects => [...projects, project]);
    this.saveProjects();
    return project;
  }

  deleteProject(projectId: string): void {
    const project = this.getProject(projectId);
    if (project) {
      // Delete all cards in the project
      const cardIds = project.columns.flatMap(c => c.cardIds);
      this.cardsSignal.update(cards => cards.filter(c => !cardIds.includes(c.id)));
      this.saveCards();
    }
    
    this.projectsSignal.update(projects => projects.filter(p => p.id !== projectId));
    this.saveProjects();
  }

  getCardsByProject(projectId: string): Card[] {
    return this.cardsSignal().filter(c => c.projectId === projectId);
  }

  getCardsByColumn(columnId: string): Card[] {
    return this.cardsSignal().filter(c => c.columnId === columnId);
  }

  getCard(cardId: string): Card | undefined {
    return this.cardsSignal().find(c => c.id === cardId);
  }

  createCard(projectId: string, columnId: string, title: string): Card {
    const card: Card = {
      id: this.generateId(),
      projectId,
      columnId,
      title,
      description: '',
      priority: 'medium',
      comments: [],
      createdAt: new Date().toISOString()
    };

    this.cardsSignal.update(cards => [...cards, card]);
    
    // Update project's column cardIds
    this.projectsSignal.update(projects => 
      projects.map(p => {
        if (p.id === projectId) {
          return {
            ...p,
            columns: p.columns.map(col => {
              if (col.id === columnId) {
                return { ...col, cardIds: [...col.cardIds, card.id] };
              }
              return col;
            })
          };
        }
        return p;
      })
    );
    
    this.saveProjects();
    this.saveCards();
    return card;
  }

  updateCard(cardId: string, updates: Partial<Card>): void {
    this.cardsSignal.update(cards => 
      cards.map(c => c.id === cardId ? { ...c, ...updates } : c)
    );
    this.saveCards();
  }

  deleteCard(cardId: string): void {
    const card = this.getCard(cardId);
    if (!card) return;

    // Remove from column
    this.projectsSignal.update(projects => 
      projects.map(p => {
        if (p.id === card.projectId) {
          return {
            ...p,
            columns: p.columns.map(col => {
              if (col.cardIds.includes(cardId)) {
                return { ...col, cardIds: col.cardIds.filter(id => id !== cardId) };
              }
              return col;
            })
          };
        }
        return p;
      })
    );

    this.cardsSignal.update(cards => cards.filter(c => c.id !== cardId));
    this.saveProjects();
    this.saveCards();
  }

  moveCard(cardId: string, fromColumnId: string, toColumnId: string, newIndex: number): void {
    this.projectsSignal.update(projects => 
      projects.map(p => {
        const column = p.columns.find(c => c.id === fromColumnId);
        const targetColumn = p.columns.find(c => c.id === toColumnId);
        
        if (column && targetColumn) {
          const fromColumn = p.columns.find(c => c.id === fromColumnId)!;
          const toColumn = p.columns.find(c => c.id === toColumnId)!;
          
          if (fromColumn && toColumn) {
            const newFromCardIds = fromColumn.cardIds.filter(id => id !== cardId);
            let newToCardIds = toColumn.cardIds.filter(id => id !== cardId);
            
            if (fromColumnId === toColumnId) {
              newToCardIds = newFromCardIds;
              newFromCardIds.splice(newIndex, 0, cardId);
            } else {
              newToCardIds.splice(newIndex, 0, cardId);
            }

            return {
              ...p,
              columns: p.columns.map(col => {
                if (col.id === fromColumnId) {
                  return { ...col, cardIds: newFromCardIds };
                }
                if (col.id === toColumnId) {
                  return { ...col, cardIds: newToCardIds };
                }
                return col;
              })
            };
          }
        }
        return p;
      })
    );

    // Update card's columnId
    this.cardsSignal.update(cards => 
      cards.map(c => c.id === cardId ? { ...c, columnId: toColumnId } : c)
    );
    
    this.saveProjects();
    this.saveCards();
  }

  addComment(cardId: string, userId: string, userName: string, text: string): Comment {
    const comment: Comment = {
      id: this.generateId(),
      cardId,
      userId,
      userName,
      text,
      createdAt: new Date().toISOString()
    };

    this.cardsSignal.update(cards => 
      cards.map(c => {
        if (c.id === cardId) {
          return { ...c, comments: [...c.comments, comment] };
        }
        return c;
      })
    );
    
    this.saveCards();
    return comment;
  }

  deleteComment(cardId: string, commentId: string): void {
    this.cardsSignal.update(cards => 
      cards.map(c => {
        if (c.id === cardId) {
          return { ...c, comments: c.comments.filter(cm => cm.id !== commentId) };
        }
        return c;
      })
    );
    this.saveCards();
  }

  getCardCount(projectId: string): number {
    const project = this.getProject(projectId);
    if (!project) return 0;
    return project.columns.reduce((sum, col) => sum + col.cardIds.length, 0);
  }
}
