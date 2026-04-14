import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { QuestionsService } from '../../../core/services/questions.service';
import { TagsService } from '../../../core/services/tags.service';
import { TopicsService } from '../../../core/services/topics.service';
import { Question, Tag, Topic } from '../../../core/models';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-ask-question-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="ask-question-page">
      <div class="container">
        <div class="page-header">
          <h1>Ask a Question</h1>
          <p>Help the community by sharing your knowledge</p>
        </div>

        <div class="form-container">
          <form [formGroup]="questionForm" (ngSubmit)="onSubmit()" class="question-form">
            <div *ngIf="error()" class="error-state">
              {{ error() }}
              <button type="button" class="close-btn" (click)="error.set(null)">×</button>
            </div>

            <div *ngIf="submitted()" class="success-state">
              Question created successfully! Redirecting...
            </div>

            <div class="form-group">
              <label for="title">Question Title *</label>
              <input
                id="title"
                type="text"
                formControlName="title"
                placeholder="Be specific and imagine you're asking a question to another person"
                maxlength="150"
                [class.error]="isFieldInvalid('title')"
              />
              <div class="help-text">
                {{ questionForm.get('title')?.value?.length || 0 }}/150
              </div>
              <div *ngIf="isFieldInvalid('title')" class="error-message">
                Title is required and must be under 150 characters
              </div>
            </div>

            <div class="form-group">
              <label for="body">Description *</label>
              <textarea
                id="body"
                formControlName="body"
                placeholder="Include all the information needed for someone to understand the problem and provide a solution"
                [class.error]="isFieldInvalid('body')"
              ></textarea>
              <div *ngIf="isFieldInvalid('body')" class="error-message">
                Description is required
              </div>
            </div>

            <div class="form-group">
              <label for="tags">Tags * (minimum 1)</label>
              <div class="tags-input">
                <input
                  id="tags"
                  type="text"
                  placeholder="Add tags (comma separated)"
                  (keydown.enter)="addTag($event)"
                  (blur)="addTag($event)"
                  #tagInput
                />
                <div class="selected-tags">
                  <span *ngFor="let tag of selectedTags" class="tag">
                    {{ tag.name }}
                    <button type="button" (click)="removeTag(tag)" class="remove-btn">×</button>
                  </span>
                </div>
              </div>
              <div *ngIf="isFieldInvalid('tags')" class="error-message">
                Select at least one tag
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" [disabled]="isLoading()">
                <span *ngIf="isLoading()" class="loading-spinner"></span>
                <span>Post Question</span>
              </button>
              <button type="button" (click)="onCancel()" class="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ask-question-page {
      padding: 26px 20px 34px;
      background: radial-gradient(circle at 85% 0%, rgba(14, 116, 144, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }

    .container {
      max-width: 800px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 24px;

      h1 {
        margin-bottom: 8px;
      }

      p {
        color: var(--color-text-muted);
        font-size: 15px;
      }
    }

    .form-container {
      background: white;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 24px;
    }

    .question-form {
      .form-group {
        margin-bottom: 20px;
      }

      textarea {
        resize: vertical;
        min-height: 200px;
      }
    }

    .tags-input {
      input {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--color-border);
        border-radius: 8px;
        font-size: 14px;
        background: var(--color-surface-muted);

        &:focus {
          outline: none;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12);
          background: #fff;
        }
      }

      .selected-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;

        .tag {
          background: #eef2ff;
          color: var(--color-primary);
          border: 1px solid #c7d2fe;
          padding: 6px 10px;
          border-radius: var(--radius-pill);
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 6px;

          .remove-btn {
            background: none;
            border: none;
            color: inherit;
            cursor: pointer;
            font-size: 16px;
            padding: 0;

            &:hover {
              opacity: 0.7;
            }
          }
        }
      }
    }

    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 20px;
    }

    @media (max-width: 768px) {
      .form-container {
        padding: 16px;
      }
    }
  `]
})
export class AskQuestionPageComponent implements OnInit {
  questionForm: FormGroup;
  isLoading = signal(false);
  submitted = signal(false);
  error = signal<string | null>(null);
  selectedTags: Tag[] = [];
  availableTags: Tag[] = [];
  availableTopics: Topic[] = [];
  private resolvedTopicId: string | null = environment.defaultTopicId || null;

  constructor(
    private fb: FormBuilder,
    private questionsService: QuestionsService,
    private tagsService: TagsService,
    private topicsService: TopicsService,
    private router: Router
  ) {
    this.questionForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(150)]],
      body: ['', [Validators.required, Validators.minLength(20)]],
      topicId: [''],
      tags: [[]]
    });
  }

  ngOnInit(): void {
    this.tagsService.getTags().subscribe(tags => {
      this.availableTags = tags;
    });

    this.topicsService.getTopics().subscribe(topics => {
      this.availableTopics = topics;
      if (topics.length > 0) {
        this.resolvedTopicId = topics[0].id;
        localStorage.setItem('default_topic_id', topics[0].id);
      }

      if (this.resolvedTopicId && !this.questionForm.value.topicId) {
        this.questionForm.patchValue({ topicId: this.resolvedTopicId });
      }
    });

    if (!this.resolvedTopicId) {
      const cachedTopicId = localStorage.getItem('default_topic_id');
      if (cachedTopicId) {
        this.resolvedTopicId = cachedTopicId;
        this.questionForm.patchValue({ topicId: cachedTopicId });
      }
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.questionForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched)) || 
           (fieldName === 'tags' && this.selectedTags.length === 0 && this.submitted());
  }

  addTag(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim().toLowerCase();

    if (value && !this.selectedTags.some(t => t.name.toLowerCase() === value)) {
      const existingTag = this.availableTags.find(t => t.name.toLowerCase() === value);
      const tag = existingTag || {
        id: `typed_tag_${Date.now()}`,
        name: value,
        slug: value.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        usageCount: 0
      };

      this.selectedTags.push(tag);
      this.error.set(null);
      input.value = '';
    }
  }

  removeTag(tag: Tag): void {
    this.selectedTags = this.selectedTags.filter(t => t.id !== tag.id);
  }

  onSubmit(): void {
    if (!this.questionForm.value.topicId && this.resolvedTopicId) {
      this.questionForm.patchValue({ topicId: this.resolvedTopicId });
    }

    if (!this.questionForm.value.topicId) {
      this.error.set('Backend requires a default topicId. Set environment.defaultTopicId or ensure at least one topic exists.');
      return;
    }

    if (this.questionForm.invalid || this.selectedTags.length === 0) {
      this.submitted.set(true);
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    const request = {
      ...this.questionForm.value,
      tags: this.selectedTags
    };

    this.questionsService.createQuestion(request).subscribe(
      question => {
        this.submitted.set(true);
        setTimeout(() => {
          this.router.navigate(['/questions', question.id]);
        }, 500);
      },
      error => {
        this.error.set('Failed to create question. Please try again.');
        this.isLoading.set(false);
      }
    );
  }

  onCancel(): void {
    this.router.navigate(['/questions']);
  }
}
