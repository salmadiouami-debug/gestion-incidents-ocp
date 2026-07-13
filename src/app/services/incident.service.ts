// src/app/services/incident.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Incident {
    id?: number;
    titre: string;
    description: string;
    priorite: 'CRITIQUE' | 'MOYEN' | 'FAIBLE';
    statut: 'EN_ATTENTE' | 'EN_COURS' | 'RESOLU' | 'FERME';
    type: 'Incident' | 'Request' | 'Problem' | 'Change';
    categorie: string;
    demandeur_id: number;
    technicien_id?: number;
    equipement_id?: number;
    solution?: string;
    diagnostic?: string;
    date_creation?: string;
    date_resolution?: string;
    pieces_jointes?: string;
}

export interface User {
    id?: number;
    matricule: string;
    nom_complet: string;
    role: 'admin' | 'technicien' | 'demandeur';
    email?: string;
    departement?: string;
}

export interface Equipement {
    id?: number;
    marque: string;
    modele: string;
    numero_serie: string;
    type: string;
    statut: 'Active' | 'Critical' | 'Inactive';
    localisation: string;
    date_achat: string;
    date_garantie: string;
    image?: string;
}

@Injectable({ providedIn: 'root' })
export class IncidentService {
    private api = 'http://localhost/ocp-backend';

    constructor(private http: HttpClient) { }

    // Incidents
    getIncidents(): Observable<any> {
        return this.http.get(`${this.api}/incidents.php`);
    }

    createIncident(data: Incident): Observable<any> {
        return this.http.post(`${this.api}/incidents.php`, data);
    }

    updateIncident(id: number, data: Partial<Incident>): Observable<any> {
        return this.http.put(`${this.api}/incidents.php?id=${id}`, data);
    }

    deleteIncident(id: number): Observable<any> {
        return this.http.delete(`${this.api}/incidents.php?id=${id}`);
    }

    // Equipements
    getEquipements(): Observable<any> {
        return this.http.get(`${this.api}/equipements.php`);
    }

    // CRUD for Equipements
    createEquipement(data: any): Observable<any> {
        return this.http.post(`${this.api}/equipements.php`, data);
    }

    updateEquipement(id: number, data: any): Observable<any> {
        return this.http.put(`${this.api}/equipements.php?id=${id}`, data);
    }

    deleteEquipement(id: number): Observable<any> {
        return this.http.delete(`${this.api}/equipements.php?id=${id}`);
    }

    // Stats
    getStats(): Observable<any> {
        return this.http.get(`${this.api}/stats.php`);
    }

