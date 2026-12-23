import { Component, Input, OnChanges, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-file-preview',
  standalone: false,
  template: `<img [src]="url" [alt]="file.name" />`,
  styleUrl: './file-preview.component.scss',
})
export class FilePreview implements OnChanges, OnDestroy {
  @Input({ required: true }) file!: File;

  url = '';

  ngOnChanges(): void {
    URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(this.file);
  }

  ngOnDestroy(): void {
    URL.revokeObjectURL(this.url);
  }
}
