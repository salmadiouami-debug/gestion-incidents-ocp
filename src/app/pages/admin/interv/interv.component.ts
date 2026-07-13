import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../sidebar/sidebar.component';

interface Intervention {
  id: number;
  technicien: string;
  technicienLogin: string;
  demandeur: string;
  demandeurLogin: string;
  titre: string;
  lieu: string;
  equipement: string;
  statut: 'TERMINEE' | 'EN_COURS' | 'VALIDEE' | 'ASSIGNEE';
  tempsPasse: string;
  priorite: 'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE';
  solution?: string;
  diagnostic?: string;
}

@Component({
  selector: 'app-interv',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './interv.component.html',
  styleUrls: ['./interv.component.css']
})
export class IntervComponent implements OnInit {

  isModalOpen = false;
  isEditModalOpen = false;
  editForm: any = {};
  editingId: number | null = null;
  searchTerm = '';
  filterNiveau = '';
  filterPriorite = '';
  filterStatut = '';
  selectedIntervention: Intervention | null = null;

  stats = {
    total: 15,
    terminees: 6,
    assignees: 3,
    encours: 3,
    validees: 3
  };

  newIntervention = {
    titre: '',
    demandeur: '',
    demandeurLogin: '',
    technicien: '',
    technicienLogin: '',
    lieu: '',
    equipement: '',
    priorite: 'MOYENNE',
    statut: 'ASSIGNEE',
    diagnostic: '',
    tempsPasse: '0h 0min'
  };

