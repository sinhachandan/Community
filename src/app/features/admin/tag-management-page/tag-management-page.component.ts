import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TagsService } from '../../../core/services/tags.service';
import { Tag } from '../../../core/models';

@Component({
  selector: 'app-tag-management-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page"><div class="container">
      <h1>Tag Management</h1>
      <p class="sub">Create, edit, and delete taxonomy tags used across questions and blogs.</p>

      <div class="create-box">
        <input [(ngModel)]="newName" placeholder="New tag name" aria-label="New tag name" />
        <input [(ngModel)]="newDescription" placeholder="Description" aria-label="New tag description" />
        <button class="btn btn-primary" (click)="createTag()">Create Tag</button>
      </div>

      <input class="search" [(ngModel)]="query" (ngModelChange)="filter()" placeholder="Search tags" aria-label="Search tags" />

      <div *ngIf="loading()">Loading tags...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <div *ngIf="!loading() && filtered().length === 0" class="empty-state"><p>No tags found.</p></div>

      <div class="list" *ngIf="!loading() && filtered().length > 0">
        <article class="item" *ngFor="let tag of filtered()">
          <div class="left">
            <strong>{{ tag.name }}</strong>
            <p>{{ tag.description || 'No description' }}</p>
            <small>Used {{ tag.usageCount }} times</small>
          </div>
          <div class="right">
            <button class="btn btn-outline" (click)="startEdit(tag)">Edit</button>
            <button class="btn btn-danger" (click)="deleteTag(tag)">Delete</button>
          </div>
        </article>
      </div>

      <div class="modal" *ngIf="editing()">
        <div class="modal-card">
          <h3>Edit Tag</h3>
          <input [(ngModel)]="editName" placeholder="Tag name" />
          <textarea rows="3" [(ngModel)]="editDescription" placeholder="Description"></textarea>
          <div class="modal-actions">
            <button class="btn btn-primary" (click)="saveEdit()">Save</button>
            <button class="btn btn-outline" (click)="cancelEdit()">Cancel</button>
          </div>
        </div>
      </div>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 85% 0%, rgba(99, 102, 241, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 980px; margin: 0 auto; }
    .sub { color: var(--color-text-muted); margin-top: 4px; }
    .create-box {
      display: grid;
      grid-template-columns: 180px 1fr auto;
      gap: 8px;
      margin: 12px 0;
      padding: 18px 22px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
    }
    .search, input, textarea {
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 8px 10px;
      background: var(--color-surface-muted);
    }
    .search:focus, input:focus, textarea:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12); background: #fff; }
    .search { width: 100%; margin-bottom: 12px; }
    .list { display: grid; gap: 10px; }
    .item {
      border: 1px solid var(--color-border);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 18px 22px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
      transition: border-color .18s, box-shadow .18s;
    }
    .item:hover {
      border-color: #93c5fd;
      border-left-color: var(--color-primary);
      box-shadow: var(--shadow-md);
    }
    .left p { margin: 4px 0; color: var(--color-text-secondary); }
    .left small { color: var(--color-text-muted); }
    .right { display: flex; gap: 8px; }
    .modal {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(4px);
      display: grid;
      place-items: center;
      z-index: 1200;
    }
    .modal-card {
      width: min(520px, 92vw);
      background: #fff;
      border-radius: var(--radius-lg);
      padding: 18px;
      display: grid;
      gap: 10px;
      box-shadow: 0 20px 40px rgba(15, 23, 42, 0.18);
    }
    .modal-actions { display: flex; gap: 8px; justify-content: flex-end; }
    @media (max-width: 768px) {
      .create-box { grid-template-columns: 1fr; }
      .item { flex-direction: column; align-items: stretch; }
      .right { justify-content: flex-end; }
    }
  `]
})
export class TagManagementPageComponent implements OnInit {
  tags = signal<Tag[]>([]);
  filtered = signal<Tag[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  query = '';
  newName = '';
  newDescription = '';

  editing = signal<Tag | null>(null);
  editName = '';
  editDescription = '';

  constructor(private tagsService: TagsService) {}

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.tagsService.getTags().subscribe({
      next: tags => {
        this.tags.set(tags.sort((a, b) => b.usageCount - a.usageCount));
        this.filter();
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load tags.');
        this.loading.set(false);
      }
    });
  }

  filter(): void {
    const q = this.query.trim().toLowerCase();
    if (!q) {
      this.filtered.set(this.tags());
      return;
    }

    this.filtered.set(this.tags().filter(t =>
      t.name.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q)
    ));
  }

  createTag(): void {
    const name = this.newName.trim();
    if (!name) return;

    this.tagsService.createTag({ name, description: this.newDescription.trim() || undefined }).subscribe({
      next: created => {
        this.tags.set([created, ...this.tags()]);
        this.newName = '';
        this.newDescription = '';
        this.filter();
      },
      error: () => {
        this.error.set('Unable to create tag.');
      }
    });
  }

  startEdit(tag: Tag): void {
    this.editing.set(tag);
    this.editName = tag.name;
    this.editDescription = tag.description || '';
  }

  saveEdit(): void {
    const target = this.editing();
    if (!target) return;

    const name = this.editName.trim();
    if (!name) return;

    this.tagsService.updateTag(target.id, { name, description: this.editDescription.trim() || undefined }).subscribe({
      next: updated => {
        this.tags.set(this.tags().map(t => t.id === updated.id ? updated : t));
        this.filter();
        this.cancelEdit();
      },
      error: () => {
        this.error.set('Unable to update tag.');
      }
    });
  }

  deleteTag(tag: Tag): void {
    this.tagsService.deleteTag(tag.id).subscribe({
      next: () => {
        this.tags.set(this.tags().filter(t => t.id !== tag.id));
        this.filter();
      },
      error: () => {
        this.error.set('Unable to delete tag.');
      }
    });
  }

  cancelEdit(): void {
    this.editing.set(null);
    this.editName = '';
    this.editDescription = '';
  }
}
