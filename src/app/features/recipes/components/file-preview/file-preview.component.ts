import { Component, Input, OnChanges, OnDestroy } from '@angular/core';

import { Photo } from '../../models/media-form.model';

@Component({
  selector: 'app-file-preview',
  standalone: false,
  template: `<img [src]="url" alt="Recipe photo" />`,
  styleUrl: './file-preview.component.scss',
})
export class FilePreview implements OnChanges, OnDestroy {
  @Input({ required: true }) file!: Photo;

  url = '';

  ngOnChanges(): void {
    URL.revokeObjectURL(this.url);
    this.url = this.file instanceof File ? URL.createObjectURL(this.file) : this.file.url;
  }

  ngOnDestroy(): void {
    URL.revokeObjectURL(this.url);
  }
}
