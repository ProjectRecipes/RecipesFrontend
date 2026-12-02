import { AfterViewInit, Component, Input, OnInit, ViewChild, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Observable, filter, switchMap } from 'rxjs';

import { CatalogItem, CatalogType } from '../../models/catalog-item.model';
import { CatalogService } from '../../services/catalog.service';
import { CatalogDialog, CatalogDialogData } from '../catalog-dialog/catalog-dialog.component';
import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-catalog-table',
  standalone: false,
  templateUrl: './catalog-table.component.html',
  styleUrl: './catalog-table.component.scss',
})
export class CatalogTable implements OnInit, AfterViewInit {
  @Input({ required: true }) type!: CatalogType;
  @Input({ required: true }) label!: string;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private readonly catalogService = inject(CatalogService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['name', 'actions'];
  readonly dataSource = new MatTableDataSource<CatalogItem>([]);
  loading = false;

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.paginator.firstPage();
  }

  openAdd(): void {
    this.openDialog()
      .pipe(switchMap((name) => this.catalogService.create(this.type, name)))
      .subscribe(this.afterChange('Item added.'));
  }

  openEdit(item: CatalogItem): void {
    this.openDialog(item)
      .pipe(switchMap((name) => this.catalogService.update(this.type, { ...item, name })))
      .subscribe(this.afterChange('Item updated.'));
  }

  confirmDelete(item: CatalogItem): void {
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Delete item',
          message: `Are you sure you want to delete "${item.name}"?`,
          confirmText: 'Delete',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.catalogService.delete(this.type, item.id)),
      )
      .subscribe(this.afterChange('Item deleted.'));
  }

  private load(): void {
    this.loading = true;
    this.catalogService.getAll(this.type).subscribe({
      next: (items) => {
        this.dataSource.data = items;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.showError(error);
      },
    });
  }

  /** Opens the add/edit dialog and emits the entered name when the user saves. */
  private openDialog(item?: CatalogItem): Observable<string> {
    return this.dialog
      .open<CatalogDialog, CatalogDialogData, string>(CatalogDialog, {
        data: {
          label: this.label,
          item,
          existingNames: this.dataSource.data.map((i) => i.name),
        },
      })
      .afterClosed()
      .pipe(filter((name): name is string => !!name));
  }

  /** After a successful change: show a message and reload the table. */
  private afterChange(message: string) {
    return {
      next: () => {
        this.snackBar.open(message, 'OK', { duration: 3000 });
        this.load();
      },
      error: (error: HttpErrorResponse) => this.showError(error),
    };
  }

  private showError(error: HttpErrorResponse): void {
    const message = error.error?.message ?? 'Something went wrong. Please try again.';
    this.snackBar.open(message, 'OK', { duration: 5000 });
  }
}