  interventions: Intervention[] = [
    {
      id: 1,
      technicien: 'charifa essmahi',
      technicienLogin: 'charifa1986',
      demandeur: 'Administrateur principale',
      demandeurLogin: 'admin1',
      titre: 'Mise à jour système et formatage PC RH',
      lieu: 'Département RH',
      equipement: 'Dell OptiPlex 7090',
      statut: 'TERMINEE',
      tempsPasse: '2h 15min',
      priorite: 'BASSE',
      solution: 'Sauvegarde des données utilisateur, formatage complet du disque dur et réinstallation propre de Windows 11 avec les logiciels standards OCP.',
      diagnostic: 'Système ralenti par des logiciels malveillants et encombré de fichiers temporaires.'
    },
    {
      id: 2,
      technicien: 'charifa essmahi',
      technicienLogin: 'charifa1986',
      demandeur: 'Youssef Bennani',
      demandeurLogin: 'dem2',
      titre: 'Dysfonctionnement de la messagerie Outlook',
      lieu: 'Direction Générale',
      equipement: 'HP EliteBook 840 G8',
      statut: 'EN_COURS',
      tempsPasse: '1h 45min',
      priorite: 'MOYENNE'
    },
    {
      id: 3,
      technicien: 'charifa essmahi',
      technicienLogin: 'charifa1986',
      demandeur: 'Achraf El Mimouni',
      demandeurLogin: 'achraf2000',
      titre: 'Écran défectueux (clignotement)',
      lieu: 'Finance',
      equipement: 'Écran Dell E2420H',
      statut: 'VALIDEE',
      tempsPasse: '4h 20min',
      priorite: 'BASSE',
      solution: 'Remplacement de l\'écran défectueux par un écran de rechange neuf.',
      diagnostic: 'Problème matériel interne de rétroéclairage sur la dalle LCD.'
    },
    {
      id: 4,
      technicien: 'Alaa Dine el mimouni',
      technicienLogin: 'Alae2025',
      demandeur: 'Sara Tazi',
      demandeurLogin: 'dem3',
      titre: 'Problème de connexion VPN FortiClient',
      lieu: 'Production Mine',
      equipement: 'Lenovo ThinkPad L14',
      statut: 'VALIDEE',
      tempsPasse: '0h 45min',
      priorite: 'HAUTE',
      solution: 'Réinstallation du profil de connexion VPN et réinitialisation des paramètres réseau de Windows.',
      diagnostic: 'Profil de connexion corrompu suite à une mise à jour Windows interrompue.'
    },
    {
      id: 5,
      technicien: 'Alaa Dine el mimouni',
      technicienLogin: 'Alae2025',
      demandeur: 'Amine El Amrani',
      demandeurLogin: 'dem1',
      titre: 'Compte Active Directory verrouillé répétitivement',
      lieu: 'Bureau Exploitation',
      equipement: 'PC Session AD',
      statut: 'VALIDEE',
      tempsPasse: '1h 10min',
      priorite: 'HAUTE',
      solution: 'Déverrouillage du compte dans Active Directory et déconnexion des anciens appareils mobiles où le mot de passe était expiré.',
      diagnostic: 'Identifiants obsolètes enregistrés sur le client mail mobile provoquant des échecs de connexion automatiques.'
    },
    {
      id: 6,
      technicien: 'Anas El Fassi',
      technicienLogin: 'anasfassi',
      demandeur: 'Amine El Amrani',
      demandeurLogin: 'dem1',
      titre: 'Coupure WiFi locale bureau 102',
      lieu: 'Direction Generale',
      equipement: 'Point d\'accès Cisco Aironet',
      statut: 'EN_COURS',
      tempsPasse: '3h 15min',
      priorite: 'CRITIQUE'
    },
    {
      id: 7,
      technicien: 'Fatima Zahra',
      technicienLogin: 'fatimazahra',
      demandeur: 'Youssef Bennani',
      demandeurLogin: 'dem2',
      titre: 'Bourrage papier récurrent sur imprimante réseau',
      lieu: 'Service Réseau',
      equipement: 'Kyocera ECOSYS M3655',
      statut: 'TERMINEE',
      tempsPasse: '1h 30min',
      priorite: 'MOYENNE',
      solution: 'Nettoyage des rouleaux de prise papier avec un produit spécialisé et remplacement de la cassette de papier froissé.',
      diagnostic: 'Rouleaux d\'entraînement encrassés par de la poussière de papier.'
    },
    {
      id: 8,
      technicien: 'Anas El Fassi',
      technicienLogin: 'anasfassi',
      demandeur: 'Sara Tazi',
      demandeurLogin: 'dem3',
      titre: 'Installation logiciel métier OCP Mine',
      lieu: 'Salle Serveur A',
      equipement: 'PC Portable Technicien',
      statut: 'ASSIGNEE',
      tempsPasse: '0h 0min',
      priorite: 'MOYENNE'
    },
    {
      id: 9,
      technicien: 'Fatima Zahra',
      technicienLogin: 'fatimazahra',
      demandeur: 'Achraf El Mimouni',
      demandeurLogin: 'achraf2000',
      titre: 'Licence Excel non activée',
      lieu: 'Departement RH',
      equipement: 'HP EliteDesk 800 G6',
      statut: 'TERMINEE',
      tempsPasse: '0h 30min',
      priorite: 'BASSE',
      solution: 'Reconnexion du compte Office 365 de l\'utilisateur avec ses identifiants OCP corrects.',
      diagnostic: 'Session Office expirée suite à une inactivité prolongée.'
    },
    {
      id: 10,
      technicien: 'Anas El Fassi',
      technicienLogin: 'anasfassi',
      demandeur: 'Youssef Bennani',
      demandeurLogin: 'dem2',
      titre: 'Remplacement batterie PC Portable',
      lieu: 'Bureau Exploitation',
      equipement: 'HP EliteBook 840 G6',
      statut: 'ASSIGNEE',
      tempsPasse: '0h 0min',
      priorite: 'MOYENNE'
    },
    {
      id: 11,
      technicien: 'charifa essmahi',
      technicienLogin: 'charifa1986',
      demandeur: 'Sara Tazi',
      demandeurLogin: 'dem3',
      titre: 'Scanner réseau non connecté',
      lieu: 'Direction Generale',
      equipement: 'Fujitsu ScanSnap iX1600',
      statut: 'TERMINEE',
      tempsPasse: '2h 10min',
      priorite: 'BASSE',
      solution: 'Configuration de l\'adresse IP statique du scanner sur le poste client et réinstallation du logiciel Fujitsu PaperStream.',
      diagnostic: 'Adresse IP du scanner modifiée par le serveur DHCP après coupure.'
    },
    {
      id: 12,
      technicien: 'Alaa Dine el mimouni',
      technicienLogin: 'Alae2025',
      demandeur: 'Administrateur principale',
      demandeurLogin: 'admin1',
      titre: 'Demande d\'accès dossier partagé RH-RECRUTEMENT',
      lieu: 'Departement RH',
      equipement: 'Serveur de fichiers FS01',
      statut: 'TERMINEE',
      tempsPasse: '1h 0min',
      priorite: 'HAUTE',
      solution: 'Ajout de l\'utilisateur concerné dans le groupe Active Directory global \'GG_RH_RECRUTEMENT_WRITE\'.',
      diagnostic: 'Absence d\'accès réseau suite à un changement de poste.'
    },
    {
      id: 13,
      technicien: 'Fatima Zahra',
      technicienLogin: 'fatimazahra',
      demandeur: 'Youssef Bennani',
      demandeurLogin: 'dem2',
      titre: 'Ajustement résolution Vidéoprojecteur',
      lieu: 'Salle de réunion B',
      equipement: 'Vidéoprojecteur Epson',
      statut: 'TERMINEE',
      tempsPasse: '0h 50min',
      priorite: 'BASSE',
      solution: 'Réglage de la bague de mise au point de la lentille optique et configuration de la résolution d\'affichage à 1080p sur le PC.',
      diagnostic: 'Image floue en raison de vibrations de la climatisation sur le support de fixation.'
    },
    {
      id: 14,
      technicien: 'Anas El Fassi',
      technicienLogin: 'anasfassi',
      demandeur: 'Achraf El Mimouni',
      demandeurLogin: 'achraf2000',
      titre: 'Dysfonctionnement souris sans fil',
      lieu: 'Services',
      equipement: 'Souris Logitech M185',
      statut: 'EN_COURS',
      tempsPasse: '1h 15min',
      priorite: 'BASSE'
    },
    {
      id: 15,
      technicien: 'Fatima Zahra',
      technicienLogin: 'fatimazahra',
      demandeur: 'Sara Tazi',
      demandeurLogin: 'dem3',
      titre: 'Configuration SSO Intranet OCP',
      lieu: 'IT',
      equipement: 'Ordinateur Portable Client',
      statut: 'ASSIGNEE',
      tempsPasse: '0h 0min',
      priorite: 'HAUTE'
    }
  ];

