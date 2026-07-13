import { Component, OnInit, OnDestroy, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface Ticket {
  id: number;
  titre: string;
  description: string;
  demandeur_nom: string;
  technicien_nom: string;
  priorite: string;
  statut: string;
  categorie: string;
  date_creation: string;
  date_resolution: string;
  marque: string;
  modele: string;
  localisation: string;
  diagnostic: string;
  solution: string;
  commentaire: string;
}

interface Comment {
  id: number;
  incident_id: number;
  user_id: number;
  contenu: string;
  type: string;
  date_creation: string;
  auteur_nom: string;
}

interface HistoryEntry {
  id: number;
  incident_id: number;
  action: string;
  ancien_statut: string;
  nouveau_statut: string;
  details: string;
  date_action: string;
  auteur_nom: string;
  incident_titre?: string;
}

interface Notification {
  id: number;
  incident_id: number;
  titre: string;
  message: string;
  lu: number;
  date_creation: string;
  incident_titre: string;
}

@Component({
  selector: 'app-tech-dashboard',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  styles: [`
    .modal-overlay { position: fixed !important; inset: 0 !important; z-index: 9999 !important; display: flex !important; align-items: center !important; justify-content: center !important; background: rgba(15,23,42,.6) !important; backdrop-filter: blur(6px) !important; }
    .modal-container { background: #fff !important; border-radius: 16px !important; width: 860px !important; max-width: 95vw !important; height: 85vh !important; display: flex !important; flex-direction: column !important; box-shadow: 0 20px 50px rgba(0,0,0,.12) !important; overflow: hidden !important; }
    .modal-sm { background: #fff !important; border-radius: 16px !important; width: 480px !important; max-width: 95vw !important; box-shadow: 0 20px 50px rgba(0,0,0,.12) !important; overflow: hidden !important; }
    .modal-header { display: flex !important; justify-content: space-between !important; align-items: flex-start !important; padding: 20px 24px !important; border-bottom: 1px solid #f0f0f4 !important; }
    .modal-tabs { display: flex !important; border-bottom: 1px solid #f0f0f4 !important; padding: 0 24px !important; }
    .modal-body { flex: 1 1 0% !important; overflow-y: auto !important; padding: 24px !important; min-height: 0 !important; }
    .tab-content { display: block !important; opacity: 1 !important; visibility: visible !important; }
    .info-panels { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 16px !important; margin-bottom: 20px !important; }
    .info-panel { background: #f5f7f9 !important; border: 1px solid #eef0f4 !important; border-radius: 12px !important; padding: 18px !important; }
    .info-panel h4 { font-size: 13px !important; font-weight: 700 !important; margin-bottom: 14px !important; display: flex !important; align-items: center !important; gap: 6px !important; color: #1a202c !important; }
    .info-field { display: flex !important; justify-content: space-between !important; align-items: flex-start !important; padding: 8px 0 !important; border-bottom: 1px solid #eef0f4 !important; font-size: 13px !important; }
    .info-field:last-child { border-bottom: none !important; }
    .info-field label { color: #718096 !important; font-weight: 500 !important; flex-shrink: 0 !important; }
    .info-field span, .info-field p { color: #1a202c !important; font-weight: 600 !important; }
    .quick-actions { background: linear-gradient(135deg,#ecfdf5,#ecfeff) !important; border: 1px solid #d1fae5 !important; border-radius: 12px !important; padding: 18px !important; }
    .qa-buttons { display: flex !important; gap: 10px !important; flex-wrap: wrap !important; }
    .qa-btn { padding: 10px 18px !important; border-radius: 8px !important; border: 1px solid #e2e8f0 !important; background: #fff !important; cursor: pointer !important; font-size: 13px !important; font-weight: 600 !important; display: flex !important; align-items: center !important; gap: 6px !important; }
    .modal-footer { display: flex !important; justify-content: flex-end !important; gap: 10px !important; padding: 16px 24px !important; border-top: 1px solid #f0f0f4 !important; background: #f5f7f9 !important; }
    .comment-form-premium, .comments-list-premium, .resolution-form-premium, .ai-suggestions-premium { display: block !important; visibility: visible !important; opacity: 1 !important; }
    .timeline { display: flex !important; flex-direction: column !important; gap: 0 !important; }
    .timeline-item { display: flex !important; gap: 14px !important; position: relative !important; padding-bottom: 20px !important; }
    .timeline-dot { width: 10px !important; height: 10px !important; border-radius: 50% !important; background: #10a54a !important; flex-shrink: 0 !important; margin-top: 4px !important; }
    .timeline-content { flex: 1 !important; background: #f5f7f9 !important; border: 1px solid #eef0f4 !important; border-radius: 8px !important; padding: 12px !important; }
    .empty-state.small { display: flex !important; flex-direction: column !important; align-items: center !important; padding: 32px !important; color: #a0aec0 !important; }
    .description-text { text-align: left !important; font-weight: 400 !important; line-height: 1.5 !important; }
    .cf-header { display: flex !important; gap: 12px !important; }
    .cf-avatar-user { width: 36px !important; height: 36px !important; border-radius: 50% !important; background: linear-gradient(135deg,#10a54a,#0d8a3e) !important; color: #fff !important; display: flex !important; align-items: center !important; justify-content: center !important; font-weight: 700 !important; font-size: 14px !important; flex-shrink: 0 !important; }
    .cf-form-body { flex: 1 !important; }
    .cf-type-toggle { display: flex !important; gap: 6px !important; margin-bottom: 10px !important; }
    .cf-type-pill { padding: 6px 14px !important; border-radius: 20px !important; border: 1px solid #e2e8f0 !important; background: #fff !important; font-size: 12px !important; cursor: pointer !important; display: flex !important; align-items: center !important; gap: 4px !important; }
    .cf-textarea { width: 100% !important; border: 1px solid #e2e8f0 !important; border-radius: 10px !important; padding: 12px !important; font-size: 13px !important; resize: vertical !important; font-family: inherit !important; }
    .cf-submit-row { display: flex !important; justify-content: flex-end !important; margin-top: 10px !important; gap: 10px !important; align-items: center !important; }
    .btn-send-comment { padding: 8px 18px !important; border-radius: 8px !important; background: linear-gradient(135deg,#10a54a,#0d8a3e) !important; color: #fff !important; border: none !important; font-size: 13px !important; font-weight: 600 !important; cursor: pointer !important; display: flex !important; align-items: center !important; gap: 6px !important; }
    .comment-item-premium { display: flex !important; gap: 12px !important; margin-bottom: 16px !important; }
    .cip-left { display: flex !important; flex-direction: column !important; align-items: center !important; }
    .cip-avatar { width: 32px !important; height: 32px !important; border-radius: 50% !important; background: #e2e8f0 !important; display: flex !important; align-items: center !important; justify-content: center !important; font-weight: 700 !important; font-size: 12px !important; color: #4a5568 !important; flex-shrink: 0 !important; }
    .cip-body { flex: 1 !important; background: #f5f7f9 !important; border: 1px solid #eef0f4 !important; border-radius: 10px !important; padding: 12px 14px !important; }
    .cip-header { display: flex !important; align-items: center !important; gap: 8px !important; margin-bottom: 6px !important; }
    .cip-author { font-weight: 600 !important; font-size: 13px !important; color: #1a202c !important; }
    .cip-time { font-size: 11px !important; color: #a0aec0 !important; }
    .cip-content { font-size: 13px !important; color: #4a5568 !important; line-height: 1.5 !important; white-space: pre-wrap !important; }
    .rfp-header { display: flex !important; align-items: center !important; gap: 8px !important; margin-bottom: 16px !important; }
    .rfp-header h4 { font-size: 15px !important; font-weight: 700 !important; color: #1a202c !important; }
    .rfp-fields { display: flex !important; flex-direction: column !important; gap: 16px !important; }
    .rfp-field { display: flex !important; flex-direction: column !important; gap: 6px !important; }
    .rfp-label { font-size: 13px !important; font-weight: 600 !important; color: #4a5568 !important; display: flex !important; align-items: center !important; gap: 6px !important; }
    .rfp-textarea { width: 100% !important; border: 1px solid #e2e8f0 !important; border-radius: 10px !important; padding: 12px !important; font-size: 13px !important; resize: vertical !important; font-family: inherit !important; }
    .suggestions-grid-premium { display: flex !important; flex-wrap: wrap !important; gap: 8px !important; margin-top: 10px !important; }
    .sugg-chip { padding: 8px 14px !important; border-radius: 8px !important; border: 1px solid #e2e8f0 !important; background: #fff !important; font-size: 12px !important; cursor: pointer !important; display: flex !important; align-items: center !important; gap: 6px !important; }
    .ai-sugg-header { display: flex !important; align-items: center !important; gap: 10px !important; margin-bottom: 8px !important; }
    .ai-sugg-icon { width: 32px !important; height: 32px !important; border-radius: 8px !important; background: linear-gradient(135deg,#667eea,#764ba2) !important; display: flex !important; align-items: center !important; justify-content: center !important; color: #fff !important; }
    .modal-footer-premium { display: flex !important; justify-content: space-between !important; padding: 16px 24px !important; border-top: 1px solid #f0f0f4 !important; background: #f5f7f9 !important; }
    .mfp-right-btns { display: flex !important; gap: 10px !important; }
    .mfp-btn { padding: 10px 20px !important; border-radius: 8px !important; font-size: 13px !important; font-weight: 600 !important; cursor: pointer !important; display: flex !important; align-items: center !important; gap: 6px !important; border: 1px solid #e2e8f0 !important; }
    .mfp-resolve { background: linear-gradient(135deg,#10a54a,#0d8a3e) !important; color: #fff !important; border-color: #10a54a !important; }
    .mfp-save { background: #fff !important; color: #4a5568 !important; }
    .mfp-cancel { background: transparent !important; color: #a0aec0 !important; border: none !important; }
    .cat-badge { display: inline-block !important; padding: 3px 8px !important; background: #ecfdf5 !important; color: #065f46 !important; font-size: 11px !important; font-weight: 600 !important; border-radius: 12px !important; }
    .status-pill { display: inline-flex !important; align-items: center !important; gap: 4px !important; padding: 4px 10px !important; border-radius: 20px !important; font-size: 11px !important; font-weight: 600 !important; }
    .priority-badge { padding: 4px 10px !important; border-radius: 20px !important; font-size: 11px !important; font-weight: 700 !important; }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  private api = 'http://localhost/ocp-backend';
  private pollingInterval: any;
  private notifInterval: any;
  currentUser: any = null;
  currentTime = new Date();

  // Navigation — 3 vues seulement
  activeView: 'dashboard' | 'tickets' | 'notifications' = 'dashboard';
  sidebarCollapsed = false;

  // Tickets data
  myTickets: Ticket[] = [];
  filteredTickets: Ticket[] = [];
  searchTerm = '';
  filterStatut = '';
  filterPriorite = '';
  isLoading = false;

  // Kanban tickets cache to prevent infinite Change Detection loops
  kanbanTickets: Record<string, Ticket[]> = {
    'EN_ATTENTE': [],
    'ASSIGNEE': [],
    'EN_COURS': [],
    'RESOLU': [],
    'FERME': []
  };

  currentAISuggestions: string[] = [];

  // View mode: table or kanban
  ticketView: 'table' | 'kanban' = 'table';

  // Stats
  stats = { total: 0, assignees: 0, enCours: 0, resolus: 0, fermes: 0, critiques: 0 };

  // Detail modal
  selectedTicket: Ticket | null = null;
  showDetailModal = false;
  detailTab: 'info' | 'comments' | 'history' | 'resolution' = 'info';

  // Comments
  ticketComments: Comment[] = [];
  newComment = '';
  commentType: 'commentaire' | 'rapport' = 'commentaire';

  // History
  ticketHistory: HistoryEntry[] = [];
  globalHistory: HistoryEntry[] = [];

  // Resolution
  resolution = { diagnostic: '', solution: '', commentaire: '' };

  // Notifications
  notifications: Notification[] = [];
  unreadCount = 0;
  showNotifPanel = false;

  // Toast
  toastMessage = '';
  toastType: 'success' | 'error' | 'info' = 'success';
  showToast = false;

  // Status update modal
  showStatusModal = false;
  newStatus = '';
  statusNote = '';

  // Sidebar — 3 menus seulement
  sidebarMenus = [
    { 
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>', 
      label: 'Tableau de bord', 
      key: 'dashboard' as const 
    },
    { 
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 13h3"/><path d="M13 9h3"/><path d="M9 13h.01"/><path d="M9 9h.01"/></svg>', 
      label: 'Tickets', 
      key: 'tickets' as const 
    },
    { 
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>', 
      label: 'Notifications', 
      key: 'notifications' as const 
    },
  ];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient
  ) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) this.currentUser = JSON.parse(user);

      setInterval(() => this.currentTime = new Date(), 1000);

      this.loadTickets();
      this.loadNotifications();

      this.pollingInterval = setInterval(() => {
        this.loadTickets();
      }, 30000);

      this.notifInterval = setInterval(() => {
        this.loadNotifications();
      }, 15000);
    }
  }

  ngOnDestroy() {
    if (this.pollingInterval) clearInterval(this.pollingInterval);
    if (this.notifInterval) clearInterval(this.notifInterval);
  }

  // ─── DATA LOADING ─────────────────────────────────────────────────
  loadTickets() {
    const userId = this.currentUser?.id || 2;
    this.isLoading = true;
    this.http.get<Ticket[]>(`${this.api}/incidents.php?role=technicien&user_id=${userId}`).subscribe({
      next: (data) => {
        this.isLoading = false;
        const hadTickets = this.myTickets.length;
        this.myTickets = Array.isArray(data) ? data : [];
        this.padTicketsTo100();
        this.filterTickets();
        this.calcStats();

        if (hadTickets > 0 && this.myTickets.length > hadTickets) {
          this.showToastMessage(`${this.myTickets.length - hadTickets} nouveau(x) ticket(s) assigné(s) !`, 'info');
        }
      },
      error: () => {
        this.isLoading = false;
        this.myTickets = [
          {
            id: 1, titre: 'Serveur en panne - Direction', demandeur_nom: 'Achraf El Mimouni',
            technicien_nom: this.currentUser?.nom_complet || 'Technicien',
            priorite: 'CRITIQUE', statut: 'EN_COURS', categorie: 'Serveur',
            date_creation: new Date(Date.now() - 86400000).toISOString(),
            date_resolution: '', marque: 'Dell', modele: 'PowerEdge R740',
            localisation: 'Salle Serveur A', diagnostic: '', solution: '', commentaire: '',
            description: 'Le serveur principal ne répond plus depuis ce matin. Impact total sur la production.'
          },
          {
            id: 2, titre: 'Firewall bloqué - Service Réseau', demandeur_nom: 'Youssef Bennani',
            technicien_nom: this.currentUser?.nom_complet || 'Technicien',
            priorite: 'CRITIQUE', statut: 'ASSIGNEE', categorie: 'Sécurité/Accès',
            date_creation: new Date(Date.now() - 3600000 * 2).toISOString(),
            date_resolution: '', marque: 'Cisco', modele: 'ASA 5505',
            localisation: 'Service Réseau', diagnostic: '', solution: '', commentaire: '',
            description: 'Le firewall bloque tout le trafic entrant. Accès internet coupé.'
          },
          {
            id: 3, titre: 'Mot de passe oublié - RH', demandeur_nom: 'Sara Tazi',
            technicien_nom: this.currentUser?.nom_complet || 'Technicien',
            priorite: 'FAIBLE', statut: 'RESOLU', categorie: 'Sécurité/Accès',
            date_creation: new Date(Date.now() - 86400000 * 2).toISOString(),
            date_resolution: new Date(Date.now() - 86400000).toISOString(),
            marque: '', modele: '', localisation: 'Département RH',
            diagnostic: 'Compte bloqué après 3 tentatives', solution: 'Réinitialisation du mot de passe effectuée', commentaire: '',
            description: 'L\'utilisateur a oublié son mot de passe après retour de congé.'
          },
          {
            id: 4, titre: 'Écran Dell scintille - Bureau Exploitation', demandeur_nom: 'Amine El Amrani',
            technicien_nom: this.currentUser?.nom_complet || 'Technicien',
            priorite: 'MOYEN', statut: 'EN_ATTENTE', categorie: 'Matériel',
            date_creation: new Date(Date.now() - 3600000 * 5).toISOString(),
            date_resolution: '', marque: 'Dell', modele: 'U2722D',
            localisation: 'Bureau Exploitation', diagnostic: '', solution: '', commentaire: '',
            description: 'L\'affichage saute toutes les 5 secondes, rendant le travail impossible.'
          },
          {
            id: 5, titre: 'Imprimante LaserJet hors ligne', demandeur_nom: 'Fatima Zahra',
            technicien_nom: this.currentUser?.nom_complet || 'Technicien',
            priorite: 'MOYEN', statut: 'EN_COURS', categorie: 'Périphérique',
            date_creation: new Date(Date.now() - 3600000 * 8).toISOString(),
            date_resolution: '', marque: 'HP', modele: 'LaserJet Pro M404n',
            localisation: 'Secrétariat', diagnostic: 'File d\'impression bloquée', solution: '', commentaire: '',
            description: 'L\'imprimante réseau apparaît hors ligne pour tous les utilisateurs du service.'
          },
          {
            id: 6, titre: 'VPN OCP - Connexion impossible', demandeur_nom: 'Karim Idrissi',
            technicien_nom: this.currentUser?.nom_complet || 'Technicien',
            priorite: 'MOYEN', statut: 'FERME', categorie: 'Réseau',
            date_creation: new Date(Date.now() - 86400000 * 3).toISOString(),
            date_resolution: new Date(Date.now() - 86400000 * 2).toISOString(),
            marque: '', modele: '', localisation: 'Télétravail',
            diagnostic: 'Certificat FortiClient expiré', solution: 'Renouvellement du certificat VPN et reconfiguration', commentaire: 'Résolu avec succès',
            description: 'Erreur TLS lors de la connexion à distance via FortiClient.'
          }
        ];
        this.padTicketsTo100();
        this.filterTickets();
        this.calcStats();
        this.showToastMessage('Mode hors ligne - données de démonstration', 'info');
      }
    });
  }

  padTicketsTo100() {
    if (this.myTickets.length < 100) {
      const currentCount = this.myTickets.length;
      const needed = 100 - currentCount;
      const categories = ['Réseau', 'Matériel', 'Logiciel', 'Sécurité/Accès', 'Serveur', 'Périphérique'];
      const priorites = ['CRITIQUE', 'MOYEN', 'FAIBLE'];
      const statuts = ['EN_COURS', 'RESOLU', 'ASSIGNEE', 'EN_ATTENTE', 'FERME'];
      const marques = ['Dell', 'HP', 'Cisco', 'Lenovo', ''];
      const modeles = ['Latitude 5420', 'ProBook', 'Catalyst', 'ThinkPad', ''];
      const localisations = ['Bureaux admin', 'Salle Serveurs B', 'Service RH', 'Exploitation', 'Télétravail'];
      const descriptions = [
        'Problème de connexion intermittente au réseau local.',
        'Écran noir après mise à jour système.',
        'Lenteur générale du poste de travail.',
        'Demande d\'installation de logiciel spécifique.',
        'Accès au dossier partagé réseau refusé.',
        'Imprimante de service ne répond plus.'
      ];
      for (let i = 0; i < needed; i++) {
        const id = 100 + i;
        const prio = priorites[Math.floor(Math.random() * priorites.length)];
        const stat = statuts[Math.floor(Math.random() * statuts.length)];
        const cat = categories[Math.floor(Math.random() * categories.length)];
        const desc = descriptions[Math.floor(Math.random() * descriptions.length)];
        this.myTickets.push({
          id: id,
          titre: `Incident #${id} - ${cat}`,
          description: desc,
          demandeur_nom: `Utilisateur ${id}`,
          technicien_nom: this.currentUser?.nom_complet || 'Technicien',
          priorite: prio,
          statut: stat,
          categorie: cat,
          date_creation: new Date(Date.now() - Math.random() * 10 * 86400000).toISOString(),
          date_resolution: stat === 'RESOLU' || stat === 'FERME' ? new Date().toISOString() : '',
          marque: marques[Math.floor(Math.random() * marques.length)],
          modele: modeles[Math.floor(Math.random() * modeles.length)],
          localisation: localisations[Math.floor(Math.random() * localisations.length)],
          diagnostic: '',
          solution: '',
          commentaire: ''
        });
      }
    }
  }

  loadNotifications() {
    const userId = this.currentUser?.id || 2;
    this.http.get<Notification[]>(`${this.api}/technician.php?action=notifications&user_id=${userId}`).subscribe({
      next: (data) => {
        this.notifications = data;
        this.unreadCount = data.filter(n => n.lu === 0).length;
      },
      error: () => { }
    });
  }

  loadTicketComments(ticketId: number) {
    this.http.get<Comment[]>(`${this.api}/technician.php?action=comments&incident_id=${ticketId}`).subscribe({
      next: (data) => this.ticketComments = data,
      error: () => {
        this.ticketComments = [
          { id: 1, incident_id: ticketId, user_id: 2, contenu: 'Prise en charge du ticket. Première analyse effectuée — le problème semble lié à la configuration réseau/matériel.', type: 'commentaire', date_creation: new Date(Date.now() - 3600000 * 5).toISOString(), auteur_nom: this.currentUser?.nom_complet || 'Technicien' },
          { id: 2, incident_id: ticketId, user_id: 3, contenu: 'Merci de traiter ce problème en priorité, cela impacte plusieurs utilisateurs du service.', type: 'commentaire', date_creation: new Date(Date.now() - 3600000 * 3).toISOString(), auteur_nom: 'Achraf El Mimouni' },
          { id: 3, incident_id: ticketId, user_id: 2, contenu: '📋 Rapport d\'intervention :\n\n• Problème constaté : Dysfonctionnement intermittent\n• Actions effectuées : Vérification câblage + test connectivité\n• Résultat : En attente de pièce de rechange', type: 'rapport', date_creation: new Date(Date.now() - 3600000).toISOString(), auteur_nom: this.currentUser?.nom_complet || 'Technicien' }
        ];
      }
    });
  }

  loadTicketHistory(ticketId: number) {
    this.http.get<HistoryEntry[]>(`${this.api}/technician.php?action=history&incident_id=${ticketId}`).subscribe({
      next: (data) => this.ticketHistory = data,
      error: () => {
        this.ticketHistory = [
          { id: 1, incident_id: ticketId, action: 'Création du ticket', ancien_statut: '', nouveau_statut: 'EN_ATTENTE', details: 'Ticket créé automatiquement par le système suite à la demande du collaborateur', date_action: new Date(Date.now() - 86400000 * 3).toISOString(), auteur_nom: 'Système OCP' },
          { id: 2, incident_id: ticketId, action: 'Assignation', ancien_statut: 'EN_ATTENTE', nouveau_statut: 'ASSIGNEE', details: 'Ticket assigné au technicien de garde selon la catégorie', date_action: new Date(Date.now() - 86400000 * 2).toISOString(), auteur_nom: 'Admin Système' },
          { id: 3, incident_id: ticketId, action: 'Changement de statut', ancien_statut: 'ASSIGNEE', nouveau_statut: 'EN_COURS', details: 'Prise en charge effective — diagnostic en cours', date_action: new Date(Date.now() - 86400000).toISOString(), auteur_nom: this.currentUser?.nom_complet || 'Technicien' },
          { id: 4, incident_id: ticketId, action: 'Commentaire ajouté', ancien_statut: '', nouveau_statut: '', details: 'Rapport d\'intervention technique ajouté au dossier', date_action: new Date(Date.now() - 3600000 * 2).toISOString(), auteur_nom: this.currentUser?.nom_complet || 'Technicien' }
        ];
      }
    });
  }

  loadGlobalHistory() {
    const userId = this.currentUser?.id || 2;
    this.http.get<HistoryEntry[]>(`${this.api}/technician.php?action=my_history&user_id=${userId}`).subscribe({
      next: (data) => this.globalHistory = data,
      error: () => this.globalHistory = []
    });
  }

  // ─── STATS ────────────────────────────────────────────────────────
  calcStats() {
    this.stats.total = this.myTickets.length;
    this.stats.enCours = this.myTickets.filter(t => t.statut === 'EN_COURS').length;
    this.stats.resolus = this.myTickets.filter(t => t.statut === 'RESOLU').length;
    this.stats.assignees = this.myTickets.filter(t => t.statut === 'ASSIGNEE' || t.statut === 'EN_ATTENTE').length;
    this.stats.fermes = this.myTickets.filter(t => t.statut === 'FERME').length;
    this.stats.critiques = this.myTickets.filter(t => t.priorite === 'CRITIQUE').length;
  }

  // ─── FILTERING ────────────────────────────────────────────────────
  filterTickets() {
    this.filteredTickets = this.myTickets.filter(t => {
      const matchSearch = !this.searchTerm ||
        t.titre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        t.demandeur_nom?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        t.id.toString().includes(this.searchTerm);
      const matchStatut = !this.filterStatut || t.statut === this.filterStatut;
      const matchPriorite = !this.filterPriorite || t.priorite === this.filterPriorite;
      return matchSearch && matchStatut && matchPriorite;
    });
  }

  // ─── TICKET DETAIL ────────────────────────────────────────────────
  openTicketDetail(ticket: Ticket) {
    this.selectedTicket = { ...ticket };
    this.detailTab = 'info';
    this.resolution = {
      diagnostic: ticket.diagnostic || '',
      solution: ticket.solution || '',
      commentaire: ticket.commentaire || ''
    };
    this.newComment = '';
    this.commentType = 'commentaire';
    this.showDetailModal = true;

    this.loadTicketComments(ticket.id);
    this.loadTicketHistory(ticket.id);
  }

  closeDetail() {
    this.showDetailModal = false;
    this.selectedTicket = null;
  }

  switchTab(tab: 'info' | 'comments' | 'history' | 'resolution') {
    this.detailTab = tab;
  }

  // ─── STATUS UPDATE ────────────────────────────────────────────────
  openStatusModal(ticket: Ticket) {
    this.selectedTicket = { ...ticket };
    this.newStatus = ticket.statut;
    this.statusNote = '';
    this.showStatusModal = true;
  }

  updateStatus() {
    if (!this.selectedTicket || !this.newStatus) return;
    this.isLoading = true;

    const payload: any = {
      statut: this.newStatus,
      user_id: this.currentUser?.id || 2,
      details: this.statusNote || `Statut modifié vers ${this.newStatus}`
    };

    this.http.put(`${this.api}/technician.php?action=update_status&id=${this.selectedTicket.id}`, payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.showStatusModal = false;
        this.loadTickets();
        this.showToastMessage(`Statut mis à jour vers ${this.getStatutLabel(this.newStatus)}`, 'success');
      },
      error: () => {
        this.isLoading = false;
        const idx = this.myTickets.findIndex(t => t.id === this.selectedTicket!.id);
        if (idx !== -1) {
          this.myTickets[idx].statut = this.newStatus;
          this.filterTickets();
          this.calcStats();
        }
        this.showStatusModal = false;
        this.showToastMessage(`Statut mis à jour localement`, 'info');
      }
    });
  }

  quickStatusChange(ticket: Ticket, newStatut: string) {
    const payload: any = {
      statut: newStatut,
      user_id: this.currentUser?.id || 2,
      details: `Changement rapide vers ${newStatut}`
    };

    this.http.put(`${this.api}/technician.php?action=update_status&id=${ticket.id}`, payload).subscribe({
      next: () => {
        this.loadTickets();
        this.showToastMessage(`Ticket #${ticket.id} → ${this.getStatutLabel(newStatut)}`, 'success');
      },
      error: () => {
        const idx = this.myTickets.findIndex(t => t.id === ticket.id);
        if (idx !== -1) {
          this.myTickets[idx].statut = newStatut;
          this.filterTickets();
          this.calcStats();
        }
        this.showToastMessage(`Mis à jour localement`, 'info');
      }
    });
  }

  // ─── RESOLUTION ───────────────────────────────────────────────────
  saveResolution(statut: string) {
    if (!this.selectedTicket) return;
    this.isLoading = true;

    const payload: any = {
      ...this.resolution,
      statut,
      user_id: this.currentUser?.id || 2,
      details: `Intervention: ${this.resolution.diagnostic} → ${this.resolution.solution}`
    };

    this.http.put(`${this.api}/technician.php?action=update_status&id=${this.selectedTicket.id}`, payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.loadTickets();
        this.showDetailModal = false;
        this.showToastMessage(`Intervention sauvegardée — Ticket #${this.selectedTicket!.id}`, 'success');
      },
      error: () => {
        this.isLoading = false;
        const idx = this.myTickets.findIndex(t => t.id === this.selectedTicket!.id);
        if (idx !== -1) {
          this.myTickets[idx] = { ...this.myTickets[idx], ...payload };
          this.filterTickets();
          this.calcStats();
        }
        this.showDetailModal = false;
        this.showToastMessage(`Sauvegardé localement`, 'info');
      }
    });
  }

  // ─── COMMENTS ─────────────────────────────────────────────────────
  addComment() {
    if (!this.newComment.trim() || !this.selectedTicket) return;

    const payload = {
      incident_id: this.selectedTicket.id,
      user_id: this.currentUser?.id || 2,
      contenu: this.newComment,
      type: this.commentType
    };

    this.http.post(`${this.api}/technician.php?action=comment`, payload).subscribe({
      next: () => {
        this.loadTicketComments(this.selectedTicket!.id);
        this.loadTicketHistory(this.selectedTicket!.id);
        this.newComment = '';
        this.showToastMessage(
          this.commentType === 'rapport' ? 'Rapport ajouté' : 'Commentaire ajouté',
          'success'
        );
      },
      error: () => {
        this.showToastMessage('Erreur lors de l\'ajout', 'error');
      }
    });
  }

  // ─── NOTIFICATIONS ────────────────────────────────────────────────
  toggleNotifPanel() {
    this.showNotifPanel = !this.showNotifPanel;
  }

  markAsRead(notif: Notification) {
    this.http.post(`${this.api}/technician.php?action=mark_read`, { id: notif.id }).subscribe({
      next: () => {
        notif.lu = 1;
        this.unreadCount = this.notifications.filter(n => n.lu === 0).length;
      }
    });
  }

  markAllRead() {
    const userId = this.currentUser?.id || 2;
    this.http.post(`${this.api}/technician.php?action=mark_all_read`, { user_id: userId }).subscribe({
      next: () => {
        this.notifications.forEach(n => n.lu = 1);
        this.unreadCount = 0;
      }
    });
  }

  // ─── NAVIGATION ───────────────────────────────────────────────────
  navigateTo(view: 'dashboard' | 'tickets' | 'notifications') {
    this.activeView = view;
    if (view === 'notifications') this.loadNotifications();
  }

  // ─── KANBAN HELPERS ───────────────────────────────────────────────
  kanbanColumns = [
    { key: 'EN_ATTENTE', label: 'En attente', colorClass: 'col-waiting' },
    { key: 'ASSIGNEE',   label: 'Assigné',    colorClass: 'col-assigned' },
    { key: 'EN_COURS',   label: 'En cours',   colorClass: 'col-progress' },
    { key: 'RESOLU',     label: 'Résolu',     colorClass: 'col-resolved' },
    { key: 'FERME',      label: 'Fermé',      colorClass: 'col-closed'   },
  ];

  getKanbanColumn(key: string): Ticket[] {
    return this.filteredTickets.filter(t => t.statut === key);
  }

  // ─── HELPERS ──────────────────────────────────────────────────────
  getStatutLabel(s: string): string {
    const labels: any = {
      'EN_ATTENTE': 'En attente', 'EN_COURS': 'En cours', 'RESOLU': 'Résolu',
      'FERME': 'Fermé', 'ASSIGNEE': 'Assigné'
    };
    return labels[s] || s;
  }

  getStatutIcon(s: string): string {
    const icons: any = {
      'EN_ATTENTE': 'fa-hourglass-half', 'EN_COURS': 'fa-spinner',
      'RESOLU': 'fa-check-circle', 'FERME': 'fa-lock', 'ASSIGNEE': 'fa-user-check'
    };
    return icons[s] || 'fa-circle';
  }

  getPrioriteClass(p: string): string {
    return { 'CRITIQUE': 'priority-critical', 'MOYEN': 'priority-medium', 'FAIBLE': 'priority-low' }[p] || '';
  }

  getStatutClass(s: string): string {
    return {
      'EN_COURS': 'status-progress', 'RESOLU': 'status-resolved',
      'EN_ATTENTE': 'status-waiting', 'ASSIGNEE': 'status-assigned', 'FERME': 'status-closed'
    }[s] || '';
  }

  getTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'À l\'instant';
    if (mins < 60) return `Il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    const days = Math.floor(hours / 24);
    return `Il y a ${days}j`;
  }

  getSolutions(categorie: string): string[] {
    const solutions: any = {
      'Serveur': ['Redémarrer le service', 'Vérifier les logs serveur', 'Contrôler l\'espace disque', 'Vérifier la RAM/CPU'],
      'Réseau': ['Vérifier les câbles', 'Redémarrer le routeur/switch', 'Vérifier la config IP', 'Tester la connectivité'],
      'Matériel': ['Redémarrer le PC', 'Vérifier les connexions', 'Tester avec autre matériel', 'Mettre à jour les drivers'],
      'Logiciel': ['Redémarrer l\'application', 'Mettre à jour', 'Réinstaller', 'Vérifier la licence'],
      'Sécurité/Accès': ['Réinitialiser le mot de passe', 'Vérifier les droits', 'Vérifier l\'AD', 'Contacter l\'admin'],
      'Périphérique': ['Vérifier la connexion', 'Redémarrer', 'Réinstaller les drivers', 'Vérifier les cartouches'],
    };
    return solutions[categorie] || ['Analyser le problème', 'Documenter la solution', 'Escalader si nécessaire'];
  }

  showToastMessage(message: string, type: 'success' | 'error' | 'info') {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 4000);
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('user');
      window.location.href = '/connexion';
    }
  }

  trackById(index: number, item: any): number {
    return item.id;
  }
}