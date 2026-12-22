import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-file-drop',
  standalone: false,
  templateUrl: './file-drop.component.html',
  styleUrl: './file-drop.component.scss',
})
export class FileDrop {
  @Input({ required: true }) label!: string;
  @Input() hint = '';
  @Input() icon = 'add_photo_alternate';
  /** Allowed extensions, e.g. ".png,.jpg". */
  @Input() accept = '';
  @Input() multiple = false;
  @Output() readonly filesChosen = new EventEmitter<File[]>();

  dragging = false;

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging = true;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    this.emit(event.dataTransfer?.files);
  }

  onPicked(input: HTMLInputElement): void {
    this.emit(input.files);
    input.value = '';
  }

  private emit(list: FileList | null | undefined): void {
    const files = Array.from(list ?? []);
    if (files.length > 0) {
      this.filesChosen.emit(this.multiple ? files : files.slice(0, 1));
    }
  }
}
