// Original equipment component restored with hardcoded data
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HttpClientModule } from '@angular/common/http';
import { IncidentService } from '../../../services/incident.service';

interface Equipment {
  id: number;
  image: string;
  marque: string;
  modele: string;
  numeroSerie: string;
  dateAchat: string;
  dateGarantie: string;
  status: 'Active' | 'Critical' | 'Inactive';
  type: string;
  localisation: string;
  demandeur: string;
}

@Component({
  selector: 'app-equipements',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, HttpClientModule],
  templateUrl: './equipements.component.html',
  styleUrls: ['./equipements.component.css']
})
export class EquipementsComponent implements OnInit {

  searchTerm = '';
  statusFilter = '';

  equipments: Equipment[] = [];
  filteredEquipments: Equipment[] = [];

  showModal = false;
  modalMode: 'add' | 'edit' = 'add';
  currentEquipment: any = this.initNewEquipment();

  constructor(private incidentService: IncidentService) { }

  ngOnInit(): void {
    this.loadEquipments();
  }

  initNewEquipment() {
    return {
      id: 0,
      image: '',
      marque: '',
      modele: '',
      numeroSerie: '',
      type: 'pc',
      status: 'Active',
      localisation: '',
      dateAchat: new Date().toISOString().split('T')[0],
      dateGarantie: new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString().split('T')[0]
    };
  }

  // Hard‑coded sample data (original version)
  loadEquipments(): void {
    this.equipments = [
      {
        id: 1,
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=150&auto=format&fit=crop&q=80',
        marque: 'INTEL',
        modele: 'A1',
        numeroSerie: 'SERV2026',
        dateAchat: '2025-07-29',
        dateGarantie: '2026-08-29',
        status: 'Active',
        type: 'Serveur',
        localisation: 'Finance',
        demandeur: '-'
      },
      {
        id: 2,
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=150&auto=format&fit=crop&q=80',
        marque: 'INTEL',
        modele: 'A1',
        numeroSerie: 'SERV2021',
        dateAchat: '2025-07-30',
        dateGarantie: '2026-08-29',
        status: 'Critical',
        type: 'Serveur',
        localisation: 'Services',
        demandeur: '-'
      },
      {
        id: 3,
        image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=150&auto=format&fit=crop&q=80',
        marque: 'INTEL',
        modele: 'A1',
        numeroSerie: 'SERV2024',
        dateAchat: '2025-07-30',
        dateGarantie: '2026-08-29',
        status: 'Critical',
        type: 'firewall',
        localisation: 'Services',
        demandeur: '-'
      },
      {
        id: 4,
        image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?w=150&auto=format&fit=crop&q=80',
        marque: 'HP',
        modele: 'i5',
        numeroSerie: 'yosra111',
        dateAchat: '2025-05-05',
        dateGarantie: '2027-08-05',
        status: 'Critical',
        type: 'pc',
        localisation: 'Services',
        demandeur: '-'
      },
      {
        id: 5,
        image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?w=150&auto=format&fit=crop&q=80',
        marque: 'HP',
        modele: 'i5',
        numeroSerie: 'yosra112',
        dateAchat: '2025-05-05',
        dateGarantie: '2027-08-05',
        status: 'Active',
        type: 'pc',
        localisation: 'Services',
        demandeur: '-'
      },
      {
        id: 6,
        image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=150&auto=format&fit=crop&q=80',
        marque: 'CISCO',
        modele: 'Catalyst 9300',
        numeroSerie: 'SN-CISCO-SW93',
        dateAchat: '2025-06-15',
        dateGarantie: '2028-06-15',
        status: 'Active',
        type: 'switch',
        localisation: 'Salle Serveur A',
        demandeur: '-'
      },
      {
        id: 7,
        image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=150&auto=format&fit=crop&q=80',
        marque: 'FORTINET',
        modele: 'FortiGate 100F',
        numeroSerie: 'SN-FG100F-FW',
        dateAchat: '2025-04-10',
        dateGarantie: '2028-04-10',
        status: 'Active',
        type: 'firewall',
        localisation: 'Salle Serveur B',
        demandeur: '-'
      },
      {
        id: 8,
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=150&auto=format&fit=crop&q=80',
        marque: 'DELL',
        modele: 'PowerEdge R750',
        numeroSerie: 'SN-DELL-PE750',
        dateAchat: '2025-08-20',
        dateGarantie: '2028-08-20',
        status: 'Active',
        type: 'Serveur',
        localisation: 'Direction Générale',
        demandeur: '-'
      },
      {
        id: 9,
        image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?w=150&auto=format&fit=crop&q=80',
        marque: 'LENOVO',
        modele: 'ThinkPad L15',
        numeroSerie: 'SN-LNV-TP15',
        dateAchat: '2025-09-05',
        dateGarantie: '2027-09-05',
        status: 'Active',
        type: 'pc',
        localisation: 'Finance',
        demandeur: '-'
      },
      {
        id: 10,
        image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59edd6?w=150&auto=format&fit=crop&q=80',
        marque: 'HP',
        modele: 'LaserJet Enterprise',
        numeroSerie: 'SN-HP-LJ-PRNT',
        dateAchat: '2025-03-12',
        dateGarantie: '2027-03-12',
        status: 'Active',
        type: 'imprimante',
        localisation: 'Services',
        demandeur: '-'
      }
    ];
    this.filterEquipments();
  }

