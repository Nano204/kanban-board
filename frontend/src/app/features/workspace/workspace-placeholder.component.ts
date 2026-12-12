import { Component } from '@angular/core';

@Component({
  selector: 'app-workspace-placeholder',
  template: `
    <div class="workspace-placeholder">
      <h2>Router Outlet</h2>
      <p>Base application shell ready for board views and feature modules.</p>
    </div>
  `,
  styles: [
    `
      .workspace-placeholder {
        max-width: 420px;
      }

      .workspace-placeholder h2 {
        font-size: var(--font-size-md);
        font-weight: var(--font-weight-semibold);
        color: var(--color-text-primary);
        margin-bottom: var(--space-2);
      }

      .workspace-placeholder p {
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
      }
    `,
  ],
})
export class WorkspacePlaceholderComponent {}
