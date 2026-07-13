import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NotificationService, AppNotification } from '../../../services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {
  filter: 'all' | 'unread' | 'read' | 'alerts' = 'all';
  notifications: AppNotification[] = [];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private notificationService: NotificationService
  ) {}
  
  get unreadCount(): number {
    return this.notificationService.currentUnreadCount;
  }
  
  get filteredNotifications(): AppNotification[] {
    switch (this.filter) {
      case 'unread': return this.notifications.filter(n => !n.is_read);
      case 'read': return this.notifications.filter(n => n.is_read);
      case 'alerts': return this.notifications.filter(n => n.type === 'alert' || n.type === 'warning');
      default: return this.notifications;
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.notificationService.notifications$.subscribe(notifs => {
        this.notifications = notifs;
      });
      // Force an immediate refresh
      this.notificationService.fetchNotifications().subscribe();
    }
  }

  setFilter(filter: 'all' | 'unread' | 'read' | 'alerts'): void {
    this.filter = filter;
  }

  markAsRead(notification: AppNotification): void {
    if (isPlatformBrowser(this.platformId)) {
      this.notificationService.markAsRead(notification.id).subscribe();
    }
  }

  markAllAsRead(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.notificationService.markAllAsRead().subscribe();
    }
  }

  deleteNotification(notification: AppNotification, event: Event): void {
    event.stopPropagation();
    if (isPlatformBrowser(this.platformId)) {
      this.notificationService.deleteNotification(notification.id).subscribe();
    }
  }

  acceptIncident(notification: AppNotification, event: Event): void {
    event.stopPropagation();
    if (notification.incident_id && isPlatformBrowser(this.platformId)) {
      this.notificationService.acceptIncident(notification.incident_id).subscribe({
        next: () => {
          this.markAsRead(notification);
          alert(`Incident #${notification.incident_id} accepté avec succès et assigné au technicien.`);
        },
        error: (err) => {
          console.error("Erreur lors de l'acceptation", err);
          alert("Erreur lors de l'acceptation de l'incident.");
        }
      });
    }
  }
}