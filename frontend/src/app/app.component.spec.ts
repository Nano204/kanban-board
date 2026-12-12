import 'zone.js';
import 'zone.js/testing';
import '@angular/compiler';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ɵresolveComponentResources as resolveComponentResources } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { API_BASE_URL } from './core/config/api.config';
import { HeaderActionService } from './core/services/header-action.service';

describe('AppComponent', () => {
  beforeAll(async () => {
    try {
      TestBed.initTestEnvironment(
        BrowserDynamicTestingModule,
        platformBrowserDynamicTesting()
      );
    } catch {
      // Already initialized
    }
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

  it('should have the Kanban Workspace title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('Kanban Workspace');
  });

  it('should render the topbar with brand logo and workspace outlet without status pill', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.app-header .app-logo')?.textContent?.trim()).toBe('K');
    expect(compiled.querySelector('.app-header .app-title')?.textContent).toContain('Kanban Workspace');
    expect(compiled.querySelector('.status-pill')).toBeNull();
    expect(compiled.querySelector('main.app-workspace router-outlet')).toBeTruthy();
  });

  it('should render + New Board button in topbar when enabled and trigger create request', () => {
    const headerActionService = TestBed.inject(HeaderActionService);
    const requestSpy = vi.spyOn(headerActionService, 'requestCreateBoard');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('[data-testid="new-board-btn"]')).toBeNull();

    headerActionService.setShowNewBoardButton(true);
    fixture.detectChanges();

    const newBoardBtn = compiled.querySelector('[data-testid="new-board-btn"]') as HTMLButtonElement | null;
    expect(newBoardBtn).toBeTruthy();
    expect(newBoardBtn?.textContent?.trim()).toBe('+ New Board');

    newBoardBtn?.click();
    expect(requestSpy).toHaveBeenCalledTimes(1);
  });

  it('should provide default API_BASE_URL', () => {
    const apiBaseUrl = TestBed.inject(API_BASE_URL);
    expect(apiBaseUrl).toBe('http://localhost:3000/api/v1');
  });
});
