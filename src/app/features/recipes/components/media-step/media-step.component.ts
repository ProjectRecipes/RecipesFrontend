import { Component, Input } from '@angular/core';

import { MediaForm, Photo } from '../../models/media-form.model';
import {
  MAX_EXTRA_PHOTOS,
  PHOTO_ACCEPT,
  VIDEO_ACCEPT,
  photoError,
  videoError,
} from '../../utils/media-files';

export type LocationStatus = 'none' | 'searching' | 'found' | 'not-found';

@Component({
  selector: 'app-media-step',
  standalone: false,
  templateUrl: './media-step.component.html',
  styleUrl: './media-step.component.scss',
})
export class MediaStep {
  @Input({ required: true }) form!: MediaForm;
  @Input() locationStatus: LocationStatus = 'none';

  readonly photoAccept = PHOTO_ACCEPT;
  readonly videoAccept = VIDEO_ACCEPT;
  readonly maxPhotos = MAX_EXTRA_PHOTOS;

  mainPhotoError: string | null = null;
  photosError: string | null = null;
  videoError: string | null = null;

  setMainPhoto([file]: File[]): void {
    this.mainPhotoError = photoError(file);
    if (!this.mainPhotoError) {
      this.form.controls.mainPhoto.setValue(file);
    }
  }

  addPhotos(files: File[]): void {
    const errors = files.map(photoError).filter((error) => error !== null);
    const photos = [
      ...this.form.controls.photos.value,
      ...files.filter((file) => photoError(file) === null),
    ];
    if (photos.length > MAX_EXTRA_PHOTOS) {
      errors.push(`You can add at most ${MAX_EXTRA_PHOTOS} additional photos.`);
    }
    this.photosError = errors.join(' ') || null;
    this.form.controls.photos.setValue(photos.slice(0, MAX_EXTRA_PHOTOS));
  }

  removePhoto(photo: Photo): void {
    const { photos } = this.form.controls;
    photos.setValue(photos.value.filter((item) => item !== photo));
    this.photosError = null;
  }

  setVideo([file]: File[]): void {
    this.videoError = videoError(file);
    if (!this.videoError) {
      this.form.controls.video.setValue(file);
      this.form.controls.videoUrl.reset();
    }
  }

  removeVideo(): void {
    this.form.controls.video.setValue(null);
  }
}
