# Project Management Kanban Board - SPEC.md

## 1. Concept & Vision

A clean, intuitive project management tool for small teams. Features a familiar Kanban interface with drag-and-drop cards, real-time updates, and team collaboration features. The design emphasizes clarity and focus - helping teams visualize work and track progress without overwhelming complexity.

## 2. Design Language

### Aesthetic Direction
Inspired by Linear and Notion - minimal, professional, with subtle depth through shadows and micro-interactions.

### Color Palette
- Primary: `#6366F1` (Indigo)
- Secondary: `#4F46E5` (Deep Indigo)
- Accent: `#10B981` (Emerald - for success/online)
- Background: `#F8FAFC` (Slate 50)
- Surface: `#FFFFFF` (White)
- Text Primary: `#0F172A` (Slate 900)
- Text Secondary: `#64748B` (Slate 500)
- Border: `#E2E8F0` (Slate 200)
- Danger: `#EF4444` (Red)
- Warning: `#F59E0B` (Amber)

### Column Colors
- To Do: `#94A3B8` (Slate 400)
- In Progress: `#3B82F6` (Blue 500)
- Done: `#10B981` (Emerald 500)

### Typography
- Font: Inter, system-ui, sans-serif
- Headings: 600 weight
- Body: 400 weight
- Code: JetBrains Mono

### Spacing
- Base: 4px
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px

### Motion
- Card drag: transform with 150ms ease
- Modal: fade + scale from 95% to 100%, 200ms
- Button hover: background transition 150ms
- Toast notifications: slide from right, 300ms

## 3. Layout & Structure

### Pages
1. **Login/Register** - Simple centered card
2. **Dashboard** - List of user's projects
3. **Board View** - Kanban columns with cards

### Dashboard Layout
```
┌─────────────────────────────────────────┐
│ Navbar (Logo + User Menu)               │
├─────────────────────────────────────────┤
│                                         │
│  My Projects                      [+ New] │
│  ┌──────────┐ ┌──────────┐            │
│  │ Project 1 │ │ Project 2 │ ...        │
│  │ 5 cards  │ │ 12 cards  │            │
│  └──────────┘ └──────────┘            │
│                                         │
└─────────────────────────────────────────┘
```

### Board View Layout
```
┌──────────────────────────────────────────────────────┐
│ ← Back   Project Name              [Settings] [+]  │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│  │ To Do (3)│ │In Prog(2)│ │ Done (5) │            │
│  ├──────────┤ ├──────────┤ ├──────────┤            │
│  │ [Card]   │ │ [Card]   │ │ [Card]   │            │
│  │ [Card]   │ │ [Card]   │ │ [Card]   │            │
│  │ [Card]   │ │          │ │ [Card]   │            │
│  │ [+Add]   │ │ [+Add]    │ │ [+Add]   │            │
│  └──────────┘ └──────────┘ └──────────┘            │
│                                                      │
└──────────────────────────────────────────────────────┘
```

## 4. Features & Interactions

### Authentication
- Email + password login
- Registration with name, email, password
- Persistent sessions via localStorage
- Logout clears session

### Project Management
- Create new project (name + description)
- View all user's projects on dashboard
- Click project to open board view
- Delete project (with confirmation)

### Kanban Board
- Three columns: To Do, In Progress, Done
- Add new card (+ button in column header)
- Card shows: title, description preview, priority badge
- Click card to open detail modal

### Card Detail Modal
- Edit title and description
- Set priority (Low, Medium, High)
- Add comments
- Delete card (with confirmation)
- Close modal (X or click outside)

### Drag and Drop
- Drag cards between columns
- Visual feedback during drag (opacity, shadow)
- Drop zone highlights on hover
- Cards reorder within column

### Priority System
- Low: Gray badge
- Medium: Blue badge
- High: Red badge

## 5. Component Inventory

### Navbar
- Logo (left)
- User email display (right)
- Logout button
- States: default, user menu open

### Project Card
- Project name (bold)
- Description preview (truncated)
- Card count indicator
- Hover: slight elevation shadow
- Click: navigates to board

