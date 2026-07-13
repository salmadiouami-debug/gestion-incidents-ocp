import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface HistoryEvent {
  year: string;
  title: string;
  location?: string;
  content?: string;
  img: string;
}

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css'],
  standalone: false
})
export class HistoryComponent implements AfterViewInit, OnDestroy {
  @ViewChild('timelineScroll') timelineScroll!: ElementRef;

  pageTitle = "L'Histoire d'un Géant Mondial";
  private isBrowser: boolean;

  ocpHistory: HistoryEvent[] = [
    { year: '1920', title: "Fondation de l'OCP", location: "Khouribga", content: "Création par décret royal.", img: '1920 2.webp' },
    { year: '1931', title: "Ouverture de nouvelles mines", location: "Youssoufia", content: "Expansion minière.", img: '1931.jpg' },
    { year: '1965', title: "Diversification Industrielle", location: "Safi", img: '1965.webp' },
    { year: '2008', title: "Transformation en SA", location: "Siège Social", img: '2008.jpg' },
    { year: '2010', title: "Création de JESA", img: '2010.jpg' },
    { year: '2016', title: "Lancement d'OCP Africa", img: '2016.jpg' },
    { year: '2017', title: "Création de l'UM6P", img: '2017.jpg' },
    { year: '2020', title: "Célébration du Centenaire", content: "100 ans d'histoire.", img: '2020.webp' },
    { year: '2022', title: "Investissement Vert", img: '2022.jpg' },
    { year: '2023', title: "Leadership mondial", img: '2023.jpg' }
  ];

  scrollPercentage = 0;
  private scrollObserver: IntersectionObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      this.initScrollObserver();
      this.initResizeObserver();
      this.createParticles();
    }
  }

  ngOnDestroy(): void {
    if (this.scrollObserver) {
      this.scrollObserver.disconnect();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  onScroll(event: Event): void {
    const el = event.target as HTMLElement;
    const scrollWidth = el.scrollWidth - el.clientWidth;
    const scrolled = el.scrollLeft;
    this.scrollPercentage = scrollWidth > 0 ? (scrolled / scrollWidth) * 100 : 0;
  }

  private initScrollObserver(): void {
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') return;

    const options = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    this.scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, options);

    setTimeout(() => {
      document.querySelectorAll('.animate-on-scroll, .animate-left, .animate-right, .animate-scale').forEach(el => {
        if (this.scrollObserver) {
          this.scrollObserver.observe(el);
        }
      });
    }, 100);
  }

  private initResizeObserver(): void {
    if (!this.isBrowser || typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      // Recalculate on resize if needed
    });

    if (this.timelineScroll?.nativeElement) {
      this.resizeObserver.observe(this.timelineScroll.nativeElement);
    }
  }

  private createParticles(): void {
    if (!this.isBrowser) return;

    const container = document.getElementById('particles');
    if (!container) return;

    // Clear existing particles first
    container.innerHTML = '';

    for (let i = 0; i < 25; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 6 + 's';
      particle.style.animationDuration = (4 + Math.random() * 4) + 's';
      container.appendChild(particle);
    }
  }

  scrollToSection(id: string): void {
    if (!this.isBrowser) return;

    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}