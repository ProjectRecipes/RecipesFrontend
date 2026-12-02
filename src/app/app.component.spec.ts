import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { App } from './app.component';
import { provideHttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';

describe('App', () => {
  beforeEach(async () => {
        await TestBed.configureTestingModule({
      imports: [
        RouterModule.forRoot([]),
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatToolbarModule,
      ],
      declarations: [App],
      providers: [provideHttpClient()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

});
