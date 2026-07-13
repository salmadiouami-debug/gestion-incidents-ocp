import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../sidebar/sidebar.component';

interface User {
  id: number;
  matricule: string;
  password: string;
  nom_complet: string;
  role: 'admin' | 'technicien' | 'demandeur';
  email: string;
  departement: string;
  avatar: string | null;
  date_creation: string;
}

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './utilisateurs.component.html',
  styleUrls: ['./utilisateurs.component.css']
})
export class UtilisateursComponent implements OnInit {

  users: User[] = [
    { id: 1, matricule: "admin1", password: "admin123", nom_complet: "Administrateur Principal", role: "admin", email: "admin@ocp.ma", departement: "IT", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 2, matricule: "tech1", password: "tech123", nom_complet: "Charifa Essmahi", role: "technicien", email: "tech1@ocp.ma", departement: "Support", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 3, matricule: "tech2", password: "tech123", nom_complet: "Alaa Dine El Mimouni", role: "technicien", email: "tech2@ocp.ma", departement: "Infrastructure", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 4, matricule: "dem1", password: "dem123", nom_complet: "Achraf El Mimouni", role: "demandeur", email: "dem1@ocp.ma", departement: "Finance", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 5, matricule: "dem2", password: "dem123", nom_complet: "Yosra Bennani", role: "demandeur", email: "dem2@ocp.ma", departement: "Services", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 6, matricule: "dem4", password: "dem123", nom_complet: "Omar Hassani", role: "demandeur", email: "dem4@ocp.ma", departement: "Qualité", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 7, matricule: "tech5", password: "tech123", nom_complet: "Mehdi Filali", role: "technicien", email: "tech5@ocp.ma", departement: "Support", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 8, matricule: "admin8", password: "admin123", nom_complet: "Imane Fassi", role: "admin", email: "admin8@ocp.ma", departement: "IT", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 9, matricule: "dem7", password: "dem123", nom_complet: "Imane Berrada", role: "demandeur", email: "dem7@ocp.ma", departement: "Services", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 10, matricule: "tech8", password: "tech123", nom_complet: "Asma El Amrani", role: "technicien", email: "tech8@ocp.ma", departement: "Infrastructure", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 11, matricule: "dem9", password: "dem123", nom_complet: "Adil Essmahi", role: "demandeur", email: "dem9@ocp.ma", departement: "Services", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 12, matricule: "tech10", password: "tech123", nom_complet: "Asma Mimouni", role: "technicien", email: "tech10@ocp.ma", departement: "Infrastructure", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 13, matricule: "dem11", password: "dem123", nom_complet: "Imad Berrada", role: "demandeur", email: "dem11@ocp.ma", departement: "Finance", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 14, matricule: "tech12", password: "tech123", nom_complet: "Karim Chraibi", role: "technicien", email: "tech12@ocp.ma", departement: "IT", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 15, matricule: "dem13", password: "dem123", nom_complet: "Nadia Sbai", role: "demandeur", email: "dem13@ocp.ma", departement: "Finance", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 16, matricule: "dem14", password: "dem123", nom_complet: "Samira Benali", role: "demandeur", email: "dem14@ocp.ma", departement: "Logistique", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 17, matricule: "admin17", password: "admin123", nom_complet: "Adil Tazi", role: "admin", email: "admin17@ocp.ma", departement: "IT", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 18, matricule: "tech16", password: "tech123", nom_complet: "Fatima Bennani", role: "technicien", email: "tech16@ocp.ma", departement: "Production", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 19, matricule: "tech17", password: "tech123", nom_complet: "Soukaina Alaoui", role: "technicien", email: "tech17@ocp.ma", departement: "Production", avatar: null, date_creation: "2026-05-31 14:03:57" },
    { id: 20, matricule: "dem18", password: "dem123", nom_complet: "Meryem Berrada", role: "demandeur", email: "dem18@ocp.ma", departement: "Sécurité", avatar: null, date_creation: "2026-05-31 14:03:57" }
  ];

  filteredUsers: User[] = [];

  // Filters
  searchQuery: string = '';
  roleFilter: string = '';
  deptFilter: string = '';

  // Modal states
  showModal: boolean = false;
  showDeleteModal: boolean = false;
  isEditing: boolean = false;
  editingUserId: number | null = null;
  deleteUserId: number | null = null;

  // Form model
  formData = {
    matricule: '',
    nom_complet: '',
    email: '',
    password: '',
    role: '',
    departement: ''
  };

  // Toasts
  toasts: { id: number; message: string; type: string; title: string }[] = [];
  toastIdCounter: number = 0;

  // Select all
  selectAll: boolean = false;

  ngOnInit(): void {
    this.filteredUsers = [...this.users];
  }

