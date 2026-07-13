import { Component, OnInit, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotService, ChatMessage, RagSolution, TicketDraft } from './chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss']
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  messages: ChatMessage[] = [];
  newMessage: string = '';
  currentStep: 'idle' | 'collecting' | 'confirm' | 'done' = 'idle';
  ticketDraft: Partial<TicketDraft> = {};
  isLoading: boolean = false;
  userId: number = 4; // Par défaut Ahmed Tazi d l-Kaggle (Bédlih 3la 7sab session dyalk)

  constructor(private chatbotService: ChatbotService) { }

  ngOnInit(): void {
    // Afficher un message de bienvenue automatique
    this.messages.push({
      role: 'bot',
      content: 'Bonjour ! Je suis l\'assistant intelligent d\'OCP. Décrivez-moi votre incident ou problème technique.',
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  // ── Envoyer Message ─────────────────────────────────────────────────
  onSubmit(): void {
    if (!this.newMessage.trim() || this.isLoading) return;

    const userText = this.newMessage.trim();
    this.newMessage = '';

    // 1. Ajouter le message de l'utilisateur à l'écran
    this.messages.push({
      role: 'user',
      content: userText,
      timestamp: new Date()
    });

    this.isLoading = true;

    // 2. Appeler l'API Backend via le Service
    this.chatbotService.sendMessage(userText, this.currentStep, this.ticketDraft, this.userId)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          this.currentStep = response.step;

          // Mettre à jour le draft du ticket si l'IA a extrait des infos
          if (response.ticketDraft) {
            this.ticketDraft = { ...this.ticketDraft, ...response.ticketDraft };
          }

          // Ajouter la réponse du bot
          this.messages.push({
            role: 'bot',
            content: response.message,
            timestamp: new Date(),
            solutions: response.showSolutions ? response.solutions : undefined
          });
        },
        error: () => {
          this.isLoading = false;
          this.messages.push({
            role: 'bot',
            content: 'Une erreur est survenue lors de la communication avec le serveur.',
            timestamp: new Date()
          });
        }
      });
  }

  // ── Confirmer et créer le ticket final ──────────────────────────────
  confirmTicketCreation(): void {
    if (!this.ticketDraft.titre || !this.ticketDraft.description) return;

    this.isLoading = true;
    const finalTicket: TicketDraft = {
      titre: this.ticketDraft.titre,
      description: this.ticketDraft.description,
      categorie: this.ticketDraft.categorie || 'Autre',
      priorite: this.ticketDraft.priorite || 'Moyenne',
      statut: 'Ouvert'
    };

    this.chatbotService.createTicket(finalTicket).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success) {
          this.currentStep = 'done';
          this.messages.push({
            role: 'bot',
            content: `✅ Ticket créé avec succès ! Numéro de référence : **${res.ticket_id}**. Nos techniciens vont le prendre en charge.`,
            timestamp: new Date()
          });
          this.ticketDraft = {}; // Reset draft
        }
      },
      error: () => {
        this.isLoading = false;
        this.messages.push({
          role: 'bot',
          content: 'Impossible de créer le ticket pour le moment.',
          timestamp: new Date()
        });
      }
    });
  }

  // ── Annuler le processus ────────────────────────────────────────────
  cancelTicket(): void {
    this.currentStep = 'idle';
    this.ticketDraft = {};
    this.messages.push({
      role: 'bot',
      content: 'Création annulée. En quoi puis-je vous aider d\'autre ?',
      timestamp: new Date()
    });
  }

  // ── Défiler vers le bas automatiquement ──────────────────────────────
  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) { }
  }
}