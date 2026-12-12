import 'zone.js';
import 'zone.js/testing';
import '@angular/compiler';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ɵresolveComponentResources as resolveComponentResources } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { API_BASE_URL } from './core/config/api.config';

describe('AppComponent', () => {
  beforeAll(async () => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
    await resolveComponentResources((url) =>
      readFile(resolve(__dirname, url), 'utf-8')
    );
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should have the Kanban Board title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('Kanban Board');
  });

  it('should render the top navigation header and workspace outlet', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.app-header .app-title')?.textContent).toContain('Kanban Board');
    expect(compiled.querySelector('.status-pill')?.textContent).toContain('Workspace Ready');
    expect(compiled.querySelector('main.app-workspace router-outlet')).toBeTruthy();
  });

  it('should provide default API_BASE_URL', () => {
    const apiBaseUrl = TestBed.inject(API_BASE_URL);
    expect(apiBaseUrl).toBe('http://localhost:3000/api/v1');
  });
});
