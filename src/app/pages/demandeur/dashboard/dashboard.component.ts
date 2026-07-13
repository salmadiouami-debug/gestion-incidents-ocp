import { Component, OnInit, PLATFORM_ID, Inject, ViewChild, ElementRef, AfterViewChecked, Pipe, PipeTransform } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../../services/incident.service';
import { timeout, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Pipe({
    name: 'safeHtml',
    standalone: true
})
export class SafeHtmlPipe implements PipeTransform {
    constructor(private sanitizer: DomSanitizer) { }
    transform(value: string): SafeHtml {
        if (!value) return '';

        // Convert newlines to breaks
        let formatted = value.replace(/\n/g, '<br>');

        // Convert bold markdown to styled components
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, (match, content) => {
            const upperContent = content.toUpperCase().trim();

            // Priorities
            if (upperContent === 'CRITIQUE') {
                return `<span class="chat-badge chat-badge-red">${content}</span>`;
            }
            if (upperContent === 'MOYEN') {
                return `<span class="chat-badge chat-badge-purple">${content}</span>`; // Violet
            }
            if (upperContent === 'FAIBLE') {
                return `<span class="chat-badge chat-badge-blue">${content}</span>`; // Bleu
            }

            // Statuses
            if (upperContent === 'RESOLU' || upperContent === 'RÉSOLU') {
                return `<span class="chat-badge chat-badge-green">Résolu</span>`;
            }
            if (upperContent === 'EN_COURS' || upperContent === 'EN COURS') {
                return `<span class="chat-badge chat-badge-blue">En cours</span>`;
            }
            if (upperContent === 'EN_ATTENTE' || upperContent === 'EN ATTENTE') {
                return `<span class="chat-badge chat-badge-purple">En attente</span>`;
            }

            // If it is a header or title
            if (content.toLowerCase().includes('analyse de votre demande') ||
                content.toLowerCase().includes('résultat trouvé') ||
                content.toLowerCase().includes('analyse automatique')) {
                return `<span class="chat-title chat-color-black">${content}</span>`; // Noir
            }

            // Default bold
            return `<strong class="chat-color-black">${content}</strong>`; // Noir
        });

        // Colorize specific keywords inside the text (even if not bolded)
        formatted = formatted
            .replace(/\b(VPN)\b/gi, '<span class="chat-color-purple">$1</span>') // Violet
            .replace(/\b(Serveur|Serveurs)\b/gi, '<span class="chat-color-blue">$1</span>') // Bleu
            .replace(/\b(PC|Ordinateur|Ordinateurs|Matériel)\b/gi, '<span class="chat-color-black">$1</span>') // Noir
            .replace(/\b(Routeur|Routeurs|Réseau)\b/gi, '<span class="chat-color-blue">$1</span>') // Bleu
            .replace(/\b(Imprimante|Imprimantes|Périphérique)\b/gi, '<span class="chat-color-purple">$1</span>'); // Violet

        return this.sanitizer.bypassSecurityTrustHtml(formatted);
    }
}

