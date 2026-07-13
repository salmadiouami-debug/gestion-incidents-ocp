import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID, NgZone, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';

interface ProductionSite {
  name: string;
  city: string;
  production: number;
  capacity: number;
  efficiency: number;
  employees: number;
  coordinates: { lat: number; lng: number };
  status: 'active' | 'maintenance' | 'expansion';
}

interface MonthlyData {
  month: string;
  production: number;
  export: number;
  local: number;
}

interface ExportDestination {
  country: string;
  percentage: number;
  flag: string;
}

@Component({
  selector: 'app-statistics',
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class StatisticsComponent implements OnInit, AfterViewInit {
  private isBrowser: boolean;
  currentYear = new Date().getFullYear();

  // Counter animation values
  totalProduction = 0;
  targetProduction = 45.2;
  totalExport = 0;
  targetExport = 38.7;
  totalEmployees = 0;
  targetEmployees = 21000;
  globalMarketShare = 0;
  targetMarketShare = 68;

  // Sites data
  sites: ProductionSite[] = [
    { name: 'Khouribga', city: 'Khouribga', production: 18.5, capacity: 22, efficiency: 84, employees: 8500, coordinates: { lat: 32.88, lng: -6.9 }, status: 'active' },
    { name: 'Gantour', city: 'Benguerir', production: 12.3, capacity: 15, efficiency: 82, employees: 6200, coordinates: { lat: 32.23, lng: -7.95 }, status: 'active' },
    { name: 'Youssoufia', city: 'Youssoufia', production: 8.7, capacity: 10, efficiency: 87, employees: 3800, coordinates: { lat: 32.25, lng: -8.53 }, status: 'active' },
    { name: 'Boucraa', city: 'Laâyoune', production: 3.2, capacity: 5, efficiency: 64, employees: 1800, coordinates: { lat: 26.15, lng: -14.5 }, status: 'expansion' },
    { name: 'Jorf Lasfar', city: 'El Jadida', production: 15.8, capacity: 20, efficiency: 79, employees: 7200, coordinates: { lat: 33.23, lng: -8.5 }, status: 'active' },
    { name: 'Safi', city: 'Safi', production: 6.4, capacity: 8, efficiency: 80, employees: 2900, coordinates: { lat: 32.3, lng: -9.24 }, status: 'maintenance' }
  ];

  // Monthly data for chart
  monthlyData: MonthlyData[] = [
    { month: 'Jan', production: 3.8, export: 3.2, local: 0.6 },
    { month: 'Fév', production: 3.5, export: 3.0, local: 0.5 },
    { month: 'Mar', production: 4.1, export: 3.5, local: 0.6 },
    { month: 'Avr', production: 3.9, export: 3.3, local: 0.6 },
    { month: 'Mai', production: 4.2, export: 3.6, local: 0.6 },
    { month: 'Juin', production: 3.7, export: 3.1, local: 0.6 },
    { month: 'Juil', production: 3.4, export: 2.9, local: 0.5 },
    { month: 'Août', production: 3.6, export: 3.0, local: 0.6 },
    { month: 'Sep', production: 4.0, export: 3.4, local: 0.6 },
    { month: 'Oct', production: 4.3, export: 3.7, local: 0.6 },
    { month: 'Nov', production: 3.9, export: 3.3, local: 0.6 },
    { month: 'Déc', production: 3.8, export: 3.2, local: 0.6 }
  ];

  // Export destinations
  destinations: ExportDestination[] = [
    { country: 'Inde', percentage: 28, flag: '🇮🇳' },
    { country: 'Brésil', percentage: 18, flag: '🇧🇷' },
    { country: 'Chine', percentage: 15, flag: '🇨🇳' },
    { country: 'USA', percentage: 12, flag: '🇺🇸' },
    { country: 'Europe', percentage: 14, flag: '🇪🇺' },
    { country: 'Autres', percentage: 13, flag: '🌍' }
  ];

  // Donut colors
  donutColors = [
    '#10a54a', '#3498db', '#e67e22', '#9b59b6', '#e74c3c', '#1abc9c'
  ];

  // Animated bars for monthly chart
  chartBars: { height: number; month: string; value: number }[] = [];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.prepareChartBars();
      // Delay counters slightly so view is ready
      setTimeout(() => this.animateCounters(), 300);
    }
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      this.initScrollObserver();
      this.createParticles();
    }
  }

  private animateCounters(): void {
    const duration = 2500;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;

    this.ngZone.runOutsideAngular(() => {
      const timer = setInterval(() => {
        step++;
        const progress = this.easeOutQuart(step / steps);

        this.ngZone.run(() => {
          this.totalProduction = +(this.targetProduction * progress).toFixed(1);
          this.totalExport = +(this.targetExport * progress).toFixed(1);
          this.totalEmployees = Math.floor(this.targetEmployees * progress);
          this.globalMarketShare = Math.floor(this.targetMarketShare * progress);
          this.cdr.detectChanges();
        });

        if (step >= steps) {
          clearInterval(timer);
          this.ngZone.run(() => {
            this.totalProduction = this.targetProduction;
            this.totalExport = this.targetExport;
            this.totalEmployees = this.targetEmployees;
            this.globalMarketShare = this.targetMarketShare;
            this.cdr.detectChanges();
          });
        }
      }, interval);
    });
  }

  private easeOutQuart(x: number): number {
    return 1 - Math.pow(1 - x, 4);
  }

  private prepareChartBars(): void {
    const maxValue = Math.max(...this.monthlyData.map(d => d.production));
    this.chartBars = this.monthlyData.map(d => ({
      month: d.month,
      value: d.production,
      height: (d.production / maxValue) * 100
    }));
  }

  private initScrollObserver(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    setTimeout(() => {
      document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
    }, 100);
  }

  private createParticles(): void {
    const container = document.getElementById('statsParticles');
    if (!container) return;

    for (let i = 0; i < 20; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 8 + 's';
      particle.style.animationDuration = (5 + Math.random() * 5) + 's';
      container.appendChild(particle);
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active': return '#10a54a';
      case 'maintenance': return '#e6a817';
      case 'expansion': return '#3498db';
      default: return '#95a5a6';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'active': return 'Active';
      case 'maintenance': return 'Maintenance';
      case 'expansion': return 'Expansion';
      default: return 'Inconnu';
    }
  }

  getDonutColor(index: number): string {
    return this.donutColors[index % this.donutColors.length];
  }

  getPreviousPercentages(index: number): number {
    let total = 0;
    for (let i = 0; i < index; i++) {
      total += this.destinations[i].percentage;
    }
    return (total / 100) * 502;
  }

  // Helper to compute pin position as inline style
  getPinLeft(lng: number): string {
    return ((lng + 17) / 17) * 100 + '%';
  }

  getPinTop(lat: number): string {
    return ((38 - lat) / 15) * 100 + '%';
  }
}