import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(error: HttpErrorResponse, fallback: string): string {
  if (error.status === 0) {
    return 'The server is not available. Please try again later.';
  }
  const body = error.error as { message?: string; errors?: Record<string, string> } | null;
  const firstFieldError = body?.errors ? Object.values(body.errors)[0] : undefined;
  return firstFieldError ?? body?.message ?? fallback;
}