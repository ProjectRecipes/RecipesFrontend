import { FormControl, FormGroup, Validators } from '@angular/forms';

import { RecipeImage } from './recipe.model';

export type Photo = File | RecipeImage;

export interface SavedVideo {
  name: string;
  url: string;
}

export type MediaForm = ReturnType<typeof createMediaForm>;

export function createMediaForm() {
  const placeName = () =>
    new FormControl('', { nonNullable: true, validators: Validators.maxLength(100) });

  return new FormGroup({
    mainPhoto: new FormControl<Photo | null>(null, Validators.required),
    photos: new FormControl<Photo[]>([], { nonNullable: true }),
    video: new FormControl<File | SavedVideo | null>(null),
    videoUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^\s*https?:\/\/\S+\s*$/), Validators.maxLength(255)],
    }),
    country: placeName(),
    region: placeName(),
    city: placeName(),
    story: new FormControl('', { nonNullable: true, validators: Validators.maxLength(5000) }),
  });
}
