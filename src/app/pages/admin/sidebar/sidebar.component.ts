import { Component, Inject, PLATFORM_ID, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule, 
    RouterLink, 
    RouterLinkActive
  ],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit, OnDestroy {

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.notificationService.startPolling(10000); // Poll every 10 seconds
    }
  }

  ngOnDestroy(): void {
    this.notificationService.stopPolling();
  }

  get unreadCount(): number {
    return this.notificationService.currentUnreadCount;
  }

  logout(): void {
    console.log('Déconnexion...');
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
    }
  }
}