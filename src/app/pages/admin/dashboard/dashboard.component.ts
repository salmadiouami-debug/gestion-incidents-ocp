import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';

// ← IMPORTE LE SIDEBAR (chemin relatif)
import { SidebarComponent } from '../sidebar/sidebar.component';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    HttpClientModule, 
    FormsModule,
    SidebarComponent  // ← AJOUTE ÇA
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {
  
  @ViewChild('userChart') userChartRef!: ElementRef;
  @ViewChild('priorityChart') priorityChartRef!: ElementRef;
  @ViewChild('equipTypeChart') equipTypeChartRef!: ElementRef;
  @ViewChild('equipStatusChart') equipStatusChartRef!: ElementRef;
  @ViewChild('incidentCatChart') incidentCatChartRef!: ElementRef;
  
  currentTimeFilter = '24h';
  
  statsData: any = {
    total: 0,
    resolus: 0,
    en_cours: 0,
    en_attente: 0,
    critiques: 0,
    equipements: 0,
    techniciens: 0,
    taux_resolution: 0,
    par_role: [],
    par_priorite: [],
    equipements_par_type: [],
    equipements_par_statut: [],
    par_categorie: []
  };

  userChart: Chart | null = null;
  priorityChart: Chart | null = null;
  equipTypeChart: Chart | null = null;
  equipStatusChart: Chart | null = null;
  incidentCatChart: Chart | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchStats();
  }

  ngAfterViewInit(): void {
    // We will initialize/render charts after data is fetched to avoid empty rendering
  }

  changeTimeFilter(filter: string): void {
    this.currentTimeFilter = filter;
  }

  fetchStats(): void {
    console.log('fetchStats() called - requesting http://localhost/ocp-backend/stats.php');
    this.http.get<any>('http://localhost/ocp-backend/stats.php').subscribe({
      next: (data) => {
        console.log('fetchStats() response received:', data);
        if (!data || !data.total || data.total === 0 || data.equipements === 0) {
          console.warn('Backend returned empty or zero stats. Falling back to mockup data.');
          const fallback = {
            total: 150,
            resolus: 120,
            en_cours: 18,
            en_attente: 12,
            critiques: 25,
            equipements: 50,
            techniciens: 5,
            taux_resolution: 80.0,
            par_role: [
              { role: 'admin', count: 4 },
              { role: 'technicien', count: 12 },
              { role: 'demandeur', count: 84 }
            ],
            par_priorite: [
              { priorite: 'FAIBLE', count: 90 },
              { priorite: 'MOYEN', count: 40 },
              { priorite: 'CRITIQUE', count: 20 }
            ],
            equipements_par_type: [
              { type: 'Laptop', count: 20 },
              { type: 'Desktop', count: 15 },
              { type: 'Imprimante', count: 8 },
              { type: 'Switch', count: 4 },
              { type: 'Routeur', count: 2 },
              { type: 'Serveur', count: 1 }
            ],
            equipements_par_statut: [
              { statut: 'Active', count: 42 },
              { statut: 'Critical', count: 5 },
              { statut: 'Inactive', count: 3 }
            ],
            par_categorie: [
              { categorie: 'Réseau', count: 45 },
              { categorie: 'Matériel', count: 35 },
              { categorie: 'Logiciel', count: 30 },
              { categorie: 'Sécurité/Accès', count: 25 },
              { categorie: 'Périphérique', count: 15 }
            ]
          };
          this.statsData = fallback;
          this.cdr.detectChanges();
          setTimeout(() => {
            this.initCharts(fallback);
          }, 100);
        } else {
          this.statsData = data;
          this.cdr.detectChanges();
          setTimeout(() => {
            this.initCharts(data);
          }, 100);
        }
      },
      error: (err) => {
        console.error('Failed to load dynamic stats, using fallback', err);
        // Fallback default mock data
        const fallback = {
          total: 150,
          resolus: 120,
          en_cours: 18,
          en_attente: 12,
          critiques: 25,
          equipements: 50,
          techniciens: 5,
          taux_resolution: 80.0,
          par_role: [
            { role: 'admin', count: 4 },
            { role: 'technicien', count: 12 },
            { role: 'demandeur', count: 84 }
          ],
          par_priorite: [
            { priorite: 'FAIBLE', count: 90 },
            { priorite: 'MOYEN', count: 40 },
            { priorite: 'CRITIQUE', count: 20 }
          ],
          equipements_par_type: [
            { type: 'Laptop', count: 20 },
            { type: 'Desktop', count: 15 },
            { type: 'Imprimante', count: 8 },
            { type: 'Switch', count: 4 },
            { type: 'Routeur', count: 2 },
            { type: 'Serveur', count: 1 }
          ],
          equipements_par_statut: [
            { statut: 'Active', count: 42 },
            { statut: 'Critical', count: 5 },
            { statut: 'Inactive', count: 3 }
          ],
          par_categorie: [
            { categorie: 'Réseau', count: 45 },
            { categorie: 'Matériel', count: 35 },
            { categorie: 'Logiciel', count: 30 },
            { categorie: 'Sécurité/Accès', count: 25 },
            { categorie: 'Périphérique', count: 15 }
          ]
        };
        this.statsData = fallback;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.initCharts(fallback);
        }, 100);
      }
    });
  }

  initCharts(data: any): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.userChart) this.userChart.destroy();
    if (this.priorityChart) this.priorityChart.destroy();
    if (this.equipTypeChart) this.equipTypeChart.destroy();
    if (this.equipStatusChart) this.equipStatusChart.destroy();
    if (this.incidentCatChart) this.incidentCatChart.destroy();

    // Map role names for readability
    const rolesMap: Record<string, string> = {
      'admin': 'Administrateurs',
      'technicien': 'Techniciens',
      'demandeur': 'Demandeurs'
    };

    const roleLabels = data.par_role.map((r: any) => rolesMap[r.role] || r.role);
    const roleCounts = data.par_role.map((r: any) => parseInt(r.count, 10));

    // User Type Chart
    this.userChart = new Chart(this.userChartRef.nativeElement, {
      type: 'pie',
      data: {
        labels: roleLabels.length > 0 ? roleLabels : ['Administrateur', 'Demandeur', 'Technicien'],
        datasets: [{
          data: roleCounts.length > 0 ? roleCounts : [2, 15, 8],
          backgroundColor: ['#1e3a8a', '#10b981', '#f59e0b', '#a855f7'],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
          legend: { 
            display: true,
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 11 } }
          } 
        }
      }
    });

    const priorityLabels = data.par_priorite.map((p: any) => p.priorite);
    const priorityCounts = data.par_priorite.map((p: any) => parseInt(p.count, 10));

    // Priority Chart
    this.priorityChart = new Chart(this.priorityChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: priorityLabels.length > 0 ? priorityLabels : ['FAIBLE', 'MOYEN', 'CRITIQUE'],
        datasets: [{
          data: priorityCounts.length > 0 ? priorityCounts : [80, 50, 20],
          backgroundColor: ['#10b981', '#eab308', '#ef4444'],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: { 
          legend: { 
            display: true,
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 11 } }
          } 
        }
      }
    });

    // 3. Equipment Type Chart (Bar Chart)
    const equipTypeLabels = (data.equipements_par_type || []).map((e: any) => e.type);
    const equipTypeCounts = (data.equipements_par_type || []).map((e: any) => parseInt(e.count, 10));

    this.equipTypeChart = new Chart(this.equipTypeChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: equipTypeLabels.length > 0 ? equipTypeLabels : ['Laptop', 'Desktop', 'Imprimante', 'Switch', 'Routeur', 'Serveur'],
        datasets: [{
          label: 'Équipements',
          data: equipTypeCounts.length > 0 ? equipTypeCounts : [20, 15, 8, 4, 2, 1],
          backgroundColor: '#3b82f6',
          borderRadius: 6,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0 }
          }
        }
      }
    });

    // 4. Equipment Status Chart (Doughnut Chart)
    const equipStatusLabels = (data.equipements_par_statut || []).map((e: any) => e.statut);
    const equipStatusCounts = (data.equipements_par_statut || []).map((e: any) => parseInt(e.count, 10));

    const statusMap: Record<string, string> = {
      'Active': 'Actif',
      'Critical': 'Critique',
      'Inactive': 'Inactif'
    };
    const mappedStatusLabels = equipStatusLabels.map((s: any) => statusMap[s] || s);

    this.equipStatusChart = new Chart(this.equipStatusChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: mappedStatusLabels.length > 0 ? mappedStatusLabels : ['Actif', 'Critique', 'Inactif'],
        datasets: [{
          data: equipStatusCounts.length > 0 ? equipStatusCounts : [42, 5, 3],
          backgroundColor: ['#10b981', '#ef4444', '#6b7280'],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 11 } }
          }
        }
      }
    });

    // 5. Incidents by Category Chart (Horizontal Bar Chart)
    const catLabels = (data.par_categorie || []).map((c: any) => c.categorie);
    const catCounts = (data.par_categorie || []).map((c: any) => parseInt(c.count, 10));

    this.incidentCatChart = new Chart(this.incidentCatChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: catLabels.length > 0 ? catLabels : ['Réseau', 'Matériel', 'Logiciel', 'Sécurité', 'Périphérique'],
        datasets: [{
          label: 'Incidents',
          data: catCounts.length > 0 ? catCounts : [45, 35, 30, 25, 15],
          backgroundColor: '#8b5cf6',
          borderRadius: 6,
          borderWidth: 0
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { precision: 0 }
          }
        }
      }
    });
  }
}