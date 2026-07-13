import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { SidebarComponent } from '../sidebar/sidebar.component';

interface Ticket {
  id: number;
  titre: string;
  description: string;
  priorite: 'FAIBLE' | 'MOYEN' | 'CRITIQUE';
  statut: 'EN_ATTENTE' | 'EN_COURS' | 'RESOLU' | 'FERME';
  type: 'Incident' | 'Request' | 'Problem' | 'Change';
  categorie: string;
  demandeur_id: number;
  technicien_id: number | null;
  equipement_id: number | null;
  diagnostic: string | null;
  solution: string | null;
  commentaire: string | null;
  date_creation: string;
  date_resolution: string | null;
  pieces_jointes: string | null;
  demandeur_nom: string;
  technicien_nom: string | null;
  marque: string | null;
  modele: string | null;
}

interface Technician {
  id: number;
  nom_complet: string;
}

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, SidebarComponent],
  templateUrl: './tickets.component.html',
  styleUrls: ['./tickets.component.css']
})
export class TicketsComponent implements OnInit {
  tickets: Ticket[] = [];
  filteredTickets: Ticket[] = [];
  
  // Hardcoded technician list aligned with database seeds
  technicians: Technician[] = [
    { id: 2, nom_complet: "Charifa Essmahi" },
    { id: 3, nom_complet: "Alaa Dine El Mimouni" },
    { id: 7, nom_complet: "Mehdi Filali" },
    { id: 10, nom_complet: "Asma El Amrani" },
    { id: 12, nom_complet: "Asma Mimouni" },
    { id: 14, nom_complet: "Karim Chraibi" },
    { id: 18, nom_complet: "Fatima Bennani" },
    { id: 19, nom_complet: "Soukaina Alaoui" }
  ];

  // Filters
  searchQuery = '';
  statusFilter = '';
  priorityFilter = '';
  categoryFilter = '';

  // Modals state
  showEditModal = false;
  showDeleteModal = false;
  selectedTicket: Ticket | null = null;
  ticketToDelete: Ticket | null = null;

  // Edit Form Data
  editData = {
    statut: '' as Ticket['statut'],
    priorite: '' as Ticket['priorite'],
    technicien_id: null as number | null,
    diagnostic: '',
    solution: '',
    commentaire: ''
  };

  // Toast notifications
  toasts: { id: number; message: string; type: string; title: string }[] = [];
  toastIdCounter = 0;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.http.get<Ticket[]>('http://localhost/ocp-backend/incidents.php').subscribe({
      next: (data) => {
        this.tickets = data;
        this.applyFilters();
      },
      error: (err) => {
        console.error('Failed to load tickets', err);
        this.showToast('Erreur lors du chargement des tickets', 'error');
      }
    });
  }

  applyFilters(): void {
    const query = this.searchQuery.toLowerCase().trim();
    this.filteredTickets = this.tickets.filter(t => {
      const matchesSearch = !query ||
        t.titre.toLowerCase().includes(query) ||
        (t.description && t.description.toLowerCase().includes(query)) ||
        (t.demandeur_nom && t.demandeur_nom.toLowerCase().includes(query)) ||
        (t.technicien_nom && t.technicien_nom.toLowerCase().includes(query));
      
      const matchesStatus = !this.statusFilter || t.statut === this.statusFilter;
      const matchesPriority = !this.priorityFilter || t.priorite === this.priorityFilter;
      const matchesCategory = !this.categoryFilter || t.categorie === this.categoryFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }

  // Statistics getters
  get totalTicketsCount(): number { return this.tickets.length; }
  get pendingCount(): number { return this.tickets.filter(t => t.statut === 'EN_ATTENTE').length; }
  get inProgressCount(): number { return this.tickets.filter(t => t.statut === 'EN_COURS').length; }
  get resolvedCount(): number { return this.tickets.filter(t => t.statut === 'RESOLU').length; }

  // Unique categories list for filtering
  get categories(): string[] {
    const cats = this.tickets.map(t => t.categorie).filter(c => !!c);
    return Array.from(new Set(cats));
  }

  // Modals operations
  openEditModal(ticket: Ticket): void {
    this.selectedTicket = ticket;
    this.editData = {
      statut: ticket.statut,
      priorite: ticket.priorite,
      technicien_id: ticket.technicien_id ? Number(ticket.technicien_id) : null,
      diagnostic: ticket.diagnostic || '',
      solution: ticket.solution || '',
      commentaire: ticket.commentaire || ''
    };
    this.showEditModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedTicket = null;
    document.body.style.overflow = 'auto';
  }

  saveTicket(): void {
    if (!this.selectedTicket) return;

    const body: any = {
      statut: this.editData.statut,
      priorite: this.editData.priorite,
      technicien_id: this.editData.technicien_id ? Number(this.editData.technicien_id) : null,
      diagnostic: this.editData.diagnostic,
      solution: this.editData.solution,
      commentaire: this.editData.commentaire
    };

    this.http.put(`http://localhost/ocp-backend/incidents.php?id=${this.selectedTicket.id}`, body).subscribe({
      next: (res: any) => {
        this.showToast('Ticket mis à jour avec succès', 'success');
        this.closeEditModal();
        this.loadTickets(); // Reload all tickets to keep state synced with database
      },
      error: (err) => {
        console.error('Failed to update ticket', err);
        this.showToast('Erreur lors de la mise à jour du ticket', 'error');
      }
    });
  }

  openDeleteModal(ticket: Ticket): void {
    this.ticketToDelete = ticket;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.ticketToDelete = null;
  }

  confirmDelete(): void {
    if (!this.ticketToDelete) return;

    this.http.delete(`http://localhost/ocp-backend/incidents.php?id=${this.ticketToDelete.id}`).subscribe({
      next: (res: any) => {
        this.showToast('Ticket supprimé avec succès', 'success');
        this.closeDeleteModal();
        this.loadTickets();
      },
      error: (err) => {
        console.error('Failed to delete ticket', err);
        this.showToast('Erreur lors de la suppression du ticket', 'error');
      }
    });
  }

  // Helpers
  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'CRITIQUE': return 'priority-critique';
      case 'MOYEN': return 'priority-moyen';
      case 'FAIBLE': return 'priority-faible';
      default: return '';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'status-attente';
      case 'EN_COURS': return 'status-cours';
      case 'RESOLU': return 'status-resolu';
      case 'FERME': return 'status-ferme';
      default: return '';
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Toasts management
  showToast(message: string, type: string = 'info'): void {
    const id = ++this.toastIdCounter;
    const titles: Record<string, string> = {
      success: 'Succès',
      error: 'Erreur',
      warning: 'Attention',
      info: 'Information'
    };
    this.toasts.push({ id, message, type, title: titles[type] || 'Info' });
    setTimeout(() => this.removeToast(id), 3500);
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }

  getToastIcon(type: string): string {
    const icons: Record<string, string> = {
      success: 'fa-check-circle',
      error: 'fa-times-circle',
      warning: 'fa-exclamation-circle',
      info: 'fa-info-circle'
    };
    return icons[type] || 'fa-info-circle';
  }
}
