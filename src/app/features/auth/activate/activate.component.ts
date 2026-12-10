import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';

import { RegistrationService } from '../service/registration.service';

type ActivationState =
  { status: 'success'; message: string } | { status: 'failed'; message: string; expired: boolean };

@Component({
  selector: 'app-activate',
  templateUrl: './activate.component.html',
  styleUrl: './activate.component.scss',
  standalone: false,
})
export class Activate implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly registrationService = inject(RegistrationService);

  state$!: Observable<ActivationState>;

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.state$ = of({
        status: 'failed',
        message: 'The activation link is not valid.',
        expired: false,
      });
      return;
    }

    this.state$ = this.registrationService.activate(token).pipe(
      map((response): ActivationState => ({ status: 'success', message: response.message })),
      catchError((error: HttpErrorResponse) =>
        of<ActivationState>({
          status: 'failed',
          message:
            error.status === 0
              ? 'The server is not available. Please try again later.'
              : (error.error?.message ?? 'The account could not be activated.'),
          expired: error.status === 410,
        }),
      ),
    );
  }
}