    // Classification automatique — base de connaissances étendue
    classifierIncident(titre: string, description: string): { priorite: string, categorie: string, solutions: string[] } {
        const text = (titre + ' ' + description).toLowerCase();

        let priorite = 'FAIBLE';
        let categorie = 'Général';
        let solutions: string[] = [];

        // ── Priorité ──────────────────────────────────────────────────────
        if (text.includes('serveur') || text.includes('firewall') || text.includes('panne totale') ||
            text.includes('critique') || text.includes('urgent') || text.includes('production') ||
            text.includes('base de données') || text.includes('database') || text.includes('sécurité')) {
            priorite = 'CRITIQUE';
        } else if (text.includes('lent') || text.includes('problème') || text.includes('erreur') ||
            text.includes('bug') || text.includes('dysfonctionnement') || text.includes('bloqué') ||
            text.includes('ne fonctionne pas') || text.includes('ne marche pas') ||
            text.includes('ne répond pas') || text.includes('impossible')) {
            priorite = 'MOYEN';
        }

        // ── Catégorie + Solutions ─────────────────────────────────────────
        // VPN
        if (text.includes('vpn')) {
            categorie = 'Réseau/VPN';
            priorite = priorite === 'FAIBLE' ? 'MOYEN' : priorite;
            solutions = [
                'Vérifier que le client VPN (Cisco AnyConnect, FortiClient…) est à jour',
                'Redémarrer le client VPN et réessayer la connexion',
                'Vérifier vos identifiants (login / mot de passe du domaine OCP)',
                'Désactiver temporairement le pare-feu Windows puis retenter',
                'Vérifier que votre connexion Internet fonctionne (ouvrir un site web)',
                'Si le VPN se déconnecte fréquemment, essayer de passer en connexion filaire (câble Ethernet)',
                'Contacter le support réseau OCP si le problème persiste'
            ];
        }
        // Réseau / Internet / Wifi
        else if (text.includes('réseau') || text.includes('internet') || text.includes('wifi') ||
            text.includes('connexion') || text.includes('déconnexion') || text.includes('network') ||
            text.includes('ping') || text.includes('dns') || text.includes('dhcp')) {
            categorie = 'Réseau';
            solutions = [
                'Vérifier les câbles réseau (RJ45)',
                'Redémarrer le routeur/switch',
                'Désactiver puis réactiver la carte réseau/Wifi',
                'Vider le cache DNS : ouvrir cmd → ipconfig /flushdns',
                'Vérifier la configuration IP (ipconfig /all)',
                'Se reconnecter au portail captif si réseau invité',
                'Contacter le support réseau OCP'
            ];
        }
        // Email / Outlook / messagerie
        else if (text.includes('email') || text.includes('e-mail') || text.includes('mail') ||
            text.includes('outlook') || text.includes('messagerie') || text.includes('smtp') ||
            text.includes('imap') || text.includes('exchange')) {
            categorie = 'Messagerie/Email';
            priorite = priorite === 'FAIBLE' ? 'MOYEN' : priorite;
            solutions = [
                'Vérifier la connexion Internet',
                'Redémarrer Outlook ou le client de messagerie',
                'Vider le cache Outlook (Fichier → Options → Avancé)',
                'Vérifier les paramètres du compte (serveur SMTP/IMAP)',
                'S\'assurer que la boîte mail n\'est pas pleine',
                'Essayer d\'accéder à la messagerie via le webmail (OWA)',
                'Contacter l\'administrateur Exchange/Office 365'
            ];
        }
        // SAP / ERP
        else if (text.includes('sap') || text.includes('erp') || text.includes('transaction')) {
            categorie = 'Logiciel/SAP';
            priorite = priorite === 'FAIBLE' ? 'MOYEN' : priorite;
            solutions = [
                'Vérifier que le serveur SAP est accessible (ping)',
                'Fermer puis rouvrir SAP GUI',
                'Vider le cache SAP (Shift + supprimer l\'entrée)',
                'Vérifier vos autorisations de transaction (SU53)',
                'Si erreur de dump, noter le numéro et contacter le support SAP',
                'Vérifier le serveur d\'application dans le SAP Logon Pad',
                'Contacter l\'équipe Basis/SAP OCP'
            ];
        }
        // Teams / visioconférence
        else if (text.includes('teams') || text.includes('zoom') || text.includes('visio') ||
            text.includes('réunion') || text.includes('micro') || text.includes('caméra') ||
            text.includes('audio') || text.includes('vidéo')) {
            categorie = 'Communication/Teams';
            solutions = [
                'Vérifier que le microphone et la caméra sont autorisés dans les paramètres',
                'Redémarrer Microsoft Teams / Zoom',
                'Vérifier la connexion Internet (un débit faible cause des coupures)',
                'Mettre à jour l\'application',
                'Tester le micro/caméra dans les paramètres audio/vidéo de Teams',
                'Fermer les autres applications gourmandes en bande passante',
                'Utiliser la version web si le client desktop ne fonctionne pas'
            ];
        }
        // Serveur
        else if (text.includes('serveur') || text.includes('server') || text.includes('hébergement') ||
            text.includes('apache') || text.includes('nginx') || text.includes('tomcat')) {
            categorie = 'Serveur';
            priorite = 'CRITIQUE';
            solutions = [
                'Redémarrer le service concerné',
                'Vérifier les logs du serveur (/var/log/ ou Event Viewer)',
                'Contrôler l\'espace disque disponible',
                'Vérifier la RAM et l\'utilisation CPU',
                'Vérifier les certificats SSL si erreur HTTPS',
                'Contacter l\'administrateur système OCP'
            ];
        }
        // Matériel / Hardware
        else if (text.includes('pc') || text.includes('ordinateur') || text.includes('écran') ||
            text.includes('clavier') || text.includes('souris') || text.includes('laptop') ||
            text.includes('portable') || text.includes('batterie') || text.includes('chargeur') ||
            text.includes('ventilateur') || text.includes('surchauffe') || text.includes('bruit')) {
            categorie = 'Matériel';
            solutions = [
                'Redémarrer le PC (arrêt complet puis rallumage)',
                'Vérifier les connexions (alimentation, écran, périphériques)',
                'Tester avec un autre câble/adaptateur',
                'Nettoyer les ventilateurs si surchauffe',
                'Mettre à jour les drivers (Gestionnaire de périphériques)',
                'Brancher sur secteur si problème de batterie',
                'Contacter le technicien OCP pour remplacement si nécessaire'
            ];
        }
        // Logiciel / Application
        else if (text.includes('logiciel') || text.includes('application') || text.includes('windows') ||
            text.includes('office') || text.includes('excel') || text.includes('word') ||
            text.includes('powerpoint') || text.includes('mise à jour') || text.includes('update') ||
            text.includes('installation') || text.includes('installer') || text.includes('licence')) {
            categorie = 'Logiciel';
            solutions = [
                'Redémarrer l\'application',
                'Mettre à jour le logiciel vers la dernière version',
                'Réparer l\'installation (Panneau de configuration → Programmes)',
                'Vérifier la licence / l\'activation',
                'Supprimer le cache de l\'application',
                'Réinstaller l\'application si le problème persiste',
                'Contacter le support logiciel OCP'
            ];
        }
        // Mot de passe / Accès / Compte
        else if (text.includes('mot de passe') || text.includes('password') || text.includes('accès') ||
            text.includes('compte') || text.includes('login') || text.includes('authentification') ||
            text.includes('verrouillé') || text.includes('bloqué') || text.includes('session') ||
            text.includes('active directory') || text.includes('ldap')) {
            categorie = 'Sécurité/Accès';
            solutions = [
                'Utiliser le portail de réinitialisation automatique (AD Self-Service)',
                'Attendre 15 minutes si le compte est verrouillé (déverrouillage auto)',
                'Vérifier que le Caps Lock n\'est pas activé',
                'Essayer de se connecter depuis un autre poste',
                'Vérifier les droits d\'accès avec l\'administrateur',
                'Contacter le support IT pour déverrouiller le compte Active Directory',
                'Mettre à jour le mot de passe sur tous les appareils connectés'
            ];
        }
        // Imprimante / Scanner / Périphérique
        else if (text.includes('imprimante') || text.includes('scanner') || text.includes('impression') ||
            text.includes('imprimer') || text.includes('photocopie') || text.includes('toner') ||
            text.includes('cartouche') || text.includes('papier')) {
            categorie = 'Périphérique';
            solutions = [
                'Vérifier la connexion USB ou réseau de l\'imprimante',
                'Redémarrer l\'imprimante (éteindre/rallumer)',
                'Vérifier le niveau de toner/cartouche et de papier',
                'Supprimer la file d\'attente d\'impression',
                'Réinstaller le driver de l\'imprimante',
                'Tester l\'impression depuis un autre poste',
                'Contacter le support OCP pour maintenance'
            ];
        }
        // Fallback général
        else {
            categorie = 'Support IT Général';
            solutions = [
                'Redémarrer votre poste de travail',
                'Vérifier votre connexion réseau',
                'Fermer puis rouvrir l\'application concernée',
                'Vider le cache du navigateur (Ctrl + Shift + Suppr)',
                'Vérifier les mises à jour Windows disponibles',
                'Contacter le support technique OCP pour une assistance personnalisée'
            ];
        }

        return { priorite, categorie, solutions };
    }
}