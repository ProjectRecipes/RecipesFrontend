import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';

import { RecipesRoutingModule } from './recipes-routing.module';
import { FileDrop } from './components/file-drop/file-drop.component';
import { FilePreview } from './components/file-preview/file-preview.component';
import { MediaStep } from './components/media-step/media-step.component';
import { CreateRecipe } from './pages/create-recipe/create-recipe.component';

@NgModule({
  declarations: [CreateRecipe, FileDrop, FilePreview, MediaStep],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RecipesRoutingModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSnackBarModule,
    MatStepperModule,
  ],
})
export class RecipesModule {}
