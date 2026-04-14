import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BlogsService } from '../../../core/services/blogs.service';
import { TagsService } from '../../../core/services/tags.service';
import { BlogPost, BlogStatus, Tag } from '../../../core/models';

@Component({
  selector: 'app-blog-editor-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <section class="page">
      <div class="container">
        <h1>{{ editing() ? 'Edit Blog' : 'Create Blog' }}</h1>

        <form [formGroup]="form" (ngSubmit)="save('published')" class="editor">
          <div *ngIf="error()" class="error-state">{{ error() }}</div>
          <div *ngIf="success()" class="success-state">{{ success() }}</div>

          <label>Title *</label>
          <input formControlName="title" maxlength="150" />

          <label>Summary *</label>
          <textarea formControlName="summary" rows="3"></textarea>

          <label>Body *</label>
          <textarea formControlName="body" rows="12"></textarea>

          <label>Tags * (comma-separated)</label>
          <input formControlName="tagsInput" placeholder="angular, performance, testing" />

          <div class="actions">
            <button type="button" class="btn btn-secondary" [disabled]="saving()" (click)="save('draft')">Save Draft</button>
            <button type="submit" class="btn btn-primary" [disabled]="saving()">Publish</button>
          </div>
        </form>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 24px 16px; }
    .container { max-width: 850px; margin: 0 auto; }
    .editor { display: grid; gap: 10px; background: #fff; border: 1px solid var(--color-border); border-radius: 8px; padding: 20px; }
    label { font-weight: 600; font-size: 14px; }
    input, textarea { width: 100%; border: 1px solid var(--color-border); border-radius: 6px; padding: 10px 12px; font: inherit; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 8px; }
  `]
})
export class BlogEditorPageComponent implements OnInit {
  saving = signal(false);
  editing = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  blogId: string | null = null;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    summary: ['', [Validators.required, Validators.minLength(20)]],
    body: ['', [Validators.required, Validators.minLength(30)]],
    tagsInput: ['', [Validators.required]]
  });

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private blogsService: BlogsService,
    private tagsService: TagsService
  ) {}

  ngOnInit(): void {
    this.blogId = this.route.snapshot.paramMap.get('id');
    if (!this.blogId) return;

    this.editing.set(true);
    this.blogsService.getBlogById(this.blogId).subscribe({
      next: blog => {
        this.form.patchValue({
          title: blog.title,
          summary: blog.summary,
          body: blog.body,
          tagsInput: blog.tags.map(t => t.name).join(', ')
        });
      },
      error: () => this.error.set('Unable to load this blog for editing.')
    });
  }

  save(status: BlogStatus): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please complete required fields with valid values.');
      return;
    }

    const tags = this.toTags(this.form.value.tagsInput || '');
    if (tags.length < 1) {
      this.error.set('Please add at least one tag.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    const payload = {
      title: (this.form.value.title || '').trim(),
      summary: (this.form.value.summary || '').trim(),
      body: (this.form.value.body || '').trim(),
      tags,
      status
    };

    const req$ = this.blogId
      ? this.blogsService.updateBlog(this.blogId, payload)
      : this.blogsService.createBlog(payload);

    req$.subscribe({
      next: blog => {
        this.saving.set(false);
        this.success.set(status === 'draft' ? 'Draft saved.' : 'Blog published.');
        const destination = status === 'draft' ? '/my-content' : `/blogs/${blog.id}`;
        setTimeout(() => this.router.navigateByUrl(destination), 350);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Unable to save blog right now.');
      }
    });
  }

  private toTags(raw: string): Tag[] {
    return raw
      .split(',')
      .map(v => v.trim())
      .filter(Boolean)
      .map((name, i) => ({ id: `tag_input_${i}_${name.toLowerCase()}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''), usageCount: 0 }));
  }
}
