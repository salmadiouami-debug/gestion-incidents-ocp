import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { timeout, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-assistant-ia',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './assistant-ia.component.html',
  styleUrls: ['./assistant-ia.component.css']
})
export class AssistantIaComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private messagesContainer!: ElementRef;

  userInput: string = '';
  messages: Message[] = [];
  isTyping: boolean = false;

  private apiUrl = 'http://localhost/api_ocp/search_faq.php';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.messages.push({
      sender: 'assistant',
      text: `Bonjour ! Je suis l’Assistant IA OCP. N’hésitez pas à me poser toutes vos questions. Comment puis-je vous aider ?`,
      timestamp: new Date()
    });
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  sendMessage(): void {
    if (!this.userInput.trim()) return;

    const text = this.userInput;
    this.messages.push({
      sender: 'user',
      text: text,
      timestamp: new Date()
    });

    this.userInput = '';
    this.isTyping = true;

    this.http.get<any>(this.apiUrl, {
      params: { q: text }
    }).pipe(
      timeout(3000),
      catchError(() => of({
        trouve: false,
        reponse: "Le serveur FAQ met du temps à répondre. Veuillez réessayer plus tard."
      }))
    ).subscribe({
      next: (data) => {
        this.isTyping = false;
        
        if (data && data.trouve) {
          this.messages.push({
            sender: 'assistant',
            text: data.reponse,
            timestamp: new Date()
          });
        } else {
          this.messages.push({
            sender: 'assistant',
            text: "Désolé, je ne trouve pas de réponse à cette question dans la base de connaissances OCP.",
            timestamp: new Date()
          });
        }
      },
      error: () => {
        this.isTyping = false;
        this.messages.push({
          sender: 'assistant',
          text: "Une erreur de connexion est survenue. Veuillez réessayer plus tard.",
          timestamp: new Date()
        });
      }
    });
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.warn('Scroll to bottom failed:', err);
    }
  }
}