  filterEquipments(): void {
    this.filteredEquipments = this.equipments.filter(eq => {
      const matchesSearch = !this.searchTerm ||
        eq.marque.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        eq.modele.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        eq.numeroSerie.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = !this.statusFilter || eq.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  openNewEquipment(): void {
    this.modalMode = 'add';
    this.currentEquipment = this.initNewEquipment();
    this.showModal = true;
  }

  editEquipment(eq: Equipment): void {
    this.modalMode = 'edit';
    this.currentEquipment = { ...eq };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveEquipment(): void {
    if (!this.currentEquipment.marque || !this.currentEquipment.modele || !this.currentEquipment.numeroSerie || !this.currentEquipment.type) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (this.modalMode === 'add') {
      const newId = Math.max(...this.equipments.map(e => e.id), 0) + 1;
      const newEq: Equipment = {
        id: newId,
        image: this.currentEquipment.image || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=150&auto=format&fit=crop&q=80',
        marque: this.currentEquipment.marque,
        modele: this.currentEquipment.modele,
        numeroSerie: this.currentEquipment.numeroSerie,
        dateAchat: this.currentEquipment.dateAchat,
        dateGarantie: this.currentEquipment.dateGarantie,
        status: this.currentEquipment.status,
        type: this.currentEquipment.type,
        localisation: this.currentEquipment.localisation || '-',
        demandeur: '-'
      };
      this.equipments.push(newEq);
    } else {
      const idx = this.equipments.findIndex(e => e.id === this.currentEquipment.id);
      if (idx !== -1) {
        this.equipments[idx] = {
          ...this.equipments[idx],
          image: this.currentEquipment.image || this.equipments[idx].image,
          marque: this.currentEquipment.marque,
          modele: this.currentEquipment.modele,
          numeroSerie: this.currentEquipment.numeroSerie,
          dateAchat: this.currentEquipment.dateAchat,
          dateGarantie: this.currentEquipment.dateGarantie,
          status: this.currentEquipment.status,
          type: this.currentEquipment.type,
          localisation: this.currentEquipment.localisation
        };
      }
    }

    this.filterEquipments();
    this.showModal = false;
  }

  selectedImage: string | null = null;
  viewPhoto(eq: Equipment): void {
    if (eq.image) {
      this.selectedImage = eq.image;
    } else {
      alert('Aucune image disponible pour cet équipement.');
    }
  }

  closePhoto(): void {
    this.selectedImage = null;
  }

  deleteEquipment(eq: Equipment): void {
    if (confirm(`Supprimer l'équipement "${eq.marque} ${eq.modele}" (${eq.numeroSerie}) ?`)) {
      this.equipments = this.equipments.filter(e => e.id !== eq.id);
      this.filterEquipments();
    }
  }
}