### New Project Modal
- Title input (required)
- Description textarea (optional)
- Cancel / Create buttons
- States: empty, filled, submitting

### Kanban Column
- Header with title + card count
- Color indicator bar
- Scrollable card list
- Add card button at bottom
- States: default, drag-over (highlight)

### Card
- Title (bold, truncated 1 line)
- Description preview (truncated 2 lines)
- Priority badge
- Hover: shadow elevation
- Dragging: opacity 0.7, larger shadow
- States: default, hover, dragging

### Card Detail Modal
- Title input (editable)
- Description textarea (editable)
- Priority selector (dropdown)
- Comments section
- Delete button (danger)
- Close button
- States: loading, viewing, editing

### Comment
- User name + timestamp
- Comment text
- Delete button (own comments only)

### Toast Notification
- Success (green), Error (red), Info (blue)
- Auto-dismiss after 3 seconds
- Close button
- Position: top-right

## 6. Technical Approach

### Framework
- Angular 21 with standalone components
- No external state management (services + signals)
- localStorage for data persistence

### Architecture
```
src/app/
├── models/
│   ├── user.model.ts
│   ├── project.model.ts
│   ├── column.model.ts
│   ├── card.model.ts
│   └── comment.model.ts
├── services/
│   ├── auth.service.ts
│   ├── project.service.ts
│   └── storage.service.ts
├── guards/
│   └── auth.guard.ts
├── pages/
│   ├── login/
│   ├── register/
│   ├── dashboard/
│   └── board/
└── shared/
    ├── components/
    │   ├── navbar/
    │   ├── modal/
    │   ├── card/
    │   ├── column/
    │   └── toast/
    └── pipes/
        └── truncate.pipe.ts
```

### Data Model

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  password: string; // hashed in real app, plain for demo
}

interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;
  columns: Column[];
  createdAt: Date;
}

interface Column {
  id: string;
  title: 'todo' | 'inprogress' | 'done';
  cardIds: string[];
}

interface Card {
  id: string;
  projectId: string;
  columnId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  comments: Comment[];
  createdAt: Date;
}

interface Comment {
  id: string;
  cardId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: Date;
}
```

### State Management
- Services with Angular Signals for reactive state
- localStorage for persistence
- Optimistic UI updates

## 7. Test Plan

### Unit Tests (Services)
- [ ] AuthService: login, logout, register, isLoggedIn
- [ ] ProjectService: create, read, update, delete projects
- [ ] StorageService: save, load, clear data

### Component Tests
- [ ] Login form validation
- [ ] Register form validation  
- [ ] Project card displays correctly
- [ ] Kanban column renders cards
- [ ] Card drag and drop
- [ ] Modal open/close
- [ ] Toast notifications

### E2E Tests (Playwright)
- [ ] User can register and login
- [ ] User can create a new project
- [ ] User can add cards to columns
- [ ] User can drag cards between columns
- [ ] User can edit card details
- [ ] User can add comments to cards
- [ ] User can delete cards
- [ ] User can logout

### Visual Checkpoints
- [ ] Login page matches design
- [ ] Dashboard shows project grid
- [ ] Board view shows 3 columns
- [ ] Cards have correct priority colors
- [ ] Drag feedback is visible
- [ ] Modals animate correctly
- [ ] Toast notifications appear

## 8. Acceptance Criteria

### Must Have
- [ ] User can register and login
- [ ] User can create/view/delete projects
- [ ] Kanban board displays 3 columns
- [ ] User can add cards to any column
- [ ] User can drag cards between columns
- [ ] Card detail modal opens on click
- [ ] User can edit card title/description/priority
- [ ] User can add comments to cards
- [ ] User can delete cards
- [ ] Data persists across page refresh
- [ ] Logout clears session

### Nice to Have
- [ ] Card search/filter
- [ ] Keyboard shortcuts
- [ ] Undo/redo for drag
- [ ] Dark mode
- [ ] Mobile responsive
