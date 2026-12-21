import { Component, Input, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { RecipeSummary } from '../../../core/models/recipe.model';
import { AuthService } from '../../../core/services/auth.service';
import { ReportDialog, ReportDialogData } from '../report-dialog/report-dialog.component';

@Component({
  selector: 'app-recipe-card',
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.scss',
  standalone: false,
})
export class RecipeCard {
  @Input({ required: true }) recipe!: RecipeSummary;

  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);

  /** Logged-in users can report other users' recipes; the administrator reviews reports instead. */
  get canReport(): boolean {
    return this.auth.isLoggedIn() && !this.auth.isAdmin() && this.auth.getUsername() !== this.recipe.author.username;
  }

  openReport(event: Event): void {
    event.stopPropagation();
    this.dialog.open<ReportDialog, ReportDialogData>(ReportDialog, {
      data: { targetType: 'RECIPE', targetId: this.recipe.id, targetTitle: this.recipe.title },
    });
  }

  /** All diet types joined into one line, e.g. "vegetarian, lenten". */
  dietNames(): string {
    return this.recipe.dietTypes.map((d) => d.name).join(', ');
  }

  formatTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) {
      return `${m} min`;
    }
    return m === 0 ? `${h} h` : `${h} h ${m} min`;
  }
}
