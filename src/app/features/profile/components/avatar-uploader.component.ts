import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-avatar-uploader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <label class="uploader" for="avatarInput">
      <input id="avatarInput" type="file" accept="image/*" (change)="onFile($event)" />
      <span>Upload Avatar</span>
    </label>
  `,
  styles: [`
    .uploader { display: inline-flex; align-items: center; gap: 8px; border: 1px dashed #9aa4b2; border-radius: 8px; padding: 10px 12px; cursor: pointer; }
    input { display: none; }
  `]
})
export class AvatarUploaderComponent {
  @Output() selected = new EventEmitter<string>();

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => this.selected.emit(String(reader.result || ''));
    reader.readAsDataURL(file);
  }
}