  filteredInterventions: Intervention[] = [];

  constructor() { }

  ngOnInit(): void {
    this.filteredInterventions = [...this.interventions];
    this.generateDummyInterventions(85);
  }

  openModal(): void {
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.isModalOpen = false;
    document.body.style.overflow = 'auto';
    this.resetForm();
  }

  resetForm(): void {
    this.newIntervention = {
      titre: '',
      demandeur: '',
      demandeurLogin: '',
      technicien: '',
      technicienLogin: '',
      lieu: '',
      equipement: '',
      priorite: 'MOYENNE',
      statut: 'ASSIGNEE',
      diagnostic: '',
      tempsPasse: '0h 0min'
    };
  }

  saveIntervention(): void {
    const demandeurLogins: Record<string, string> = {
      'achraf el mimouni': 'achraf2000',
      'Administrateur principale': 'admin1'
    };

    const technicienLogins: Record<string, string> = {
      'charifa essmahi': 'charifa1986',
      'Alaa Dine el mimouni': 'Alae2025'
    };

    const intervention: Intervention = {
      id: this.interventions.length + 1,
      titre: this.newIntervention.titre,
      demandeur: this.newIntervention.demandeur,
      demandeurLogin: demandeurLogins[this.newIntervention.demandeur] || '',
      technicien: this.newIntervention.technicien,
      technicienLogin: technicienLogins[this.newIntervention.technicien] || '',
      lieu: this.newIntervention.lieu,
      equipement: this.newIntervention.equipement,
      statut: this.newIntervention.statut as 'TERMINEE' | 'EN_COURS' | 'VALIDEE' | 'ASSIGNEE',
      tempsPasse: '0h 0min',
      priorite: this.newIntervention.priorite as 'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE',
      diagnostic: this.newIntervention.diagnostic
    };

    this.interventions.unshift(intervention);
    this.filterInterventions();

    this.stats.total++;
    if (intervention.statut === 'ASSIGNEE') this.stats.assignees++;
    if (intervention.statut === 'EN_COURS') this.stats.encours++;
    if (intervention.statut === 'TERMINEE') this.stats.terminees++;
    if (intervention.statut === 'VALIDEE') this.stats.validees++;

    this.closeModal();
  }