@Component({
    selector: 'app-dem-dashboard',
    standalone: true,
    imports: [CommonModule, HttpClientModule, FormsModule, SafeHtmlPipe],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, AfterViewChecked {
    @ViewChild('chatBodyContainer') private chatBodyContainer!: ElementRef;

    private api = 'http://localhost/ocp-backend';
    currentUser: any = null;
    currentTime = new Date();
    activeMenu = 'dashboard';

    myIncidents: any[] = [];
    filteredIncidents: any[] = [];
    searchTerm = '';
    filterStatut = '';
    showNewModal = false;
    isLoading = false;
    aiSuggestion: any = null;

    stats = { total: 0, enCours: 0, resolus: 0, enAttente: 0 };
    deviceStats = { serveur: 0, pc: 0, vpn: 0, routeur: 0, imprimante: 0 };
    mockIncidents: any[] = [];

    // Statistics chart data
    categoryStats: { name: string; count: number; percent: number; color: string }[] = [];
    monthlyStats: { month: string; count: number; max: number }[] = [];
    resolutionRate = 0;
    avgResolutionDays = 0;

    newIncident = {
        titre: '', description: '', priorite: 'FAIBLE',
        type: 'Incident', categorie: '', equipement_id: null
    };

    sidebarMenus = [
        {
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
            label: 'Tableau de bord',
            key: 'dashboard'
        },
        {
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>`,
            label: 'Mes Incidents',
            key: 'incidents'
        },
        {
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="16"/><line x1="8" x2="16" y1="12" y2="12"/></svg>`,
            label: 'Nouvel Incident',
            key: 'new'
        },
        {
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`,
            label: 'Chatbot & IA',
            key: 'chatbot'
        },
    ];

    selectedFiles: { name: string; type: string; data: string }[] = [];
    selectedIncident: any = null;

    // Chatbot state properties
    chatMessages: {
        sender: 'user' | 'assistant';
        text: string;
        timestamp: Date;
        choices?: string[];
        attachments?: { name: string; type: string; data: string }[];
    }[] = [];
    chatbotState: 'WELCOME' | 'ANALYSIS' | 'SELF_HELP' | 'CREATE_TICKET_CONFIRM' | 'SUCCESS' = 'WELCOME';
    chatUserInput: string = '';
    chatbotData: any = { titre: '', description: '', priorite: 'FAIBLE', categorie: 'Général', type: 'Incident', pieces_jointes: [] };
    isChatbotTyping: boolean = false;
    shouldScrollChat = false;

    constructor(
        @Inject(PLATFORM_ID) private platformId: Object,
        private http: HttpClient,
        private incidentService: IncidentService
    ) { }

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            const user = localStorage.getItem('user');
            if (user) this.currentUser = JSON.parse(user);
            setInterval(() => this.currentTime = new Date(), 1000);
            this.loadMyIncidents();
        }
    }

    ngAfterViewChecked() {
        if (this.shouldScrollChat) {
            this.scrollToChatBottom();
            this.shouldScrollChat = false;
        }
    }

    loadMyIncidents() {
        const userId = this.currentUser?.id || 4;
        this.http.get<any[]>(`${this.api}/incidents.php?role=demandeur&user_id=${userId}`).subscribe({
            next: (data) => {
                this.myIncidents = data;
                this.ensureMinIncidents();
                this.filteredIncidents = this.myIncidents;
                this.calcStats();
            },
            error: () => {
                this.myIncidents = [
                    { id: 3, titre: 'PC ne démarre pas', priorite: 'FAIBLE', statut: 'EN_ATTENTE', categorie: 'Matériel', date_creation: '2026-05-28', technicien_nom: null, solution: null },
                    { id: 5, titre: 'Mot de passe oublié', priorite: 'FAIBLE', statut: 'RESOLU', categorie: 'Accès', date_creation: '2026-05-27', technicien_nom: 'Charifa Essmahi', solution: 'Réinitialisation effectuée' },
                ];
                this.ensureMinIncidents();
                this.filteredIncidents = this.myIncidents;
                this.calcStats();
            }
        });
    }

    ensureMinIncidents(min: number = 120) {
        if (this.mockIncidents.length === 0) {
            const current = this.myIncidents.length;
            if (current < min) {
                const categories = ['Serveur', 'PC', 'VPN', 'Routeur', 'Imprimante'];
                const priorities = ['FAIBLE', 'MOYEN', 'CRITIQUE'];
                const statuses = ['EN_ATTENTE', 'EN_COURS', 'RESOLU', 'FERME'];

                const incidentTemplates: Record<string, { titles: string[]; techniciens: string[]; solutions: string[] }> = {
                    'Serveur': {
                        titles: [
                            'Panne du serveur de base de données LDAP',
                            'Surcharge CPU critique sur le serveur d\'application',
                            'Espace disque saturé sur le serveur de fichiers',
                            'Erreur lors de la réplication du serveur Active Directory',
                            'Certificat SSL expiré sur le serveur Web IIS',
                            'Redémarrage inattendu du serveur de messagerie'
                        ],
                        techniciens: ['Youssef Alami', 'Sara Bennani', 'Ahmed Tazi'],
                        solutions: ['Augmentation de la mémoire virtuelle et redémarrage du service', 'Nettoyage des fichiers temporaires et extension de partition', 'Mise à jour et réinstallation du certificat de sécurité']
                    },
                    'PC': {
                        titles: [
                            'Écran noir persistant sur le PC de bureau',
                            'Lenteur anormale lors de l\'ouverture de session Windows',
                            'Ordinateur portable ne s\'allume plus du tout',
                            'Problème de clavier et de souris USB non détectés',
                            'Bruit anormal du ventilateur de l\'unité centrale',
                            'Écran externe scintille lors de la connexion'
                        ],
                        techniciens: ['Charifa Essmahi', 'Amine Kdiri', 'Karim Rachidi'],
                        solutions: ['Remplacement du bloc d\'alimentation défectueux', 'Changement du disque dur par un SSD 500Go', 'Mise à jour du BIOS et des pilotes graphiques']
                    },
                    'VPN': {
                        titles: [
                            'Échec d\'authentification sur le VPN OCP',
                            'Déconnexions intempestives du client VPN Cisco',
                            'Accès bloqué aux dossiers partagés en mode VPN',
                            'Message d\'erreur "Passerelle VPN injoignable"',
                            'Problème de jeton MFA pour l\'accès VPN à distance'
                        ],
                        techniciens: ['Youssef Alami', 'Ahmed Tazi', 'Sara Bennani'],
                        solutions: ['Réinitialisation du compte Active Directory', 'Mise à jour de la configuration de sécurité du pare-feu', 'Régénération du jeton OTP sur le mobile']
                    },
                    'Routeur': {
                        titles: [
                            'Coupures intermittentes du routeur Wifi local',
                            'Voyant rouge allumé sur le routeur d\'accès fibre',
                            'Saturation du routeur principal due à des téléchargements',
                            'Erreur d\'adressage IP DHCP distribué par le routeur',
                            'Chute importante de débit sur la ligne internet'
                        ],
                        techniciens: ['Ahmed Tazi', 'Sara Bennani', 'Youssef Alami'],
                        solutions: ['Redémarrage et mise à jour du firmware du routeur', 'Remplacement de la jarretière optique endommagée', 'Application de règles de QoS pour limiter la bande passante']
                    },
                    'Imprimante': {
                        titles: [
                            'Bourrage papier récurrent dans le bac 2',
                            'Impression impossible depuis les postes clients',
                            'Qualité d\'impression dégradée (traces blanches)',
                            'Imprimante multifonction hors ligne sur le réseau',
                            'Erreur système sur l\'écran de l\'imprimante couleur'
                        ],
                        techniciens: ['Karim Rachidi', 'Amine Kdiri', 'Charifa Essmahi'],
                        solutions: ['Nettoyage et remplacement des galets d\'entraînement', 'Redémarrage du spooler d\'impression réseau', 'Remplacement de l\'unité de fusion et du toner']
                    }
                };

                const now = new Date();

                for (let i = current; i < min; i++) {
                    const cat = categories[i % categories.length];
                    const template = incidentTemplates[cat];

                    const titre = template.titles[Math.floor(Math.random() * template.titles.length)] + ` #${i + 1}`;
                    const priorite = priorities[Math.floor(Math.random() * priorities.length)];
                    const statut = statuses[Math.floor(Math.random() * statuses.length)];

                    let technicien_nom: string | null = null;
                    let solution: string | null = null;

                    if (statut === 'RESOLU' || statut === 'FERME') {
                        technicien_nom = template.techniciens[Math.floor(Math.random() * template.techniciens.length)];
                        solution = template.solutions[Math.floor(Math.random() * template.solutions.length)];
                    } else if (statut === 'EN_COURS') {
                        technicien_nom = template.techniciens[Math.floor(Math.random() * template.techniciens.length)];
                    }

                    const dateOffset = Math.floor(Math.random() * 60);
                    const incDate = new Date();
                    incDate.setDate(now.getDate() - dateOffset);

                    this.mockIncidents.push({
                        id: 1000 + i,
                        titre: titre,
                        priorite: priorite,
                        statut: statut,
                        categorie: cat,
                        date_creation: incDate.toISOString().split('T')[0],
                        technicien_nom: technicien_nom,
                        solution: solution,
                        description: `Description générée automatiquement pour l'incident #${i + 1} lié au service ${cat}.`
                    });
                }
            }
        }

        // Append the pre-generated mock incidents to the real loaded incidents
        this.myIncidents = [...this.myIncidents, ...this.mockIncidents];
    }

    calcStats() {
        this.stats.total = this.myIncidents.length;
        this.stats.enCours = this.myIncidents.filter(i => i.statut === 'EN_COURS').length;
        this.stats.resolus = this.myIncidents.filter(i => i.statut === 'RESOLU').length;
        this.stats.enAttente = this.myIncidents.filter(i => i.statut === 'EN_ATTENTE').length;

        // Calculate device statistics
        this.deviceStats = {
            serveur: this.myIncidents.filter(i => i.categorie === 'Serveur' || i.titre?.toLowerCase().includes('serveur')).length,
            pc: this.myIncidents.filter(i => i.categorie === 'PC' || i.categorie === 'Matériel' || i.titre?.toLowerCase().includes('pc') || i.titre?.toLowerCase().includes('ordinateur')).length,
            vpn: this.myIncidents.filter(i => i.categorie === 'VPN' || i.titre?.toLowerCase().includes('vpn')).length,
            routeur: this.myIncidents.filter(i => i.categorie === 'Routeur' || i.titre?.toLowerCase().includes('routeur')).length,
            imprimante: this.myIncidents.filter(i => i.categorie === 'Imprimante' || i.categorie === 'Périphérique' || i.titre?.toLowerCase().includes('imprimante')).length
        };

        // Resolution rate
        this.resolutionRate = this.stats.total > 0
            ? Math.round((this.stats.resolus / this.stats.total) * 100) : 0;

        // Category breakdown
        const catColors: Record<string, string> = {
            'Réseau': '#3b82f6', 'Matériel': '#f97316', 'Logiciel': '#8b5cf6',
            'Sécurité/Accès': '#ef4444', 'Serveur': '#0ea5e9', 'Périphérique': '#f59e0b',
            'Général': '#64748b', 'Accès': '#10b981'
        };
        const catMap: Record<string, number> = {};
        this.myIncidents.forEach(i => {
            const cat = i.categorie || 'Général';
            catMap[cat] = (catMap[cat] || 0) + 1;
        });
        const total = this.stats.total || 1;
        this.categoryStats = Object.entries(catMap)
            .map(([name, count]) => ({
                name, count,
                percent: Math.round((count / total) * 100),
                color: catColors[name] || '#059669'
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        // Monthly trend (last 6 months)
        const now = new Date();
        const months: { month: string; count: number }[] = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({
                month: d.toLocaleDateString('fr-FR', { month: 'short' }),
                count: this.myIncidents.filter(inc => {
                    const incDate = new Date(inc.date_creation);
                    return incDate.getMonth() === d.getMonth() && incDate.getFullYear() === d.getFullYear();
                }).length
            });
        }
        const maxCount = Math.max(...months.map(m => m.count), 1);
        this.monthlyStats = months.map(m => ({ ...m, max: maxCount }));

        // Avg resolution days
        const resolved = this.myIncidents.filter(i => i.statut === 'RESOLU' && i.date_creation);
        if (resolved.length > 0) {
            const totalDays = resolved.reduce((sum, i) => {
                const created = new Date(i.date_creation);
                const now2 = new Date();
                return sum + Math.round((now2.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
            }, 0);
            this.avgResolutionDays = Math.round(totalDays / resolved.length);
        } else {
            this.avgResolutionDays = 0;
        }
    }

    filterIncidents() {
        this.filteredIncidents = this.myIncidents.filter(i => {
            const matchSearch = !this.searchTerm ||
                i.titre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                (i.id && `#${i.id}` === this.searchTerm.trim()) ||
                (i.description && i.description.toLowerCase().includes(this.searchTerm.toLowerCase()));
            const matchStatut = !this.filterStatut || i.statut === this.filterStatut;
            return matchSearch && matchStatut;
        });
    }

    classifierAuto() {
        if (!this.newIncident.titre && !this.newIncident.description) return;
        const text = (this.newIncident.titre + ' ' + this.newIncident.description).toLowerCase();
        let priorite = 'FAIBLE';
        let categorie = 'Général';
        let solutions: string[] = [];

        if (text.includes('serveur') || text.includes('réseau') || text.includes('firewall') || text.includes('urgent') || text.includes('critique')) {
            priorite = 'CRITIQUE';
        } else if (text.includes('lent') || text.includes('problème') || text.includes('erreur') || text.includes('bug')) {
            priorite = 'MOYEN';
        }

        if (text.includes('réseau') || text.includes('internet') || text.includes('wifi')) {
            categorie = 'Réseau'; solutions = ['Vérifier les câbles', 'Redémarrer le routeur', 'Contacter le support réseau'];
        } else if (text.includes('serveur')) {
            categorie = 'Serveur'; solutions = ['Redémarrer le service', 'Vérifier les logs', 'Contacter l\'admin'];
        } else if (text.includes('pc') || text.includes('ordinateur') || text.includes('écran')) {
            categorie = 'Matériel'; solutions = ['Redémarrer le PC', 'Vérifier les connexions', 'Appeler le technicien'];
        } else if (text.includes('mot de passe') || text.includes('accès') || text.includes('compte')) {
            categorie = 'Sécurité/Accès'; solutions = ['Contacter l\'administrateur', 'Utiliser la procédure de reset', 'Vérifier votre email'];
        } else if (text.includes('imprimante') || text.includes('impression')) {
            categorie = 'Périphérique'; solutions = ['Vérifier la connexion USB', 'Redémarrer l\'imprimante', 'Appeler le support'];
        } else if (text.includes('logiciel') || text.includes('application')) {
            categorie = 'Logiciel'; solutions = ['Redémarrer l\'application', 'Mettre à jour', 'Contacter le support'];
        }

        this.newIncident.priorite = priorite;
        this.newIncident.categorie = categorie;
        this.aiSuggestion = { priorite, categorie, solutions, confidence: priorite === 'CRITIQUE' ? 95 : priorite === 'MOYEN' ? 78 : 65 };
    }

    onMenuClick(key: string) {
        if (key === 'new') {
            this.showNewModal = true;
        } else {
            this.activeMenu = key;
            if (key === 'chatbot' && this.chatMessages.length === 0) {
                this.initializeChatbot();
            }
        }
    }

    onFileSelected(event: any) {
        const files = event.target.files;
        if (files) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const reader = new FileReader();
                reader.onload = (e: any) => {
                    this.selectedFiles.push({
                        name: file.name,
                        type: file.type,
                        data: e.target.result
                    });
                };
                reader.readAsDataURL(file);
            }
        }
    }

    removeSelectedFile(index: number) {
        this.selectedFiles.splice(index, 1);
    }

    parseAttachments(jsonStr: string): any[] {
        if (!jsonStr) return [];
        try {
            return JSON.parse(jsonStr);
        } catch (e) {
            return [];
        }
    }

    isImage(type: string): boolean {
        return type ? type.startsWith('image/') : false;
    }

    // Chatbot Methods
    initializeChatbot() {
        this.chatbotState = 'WELCOME';
        this.chatbotData = { titre: '', description: '', priorite: 'FAIBLE', categorie: 'Général', type: 'Incident', pieces_jointes: [] };
        this.chatMessages = [
            {
                sender: 'assistant',
                text: "Bonjour ! Je suis votre Assistant IA OCP.\nComment puis-je vous aider aujourd'hui ? Vous pouvez me poser une question ou décrire un incident pour que je vous aide à le résoudre.",
                timestamp: new Date(),
                choices: ["Signaler un incident", "Problème de mot de passe", "Problème de connexion internet"]
            }
        ];
        this.shouldScrollChat = true;
    }

    sendChatMessage(choiceText?: string) {
        const text = choiceText || this.chatUserInput;
        if (!text.trim()) return;

        this.chatMessages.push({
            sender: 'user',
            text: text,
            timestamp: new Date(),
            attachments: this.chatbotData.pieces_jointes.length > 0 ? [...this.chatbotData.pieces_jointes] : undefined
        });

        if (!choiceText) {
            this.chatUserInput = '';
        }

        this.isChatbotTyping = true;
        this.shouldScrollChat = true;

        setTimeout(() => {
            this.processChatState(text);
        }, 200);
    }

    processChatState(userMessage: string) {
        this.isChatbotTyping = false;

        if (userMessage === "Signaler un incident") {
            this.chatbotState = 'ANALYSIS';
            this.chatMessages.push({
                sender: 'assistant',
                text: "D'accord, je vais vous aider à signaler un incident technique étape par étape.\n\nPouvez-vous me décrire brièvement le problème que vous rencontrez (ex: 'Mon imprimante ne répond plus' ou 'Impossible de me connecter au VPN') ?",
                timestamp: new Date()
            });
            this.shouldScrollChat = true;
            return;
        }

        if (userMessage === "FAQ / Questions fréquentes") {
            this.chatMessages.push({
                sender: 'assistant',
                text: "Voici les questions fréquentes. Sélectionnez-en une ou décrivez votre souci :\n\n• **Problème de compte** : Droits d'accès ou mot de passe verrouillé.\n• **Réseau OCP** : Lenteur ou déconnexion wifi.\n• **Matériel** : PC lent, écran noir ou problème de chargeur.",
                timestamp: new Date(),
                choices: ["Problème de mot de passe", "Problème de connexion internet", "Signaler un incident"]
            });
            this.shouldScrollChat = true;
            return;
        }

        if (userMessage === "Problème de mot de passe") {
            this.chatMessages.push({
                sender: 'assistant',
                text: "Pour un problème de mot de passe OCP :\n1. Essayez d'utiliser le portail de réinitialisation automatique (AD Self Service).\n2. Si votre compte est verrouillé, il se déverrouille automatiquement après 15 minutes.\n3. Si le problème persiste, cliquez sur 'Créer un ticket'.",
                timestamp: new Date(),
                choices: ["Signaler un incident", "Retour au menu"]
            });
            this.shouldScrollChat = true;
            return;
        }

        if (userMessage === "Problème de connexion internet") {
            this.chatMessages.push({
                sender: 'assistant',
                text: "Pour résoudre les soucis de connexion :\n1. Vérifiez si le câble réseau (RJ45) est bien branché.\n2. Désactivez puis réactivez votre carte Wifi.\n3. Si vous êtes sur le réseau invité, reconnectez-vous via le portail captif.\n4. Si cela ne fonctionne pas, cliquez sur 'Créer un ticket'.",
                timestamp: new Date(),
                choices: ["Signaler un incident", "Retour au menu"]
            });
            this.shouldScrollChat = true;
            return;
        }

        if (userMessage === "Retour au menu") {
            this.initializeChatbot();
            return;
        }

        switch (this.chatbotState) {
            case 'WELCOME':
                this.isChatbotTyping = true;
                this.shouldScrollChat = true;

                this.http.get<any>(`${this.api}/rag_search.php`, {
                    params: { q: userMessage }
                }).pipe(
                    timeout(5000),
                    catchError(() => of({ results: [], count: 0 }))
                ).subscribe({
                    next: (ragRes) => {
                        const ragResults = ragRes?.results || [];

                        if (ragResults.length > 0) {
                            this.isChatbotTyping = false;
                            const best = ragResults[0];
                            let reply = `**Résultat trouvé dans notre base de connaissances :**\n\n`;
                            reply += `**${best.subject}**\n\n`;
                            reply += `${best.answer}\n\n`;
                            reply += `*Confiance : ${best.confidence}% • Catégorie : ${best.type || 'N/A'}*`;

                            if (ragResults.length > 1) {
                                reply += `\n\n---\n**Autres résultats similaires :**\n`;
                                ragResults.slice(1, 3).forEach((r: any, i: number) => {
                                    reply += `${i + 2}. **${r.subject}** _(confiance: ${r.confidence}%)_\n`;
                                });
                            }

                            this.chatMessages.push({
                                sender: 'assistant',
                                text: reply,
                                timestamp: new Date(),
                                choices: ["Signaler un incident", "Retour au menu"]
                            });
                            this.shouldScrollChat = true;
                        } else {
                            this.isChatbotTyping = false;
                            const classification = this.incidentService.classifierIncident(userMessage, '');
                            let reply = `**Analyse de votre demande : "${userMessage}"**\n\n`;
                            reply += `Catégorie détectée : **${classification.categorie}**\n`;
                            reply += `Priorité : **${classification.priorite}**\n\n`;

                            if (classification.solutions.length > 0) {
                                reply += `**Voici des solutions recommandées :**\n`;
                                classification.solutions.forEach((sol, i) => {
                                    reply += `${i + 1}. ${sol}\n`;
                                });
                                reply += `\nCes suggestions vous ont-elles aidé ?`;
                            } else {
                                reply += `Je suis disponible pour vous aider à enregistrer un ticket d'incident.`;
                            }

                            this.chatMessages.push({
                                sender: 'assistant',
                                text: reply,
                                timestamp: new Date(),
                                choices: ["Signaler un incident", "Retour au menu"]
                            });
                            this.shouldScrollChat = true;
                        }
                    }
                });
                break;

            case 'ANALYSIS':
                this.chatbotData.titre = userMessage.length > 40 ? userMessage.substring(0, 40) + '...' : userMessage;
                this.chatbotData.description = userMessage;

                const result = this.incidentService.classifierIncident(userMessage, '');
                this.chatbotData.categorie = result.categorie;
                this.chatbotData.priorite = result.priorite;

                this.chatbotState = 'SELF_HELP';

                let msgText = `**Analyse automatique de votre problème** :\n`;
                msgText += `Catégorie : **${result.categorie}**\n`;
                msgText += `Priorité détectée : **${result.priorite}**\n\n`;

                if (result.solutions.length > 0) {
                    msgText += `**Solutions d'auto-dépannage suggérées** :\n`;
                    result.solutions.forEach((sol, i) => {
                        msgText += `${i + 1}. ${sol}\n`;
                    });
                    msgText += `\nEst-ce que ces propositions résolvent votre problème ?`;
                } else {
                    msgText += `Je n'ai pas de solution d'auto-dépannage immédiate pour ce problème.\nSouhaitez-vous créer un ticket de support ?`;
                }

                this.chatMessages.push({
                    sender: 'assistant',
                    text: msgText,
                    timestamp: new Date(),
                    choices: ["Oui, problème résolu !", "Non, créer un ticket"]
                });
                this.shouldScrollChat = true;
                break;

            case 'SELF_HELP':
                if (userMessage === "Oui, problème résolu !") {
                    this.chatMessages.push({
                        sender: 'assistant',
                        text: "Super ! Je suis ravi de savoir que le problème est résolu. N'hésitez pas à revenir si vous rencontrez d'autres difficultés. Bonne journée !",
                        timestamp: new Date(),
                        choices: ["Retour au menu"]
                    });
                    this.shouldScrollChat = true;
                    this.chatbotState = 'WELCOME';
                } else if (userMessage === "Non, créer un ticket") {
                    this.chatbotState = 'CREATE_TICKET_CONFIRM';
                    let confMsg = `D'accord, nous allons enregistrer votre ticket.\n\n`;
                    confMsg += `**Résumé du ticket** :\n`;
                    confMsg += `• **Titre** : ${this.chatbotData.titre}\n`;
                    confMsg += `• **Description** : ${this.chatbotData.description}\n`;
                    confMsg += `• **Catégorie** : ${this.chatbotData.categorie}\n`;
                    confMsg += `• **Gravité** : ${this.chatbotData.priorite}\n\n`;
                    confMsg += `Vous pouvez ajouter des pièces jointes (fichiers/images) ou cliquer sur **Confirmer et Envoyer** ci-dessous pour soumettre le ticket.`;

                    this.chatMessages.push({
                        sender: 'assistant',
                        text: confMsg,
                        timestamp: new Date(),
                        choices: ["Confirmer et Envoyer", "Modifier la description", "Annuler"]
                    });
                    this.shouldScrollChat = true;
                }
                break;

            case 'CREATE_TICKET_CONFIRM':
                if (userMessage === "Confirmer et Envoyer") {
                    this.chatbotCreateTicket();
                } else if (userMessage === "Modifier la description") {
                    this.chatMessages.push({
                        sender: 'assistant',
                        text: "Veuillez saisir la nouvelle description de votre incident :",
                        timestamp: new Date()
                    });
                    this.shouldScrollChat = true;
                } else if (userMessage === "Annuler") {
                    this.initializeChatbot();
                } else {
                    this.chatbotData.description = userMessage;
                    this.chatbotData.titre = userMessage.length > 40 ? userMessage.substring(0, 40) + '...' : userMessage;

                    const res2 = this.incidentService.classifierIncident(userMessage, '');
                    this.chatbotData.categorie = res2.categorie;
                    this.chatbotData.priorite = res2.priorite;

                    let confMsg = `Description mise à jour.\n\n`;
                    confMsg += `**Résumé du ticket** :\n`;
                    confMsg += `• **Titre** : ${this.chatbotData.titre}\n`;
                    confMsg += `• **Description** : ${this.chatbotData.description}\n`;
                    confMsg += `• **Catégorie** : ${this.chatbotData.categorie}\n`;
                    confMsg += `• **Gravité** : ${this.chatbotData.priorite}\n\n`;
                    confMsg += `Souhaitez-vous envoyer le ticket maintenant ?`;

                    this.chatMessages.push({
                        sender: 'assistant',
                        text: confMsg,
                        timestamp: new Date(),
                        choices: ["Confirmer et Envoyer", "Annuler"]
                    });
                    this.shouldScrollChat = true;
                }
                break;
        }
    }

    onChatbotFileSelected(event: any) {
        const files = event.target.files;
        if (files) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const reader = new FileReader();
                reader.onload = (e: any) => {
                    this.chatbotData.pieces_jointes.push({
                        name: file.name,
                        type: file.type,
                        data: e.target.result
                    });
                    this.chatMessages.push({
                        sender: 'assistant',
                        text: `Fichier ajouté : **${file.name}**`,
                        timestamp: new Date()
                    });
                    this.shouldScrollChat = true;
                };
                reader.readAsDataURL(file);
            }
        }
    }

    chatbotCreateTicket() {
        this.isChatbotTyping = true;
        this.shouldScrollChat = true;
        const payload = {
            titre: this.chatbotData.titre,
            description: this.chatbotData.description,
            priorite: this.chatbotData.priorite,
            categorie: this.chatbotData.categorie,
            type: this.chatbotData.type,
            demandeur_id: this.currentUser?.id || 4,
            statut: 'EN_ATTENTE' as const,
            pieces_jointes: this.chatbotData.pieces_jointes.length > 0 ? JSON.stringify(this.chatbotData.pieces_jointes) : null
        };

        this.http.post<any>(`${this.api}/incidents.php`, payload).subscribe({
            next: (res) => {
                this.isChatbotTyping = false;
                const ticketId = res.id || Date.now();
                this.chatbotState = 'SUCCESS';
                this.chatMessages.push({
                    sender: 'assistant',
                    text: `**Félicitations ! Votre ticket a été créé avec succès.**\n\nNuméro du ticket : **#${ticketId}**\nDate : ${new Date().toLocaleDateString()}\nStatut : En Attente\n\nUn technicien OCP vous contactera très rapidement.`,
                    timestamp: new Date(),
                    choices: [`Consulter mon ticket #${ticketId}`, "Retour au menu"]
                });
                this.shouldScrollChat = true;
                this.loadMyIncidents();
                this.chatbotData.pieces_jointes = [];
            },
            error: () => {
                this.isChatbotTyping = false;
                const mockId = Math.floor(Math.random() * 900) + 100;
                this.chatbotState = 'SUCCESS';
                this.myIncidents.unshift({
                    id: mockId,
                    ...payload,
                    date_creation: new Date().toISOString(),
                    technicien_nom: null
                });
                this.filteredIncidents = this.myIncidents;
                this.calcStats();
                this.chatMessages.push({
                    sender: 'assistant',
                    text: `**Félicitations ! Votre ticket a été créé (Mode Déconnecté).**\n\nNuméro du ticket : **#${mockId}**\nDate : ${new Date().toLocaleDateString()}\n\nLe ticket a été sauvegardé localement dans votre historique.`,
                    timestamp: new Date(),
                    choices: [`Consulter mon ticket #${mockId}`, "Retour au menu"]
                });
                this.shouldScrollChat = true;
                this.chatbotData.pieces_jointes = [];
            }
        });
    }

    viewTicket(ticketId: string | number) {
        let cleanId = typeof ticketId === 'string' ? ticketId.replace(/\D/g, '') : ticketId;
        this.searchTerm = `#${cleanId}`;
        this.filterStatut = '';
        this.filterIncidents();
        this.activeMenu = 'incidents';
    }

    submitIncident() {
        if (!this.newIncident.titre) return;
        this.isLoading = true;
        const payload = {
            ...this.newIncident,
            demandeur_id: this.currentUser?.id || 4,
            statut: 'EN_ATTENTE',
            pieces_jointes: this.selectedFiles.length > 0 ? JSON.stringify(this.selectedFiles) : null
        };

        this.http.post(`${this.api}/incidents.php`, payload).subscribe({
            next: () => {
                this.isLoading = false;
                this.showNewModal = false;
                this.resetForm();
                this.loadMyIncidents();
            },
            error: () => {
                this.isLoading = false;
                this.myIncidents.unshift({ id: Date.now(), ...payload, date_creation: new Date().toISOString(), technicien_nom: null });
                this.filteredIncidents = this.myIncidents;
                this.calcStats();
                this.showNewModal = false;
                this.resetForm();
            }
        });
    }

    resetForm() {
        this.newIncident = { titre: '', description: '', priorite: 'FAIBLE', type: 'Incident', categorie: '', equipement_id: null };
        this.aiSuggestion = null;
        this.selectedFiles = [];
    }

    getPrioriteClass(p: string) {
        return { 'CRITIQUE': 'badge-critique', 'MOYEN': 'badge-moyen', 'FAIBLE': 'badge-faible' }[p] || '';
    }

    getStatutClass(s: string) {
        return { 'EN_COURS': 'statut-cours', 'RESOLU': 'statut-resolu', 'EN_ATTENTE': 'statut-attente', 'FERME': 'statut-ferme' }[s] || '';
    }

    getStatutIcon(s: string) {
        return { 'EN_COURS': 'sync', 'RESOLU': 'check', 'EN_ATTENTE': 'clock', 'FERME': 'lock' }[s] || 'help';
    }

    logout() { localStorage.removeItem('user'); window.location.href = '/login'; }

    private scrollToChatBottom() {
        try {
            if (this.chatBodyContainer) {
                const element = this.chatBodyContainer.nativeElement;
                element.scrollTop = element.scrollHeight;
            }
        } catch (err) {
            console.warn('Scroll chat failed:', err);
        }
    }
}