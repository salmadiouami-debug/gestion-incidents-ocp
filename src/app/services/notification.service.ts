// src/app/services/notification.service.ts
import { Injectable, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, Subscription, interval, of } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: 'alert' | 'info' | 'success' | 'warning';
  incident_id?: number;
  demandeur_nom?: string;
  is_read: boolean;
  created_at: string;
  // Legacy compat
  time?: string;
  read?: boolean;
  equipment?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private apiUrl = 'http://localhost/ocp-backend/notifications.php';

  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);

  /** Observable streams for components to subscribe */
  notifications$ = this.notificationsSubject.asObservable();
  unreadCount$ = this.unreadCountSubject.asObservable();

  private pollSub: Subscription | null = null;
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  /** Start polling the backend for new notifications */
  startPolling(intervalMs: number = 15000): void {
    if (!this.isBrowser) return;
    this.stopPolling(); // Prevent duplicate subscriptions

    // Immediate first fetch
    this.fetchNotifications().subscribe();

    // Then poll on interval
    this.pollSub = interval(intervalMs).pipe(
      switchMap(() => this.fetchNotifications())
    ).subscribe();
  }

  /** Stop polling */
  stopPolling(): void {
    if (this.pollSub) {
      this.pollSub.unsubscribe();
      this.pollSub = null;
    }
  }

  /** Fetch all notifications from the backend */
  fetchNotifications(): Observable<any> {
    return this.http.get<any>(this.apiUrl).pipe(
      tap(response => {
        if (response && response.notifications) {
          const notifs: AppNotification[] = response.notifications.map((n: any) => ({
            ...n,
            is_read: !!parseInt(n.is_read, 10),
            read: !!parseInt(n.is_read, 10),
            time: this.formatTimeAgo(n.created_at)
          }));
          this.notificationsSubject.next(notifs);
          this.unreadCountSubject.next(response.unread_count || 0);
          // Sync to localStorage for sidebar compat
          this.syncToLocalStorage(notifs);
        }
      }),
      catchError(err => {
        console.error('NotificationService: fetch failed', err);
        // Fallback to localStorage
        this.loadFromLocalStorage();
        return of(null);
      })
    );
  }

  /** Mark a single notification as read */
  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}?id=${id}`, { read: 1 }).pipe(
      tap(() => {
        const current = this.notificationsSubject.getValue();
        const updated = current.map(n =>
          n.id === id ? { ...n, is_read: true, read: true } : n
        );
        this.notificationsSubject.next(updated);
        this.unreadCountSubject.next(updated.filter(n => !n.is_read).length);
        this.syncToLocalStorage(updated);
      }),
      catchError(err => {
        console.error('markAsRead failed', err);
        return of(null);
      })
    );
  }

  /** Mark all notifications as read */
  markAllAsRead(): Observable<any> {
    return this.http.put(`${this.apiUrl}?id=all`, {}).pipe(
      tap(() => {
        const current = this.notificationsSubject.getValue();
        const updated = current.map(n => ({ ...n, is_read: true, read: true }));
        this.notificationsSubject.next(updated);
        this.unreadCountSubject.next(0);
        this.syncToLocalStorage(updated);
      }),
      catchError(err => {
        console.error('markAllAsRead failed', err);
        return of(null);
      })
    );
  }

  /** Delete a notification */
  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}?id=${id}`).pipe(
      tap(() => {
        const current = this.notificationsSubject.getValue();
        const updated = current.filter(n => n.id !== id);
        this.notificationsSubject.next(updated);
        this.unreadCountSubject.next(updated.filter(n => !n.is_read).length);
        this.syncToLocalStorage(updated);
      }),
      catchError(err => {
        console.error('deleteNotification failed', err);
        return of(null);
      })
    );
  }

  /** Accept/validate an incident and trigger its status update */
  acceptIncident(incidentId: number): Observable<any> {
    const api = 'http://localhost/ocp-backend/incidents.php';
    return this.http.put(`${api}?id=${incidentId}`, { statut: 'VALIDEE' });
  }

  /** Get current unread count synchronously */
  get currentUnreadCount(): number {
    return this.unreadCountSubject.getValue();
  }

  /** Get current notifications list synchronously */
  get currentNotifications(): AppNotification[] {
    return this.notificationsSubject.getValue();
  }

  // ── Private Helpers ──

  private syncToLocalStorage(notifs: AppNotification[]): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem('notifications', JSON.stringify(notifs));
    } catch (e) { /* ignore quota errors */ }
  }

  private loadFromLocalStorage(): void {
    if (!this.isBrowser) return;
    try {
      const stored = localStorage.getItem('notifications');
      if (stored) {
        const notifs: AppNotification[] = JSON.parse(stored);
        this.notificationsSubject.next(notifs);
        this.unreadCountSubject.next(notifs.filter(n => !n.is_read && !n.read).length);
      }
    } catch (e) { /* ignore parse errors */ }
  }

  private formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'À l\'instant';
    if (diffMin < 60) return `Il y a ${diffMin} min`;
    if (diffHour < 24) return `Il y a ${diffHour}h`;
    if (diffDay < 7) return `Il y a ${diffDay} jour${diffDay > 1 ? 's' : ''}`;
    return date.toLocaleDateString('fr-FR');
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }
}