  filterInterventions(): void {
    this.filteredInterventions = this.interventions.filter(inter => {
      const matchesSearch = !this.searchTerm ||
        inter.titre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        inter.technicien.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        inter.equipement.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesPriorite = !this.filterPriorite || inter.priorite === this.filterPriorite;
      const matchesStatut = !this.filterStatut || inter.statut === this.filterStatut;

      return matchesSearch && matchesPriorite && matchesStatut;
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.filterNiveau = '';
    this.filterPriorite = '';
    this.filterStatut = '';
    this.filterInterventions();
  }

  selectIntervention(inter: Intervention): void {
    this.selectedIntervention = inter;
  }

  editIntervention(inter: Intervention, event: Event): void {
    event.stopPropagation();
    this.editingId = inter.id;
    this.editForm = {
      titre: inter.titre,
      demandeur: inter.demandeur,
      technicien: inter.technicien,
      lieu: inter.lieu,
      equipement: inter.equipement,
      statut: inter.statut,
      priorite: inter.priorite,
      tempsPasse: inter.tempsPasse,
      diagnostic: inter.diagnostic || '',
      solution: inter.solution || ''
    };
    this.isEditModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeEditModal(): void {
    this.isEditModalOpen = false;
    this.editingId = null;
    document.body.style.overflow = 'auto';
  }

  saveEdit(): void {
    if (this.editingId === null) return;
    const idx = this.interventions.findIndex(i => i.id === this.editingId);
    if (idx === -1) return;

    const oldStatut = this.interventions[idx].statut;
    const newStatut = this.editForm.statut as Intervention['statut'];

    this.interventions[idx] = {
      ...this.interventions[idx],
      titre: this.editForm.titre,
      demandeur: this.editForm.demandeur,
      technicien: this.editForm.technicien,
      lieu: this.editForm.lieu,
      equipement: this.editForm.equipement,
      statut: newStatut,
      priorite: this.editForm.priorite as Intervention['priorite'],
      tempsPasse: this.editForm.tempsPasse,
      diagnostic: this.editForm.diagnostic,
      solution: this.editForm.solution
    };

    // Update stats if statut changed
    if (oldStatut !== newStatut) {
      if (oldStatut === 'TERMINEE') this.stats.terminees--;
      if (oldStatut === 'ASSIGNEE') this.stats.assignees--;
      if (oldStatut === 'EN_COURS') this.stats.encours--;
      if (oldStatut === 'VALIDEE') this.stats.validees--;
      if (newStatut === 'TERMINEE') this.stats.terminees++;
      if (newStatut === 'ASSIGNEE') this.stats.assignees++;
      if (newStatut === 'EN_COURS') this.stats.encours++;
      if (newStatut === 'VALIDEE') this.stats.validees++;
    }

    this.filterInterventions();
    this.closeEditModal();
  }

  deleteIntervention(inter: Intervention, event: Event): void {
    event.stopPropagation();
    if (confirm('Supprimer cette intervention ?')) {
      this.interventions = this.interventions.filter(i => i.id !== inter.id);
      this.filterInterventions();
      if (this.selectedIntervention?.id === inter.id) {
        this.selectedIntervention = null;
      }
      this.stats.total--;
      if (inter.statut === 'ASSIGNEE') this.stats.assignees--;
      if (inter.statut === 'EN_COURS') this.stats.encours--;
      if (inter.statut === 'TERMINEE') this.stats.terminees--;
      if (inter.statut === 'VALIDEE') this.stats.validees--;
    }
  }

  generateDummyInterventions(count: number): void {
    const statuts: Array<'TERMINEE' | 'EN_COURS' | 'VALIDEE' | 'ASSIGNEE'> =
      ['TERMINEE', 'EN_COURS', 'VALIDEE', 'ASSIGNEE'];
    const priorites: Array<'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE'> =
      ['BASSE', 'MOYENNE', 'HAUTE', 'CRITIQUE'];
    const lieux = ['Finance', 'Services', 'RH', 'IT', 'Direction', 'Logistique'];
    const equips = ['Dell OptiPlex', 'HP EliteBook', 'Cisco Switch', 'Serveur Dell', 'HP LaserJet'];
    const techniciens = ['charifa essmahi', 'Alaa Dine el mimouni', 'Karim Idrissi', 'Sara Tazi'];
    const demandeurs = ['achraf el mimouni', 'Youssef Bennani', 'Fatima Zahra', 'Amine El Amrani'];

    for (let i = 0; i < count; i++) {
      const id = this.interventions.length + 1;
      const statut = statuts[i % statuts.length];
      const tech = techniciens[i % techniciens.length];
      const dem = demandeurs[i % demandeurs.length];
      this.interventions.push({
        id,
        technicien: tech,
        technicienLogin: tech.split(' ')[0].toLowerCase() + (i + 1),
        demandeur: dem,
        demandeurLogin: dem.split(' ')[0].toLowerCase() + (i + 1),
        titre: `Intervention #${id} - ${lieux[i % lieux.length]}`,
        lieu: lieux[i % lieux.length],
        equipement: equips[i % equips.length],
        statut,
        tempsPasse: `${1 + (i % 4)}h ${(i * 10) % 60}min`,
        priorite: priorites[i % priorites.length]
      });
    }
    // Recompute all stats from the full interventions array
    this.stats.total     = this.interventions.length;
    this.stats.terminees = this.interventions.filter(i => i.statut === 'TERMINEE').length;
    this.stats.assignees = this.interventions.filter(i => i.statut === 'ASSIGNEE').length;
    this.stats.encours   = this.interventions.filter(i => i.statut === 'EN_COURS').length;
    this.stats.validees  = this.interventions.filter(i => i.statut === 'VALIDEE').length;
    this.filterInterventions();
  }
}