import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, SidebarComponent],
  template: `
    <div class="layout-wrapper">
      <app-sidebar
        [collapsed]="sidebarCollapsed()"
        [mobileOpen]="sidebarMobileOpen()"
        (mobileClose)="sidebarMobileOpen.set(false)"
      ></app-sidebar>
      <div class="layout-main">
        <app-header
          (toggleSidebar)="toggleSidebar()"
          (toggleMobileSidebar)="sidebarMobileOpen.set(!sidebarMobileOpen())"
        ></app-header>
        <main class="main-content">
          <div class="page-shell">
            <router-outlet></router-outlet>
          </div>
        </main>
        <app-footer></app-footer>
      </div>
    </div>
  `,
  styles: [`
    .layout-wrapper {
      display: flex;
      min-height: 100vh;
    }

    .layout-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      min-width: 0;
    }

    .main-content {
      flex: 1;
      width: 100%;
    }

    .page-shell {
      width: 100%;
      min-height: inherit;
    }
  `]
})
export class MainLayoutComponent {
  sidebarCollapsed = signal(false);
  sidebarMobileOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }
}