  // ===== STATS =====
  get totalUsers(): number { return this.users.length; }
  get totalAdmins(): number { return this.users.filter(u => u.role === 'admin').length; }
  get totalTechs(): number { return this.users.filter(u => u.role === 'technicien').length; }
  get totalDemandeurs(): number { return this.users.filter(u => u.role === 'demandeur').length; }

  // ===== FILTER =====
  applyFilters(): void {
    const search = this.searchQuery.toLowerCase().trim();
    this.filteredUsers = this.users.filter(user => {
      const matchSearch = !search || 
        user.nom_complet.toLowerCase().includes(search) ||
        user.matricule.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search);
      const matchRole = !this.roleFilter || user.role === this.roleFilter;
      const matchDept = !this.deptFilter || user.departement === this.deptFilter;
      return matchSearch && matchRole && matchDept;
    });
  }

  // ===== AVATAR =====
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getAvatarClass(role: string): string {
    switch(role) {
      case 'admin': return 'avatar-admin';
      case 'technicien': return 'avatar-tech';
      case 'demandeur': return 'avatar-demandeur';
      default: return '';
    }
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // ===== MODAL =====
  openAddModal(): void {
    this.isEditing = false;
    this.editingUserId = null;
    this.formData = { matricule: '', nom_complet: '', email: '', password: '', role: '', departement: '' };
    this.showModal = true;
  }

  openEditModal(user: User): void {
    this.isEditing = true;
    this.editingUserId = user.id;
    this.formData = {
      matricule: user.matricule,
      nom_complet: user.nom_complet,
      email: user.email,
      password: user.password,
      role: user.role,
      departement: user.departement
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.isEditing = false;
    this.editingUserId = null;
  }

  // ===== SAVE =====
  saveUser(): void {
    if (!this.formData.matricule || !this.formData.nom_complet || !this.formData.email || 
        !this.formData.password || !this.formData.role || !this.formData.departement) {
      this.showToast('Veuillez remplir tous les champs obligatoires', 'warning');
      return;
    }

    if (this.isEditing && this.editingUserId) {
      const index = this.users.findIndex(u => u.id === this.editingUserId);
      if (index !== -1) {
        this.users[index] = {
          ...this.users[index],
          matricule: this.formData.matricule,
          nom_complet: this.formData.nom_complet,
          email: this.formData.email,
          password: this.formData.password,
          role: this.formData.role as 'admin' | 'technicien' | 'demandeur',
          departement: this.formData.departement
        };
        this.showToast('Utilisateur modifié avec succès !', 'success');
      }
    } else {
      const newId = Math.max(...this.users.map(u => u.id), 0) + 1;
      const newUser: User = {
        id: newId,
        matricule: this.formData.matricule,
        nom_complet: this.formData.nom_complet,
        email: this.formData.email,
        password: this.formData.password,
        role: this.formData.role as 'admin' | 'technicien' | 'demandeur',
        departement: this.formData.departement,
        avatar: null,
        date_creation: new Date().toISOString().slice(0, 19).replace('T', ' ')
      };
      this.users.push(newUser);
      this.showToast('Utilisateur ajouté avec succès !', 'success');
    }

    this.closeModal();
    this.applyFilters();
  }

  // ===== DELETE =====
  openDeleteModal(user: User): void {
    this.deleteUserId = user.id;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.deleteUserId = null;
  }

  confirmDelete(): void {
    if (this.deleteUserId) {
      this.users = this.users.filter(u => u.id !== this.deleteUserId);
      this.showToast('Utilisateur supprimé avec succès !', 'success');
      this.closeDeleteModal();
      this.applyFilters();
    }
  }

  getUserToDelete(): User | undefined {
    return this.users.find(u => u.id === this.deleteUserId);
  }

  // ===== VIEW =====
  viewUser(user: User): void {
    this.showToast(`${user.nom_complet} | ${user.role} | ${user.departement}`, 'info');
  }

  // ===== EXPORT =====
  exportUsers(): void {
    const headers = ['ID', 'Matricule', 'Nom Complet', 'Role', 'Email', 'Departement', 'Date Creation'];
    const rows = this.users.map(u => [u.id, u.matricule, u.nom_complet, u.role, u.email, u.departement, u.date_creation]);
    const csv = [headers, ...rows].map(row => row.join(';')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'utilisateurs_ocp.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.showToast('Export CSV telecharge !', 'success');
  }

  // ===== TOASTS =====
  showToast(message: string, type: string = 'info'): void {
    const id = ++this.toastIdCounter;
    const titles: Record<string, string> = { success: 'Succes', error: 'Erreur', warning: 'Attention', info: 'Information' };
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

  // ===== SELECT ALL =====
  toggleSelectAll(): void {
    this.selectAll = !this.selectAll;
  }
}