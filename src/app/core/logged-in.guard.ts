import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccountService } from './account.service';

/** Pages of a logged in member; others go to the login and come back after it. */
export const loggedInGuard: CanActivateFn = (_route, state) =>
  inject(AccountService).isLoggedIn()
    ? true
    : inject(Router).createUrlTree(['/prijava'], { queryParams: { povratak: state.url } });
