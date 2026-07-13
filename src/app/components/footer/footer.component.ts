import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class FooterComponent implements OnInit {
  
  currentYear!: number;

  ngOnInit(): void {
    this.currentYear = new Date().getFullYear();
  }

  onSubscribe(event: Event): void {
    event.preventDefault();
    
    const form = event.target as HTMLFormElement;
    const input = form.querySelector('input[type="email"]') as HTMLInputElement;
    
    if (input && input.value) {
      console.log('Email inscrit:', input.value);
      alert('Merci pour votre inscription à notre newsletter !');
      form.reset();
    }
  }
}