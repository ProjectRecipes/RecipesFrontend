import { HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { filter, switchMap } from 'rxjs';

import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import { AdminUser } from '../../models/admin-user.model';
import { AdminUserService } from '../../services/admin-user.service';

/** Admin table of users with the "grant admin role" action (US-1.C). */
@Component({
  selector: 'app-users-table',
  standalone: false,
  templateUrl: './users-table.component.html',
  styleUrl: './users-table.component.scss',
})
export class UsersTable implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private readonly userService = inject(AdminUserService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['username', 'email', 'enabled', 'role', 'actions'];
  readonly dataSource = new MatTableDataSource<AdminUser>([]);
  loading = false;

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(value: string): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.paginator.firstPage();
  }

  grantAdmin(user: AdminUser): void {
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Grant admin role',
          message: `Give ${user.username} administrator rights? They will be able to manage the whole application.`,
          confirmText: 'Grant',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.userService.grantAdminRole(user.id)),
      )
      .subscribe({
        next: (updated) => {
          this.snackBar.open(`${updated.username} is now an administrator.`, 'OK', {
            duration: 3000,
          });
          this.load();
        },
        error: (error: HttpErrorResponse) => this.showError(error),
      });
  }

  private load(): void {
    this.loading = true;
    this.userService.getAll().subscribe({
      next: (users) => {
        this.dataSource.data = users;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.showError(error);
      },
    });
  }

  private showError(error: HttpErrorResponse): void {
    const message = apiErrorMessage(error, 'Something went wrong. Please try again.');
    this.snackBar.open(message, 'OK', { duration: 5000 });
  }
}