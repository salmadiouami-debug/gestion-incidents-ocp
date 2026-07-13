import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../sidebar/sidebar.component';

interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  time: string;
  type: 'incident' | 'maintenance' | 'meeting' | 'backup';
  priority: 'FAIBLE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE';
  date: string; // YYYY-MM-DD
}

@Component({
  selector: 'app-calendrier',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './calendrier.component.html',
  styleUrls: ['./calendrier.component.css']
})
export class CalendrierComponent implements OnInit {

  currentDate = new Date();
  currentMonth = 5; // Juin (0-indexed: 5)
  currentYear = 2026;
  
  monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  
  weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  events: CalendarEvent[] = [
    { id: 1, title: 'Maintenance Serveur Principal', description: 'Migration et nettoyage de la base de données ocp_incident.', time: '10:00 - 12:00', type: 'maintenance', priority: 'CRITIQUE', date: '2026-06-02' },
    { id: 2, title: 'Mise à jour Logiciel RH', description: 'Déploiement de la version 2.4 sur les postes administratifs.', time: '14:00 - 16:00', type: 'maintenance', priority: 'MOYENNE', date: '2026-06-04' },
    { id: 3, title: 'Remplacement Écran Bureau 302', description: 'Intervention sur site pour installer le nouvel écran Dell.', time: '09:00 - 10:30', type: 'incident', priority: 'FAIBLE', date: '2026-06-08' },
    { id: 4, title: 'Audit de Sécurité Réseau', description: 'Vérification annuelle des règles du pare-feu avec l\'équipe externe.', time: '09:00 - 17:00', type: 'meeting', priority: 'HAUTE', date: '2026-06-12' },
    { id: 5, title: 'Installation VPN FortiClient', description: 'Assistance à distance pour le directeur d\'exploitation.', time: '11:00 - 12:00', type: 'incident', priority: 'FAIBLE', date: '2026-06-15' },
    { id: 6, title: 'Sauvegarde mensuelle BD', description: 'Vérification de l\'intégrité des archives froides.', time: '22:00 - 23:30', type: 'backup', priority: 'MOYENNE', date: '2026-06-19' },
    { id: 7, title: 'Vérification Onduleurs', description: 'Test de coupure dans la salle de serveurs B.', time: '15:00 - 16:00', type: 'maintenance', priority: 'HAUTE', date: '2026-06-24' },
    { id: 8, title: 'Réinitialisation Comptes AD', description: 'Maintenance de routine sur les comptes bloqués de la mine.', time: '08:30 - 09:30', type: 'incident', priority: 'FAIBLE', date: '2026-06-28' }
  ];

  calendarDays: { dayNumber: number | null; dateString: string | null; isCurrentMonth: boolean; hasEvents: boolean }[] = [];
  selectedDate: string = '2026-06-04';
  selectedDateEvents: CalendarEvent[] = [];

  showAddModal = false;
  newEvent = {
    title: '',
    description: '',
    time: '09:00 - 10:00',
    type: 'incident' as const,
    priority: 'MOYENNE' as const
  };

  ngOnInit(): void {
    this.currentMonth = this.currentDate.getMonth();
    this.currentYear = this.currentDate.getFullYear();
    this.currentMonth = 5; // Juin
    this.currentYear = 2026;
    
    this.selectedDate = `${this.currentYear}-06-04`;
    this.generateCalendar();
    this.updateSelectedEvents();
  }

  generateCalendar(): void {
    this.calendarDays = [];
    
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    let startDayOfWeek = firstDay.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const totalDays = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(this.currentYear, this.currentMonth, 0).getDate();

    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const monthNum = this.currentMonth === 0 ? 11 : this.currentMonth - 1;
      const yearNum = this.currentMonth === 0 ? this.currentYear - 1 : this.currentYear;
      const dateStr = `${yearNum}-${String(monthNum + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      
      this.calendarDays.push({
        dayNumber: dayNum,
        dateString: dateStr,
        isCurrentMonth: false,
        hasEvents: this.checkHasEvents(dateStr)
      });
    }

    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      this.calendarDays.push({
        dayNumber: i,
        dateString: dateStr,
        isCurrentMonth: true,
        hasEvents: this.checkHasEvents(dateStr)
      });
    }

    const remainingDays = 42 - this.calendarDays.length;
    for (let i = 1; i <= remainingDays; i++) {
      const monthNum = this.currentMonth === 11 ? 0 : this.currentMonth + 1;
      const yearNum = this.currentMonth === 11 ? this.currentYear + 1 : this.currentYear;
      const dateStr = `${yearNum}-${String(monthNum + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      
      this.calendarDays.push({
        dayNumber: i,
        dateString: dateStr,
        isCurrentMonth: false,
        hasEvents: this.checkHasEvents(dateStr)
      });
    }
  }

  checkHasEvents(dateStr: string): boolean {
    return this.events.some(e => e.date === dateStr);
  }

  getEventsForDate(dateStr: string): CalendarEvent[] {
    return this.events.filter(e => e.date === dateStr);
  }

  selectDate(dateStr: string | null): void {
    if (!dateStr) return;
    this.selectedDate = dateStr;
    this.updateSelectedEvents();
  }

  updateSelectedEvents(): void {
    this.selectedDateEvents = this.getEventsForDate(this.selectedDate);
  }

  prevMonth(): void {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.generateCalendar();
  }

  nextMonth(): void {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.generateCalendar();
  }

  openAddEvent(): void {
    this.showAddModal = true;
  }

  closeAddEvent(): void {
    this.showAddModal = false;
    this.newEvent = {
      title: '',
      description: '',
      time: '09:00 - 10:00',
      type: 'incident',
      priority: 'MOYENNE'
    };
  }

  saveEvent(): void {
    if (!this.newEvent.title || !this.newEvent.description) return;

    const event: CalendarEvent = {
      id: this.events.length + 1,
      title: this.newEvent.title,
      description: this.newEvent.description,
      time: this.newEvent.time,
      type: this.newEvent.type,
      priority: this.newEvent.priority,
      date: this.selectedDate
    };

    this.events.push(event);
    this.generateCalendar();
    this.updateSelectedEvents();
    this.closeAddEvent();
  }

  getPriorityClass(p: string): string {
    return {
      'CRITIQUE': 'priority-critique',
      'HAUTE': 'priority-haute',
      'MOYENNE': 'priority-moyenne',
      'FAIBLE': 'priority-faible'
    }[p] || 'priority-faible';
  }

  getTypeIcon(t: string): string {
    return {
      'incident': '🚨',
      'maintenance': '🛠️',
      'meeting': '👥',
      'backup': '💾'
    }[t] || '📅';
  }
}