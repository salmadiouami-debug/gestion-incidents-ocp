// chatbot.service.ts — Service Angular avec RAG intégré
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface ChatMessage {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  solutions?: RagSolution[];
}

export interface RagSolution {
  id: number;
  subject: string;
  answer: string;
  type: string;
  priority: string;
  tags: string[];
  confidence: number;
}

export interface ChatResponse {
  message: string;
  step: 'idle' | 'collecting' | 'confirm' | 'done';
  ticketDraft?: TicketDraft;
  showSolutions?: boolean;
  solutions?: RagSolution[];
  rag_count?: number;
}

export interface TicketDraft {
  titre: string;
  description: string;
  categorie: string;
  priorite: string;
  statut: string;
}

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private apiUrl = environment.apiUrl;
  private sessionId = this.generateSessionId();

  constructor(private http: HttpClient) { }

  // ── Envoyer message (RAG + Claude) ──────────────────────────────────
  sendMessage(
    message: string,
    step: string,
    ticketDraft: Partial<TicketDraft>,
    userId?: number
  ): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(
      `${this.apiUrl}/chatbot/message.php`,
      { message, step, ticket_draft: ticketDraft, session_id: this.sessionId, user_id: userId }
    ).pipe(
      catchError(() => of({
        message: "Le service IA est temporairement indisponible. Veuillez réessayer.",
        step: 'idle' as const
      }))
    );
  }

  // ── Recherche RAG directe (pour suggestions en temps réel) ──────────
  searchRAG(query: string): Observable<{ results: RagSolution[]; count: number }> {
    return this.http.get<{ results: RagSolution[]; count: number }>(
      `${this.apiUrl}/rag/search.php?q=${encodeURIComponent(query)}`
    ).pipe(catchError(() => of({ results: [], count: 0 })));
  }

  // ── Créer un ticket ──────────────────────────────────────────────────
  createTicket(ticket: TicketDraft): Observable<{ ticket_id: string; success: boolean }> {
    return this.http.post<{ ticket_id: string; success: boolean }>(
      `${this.apiUrl}/tickets/create.php`, ticket
    );
  }

  // ── Historique de la session ─────────────────────────────────────────
  getChatHistory(): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(
      `${this.apiUrl}/chatbot/history.php?session_id=${this.sessionId}`
    ).pipe(catchError(() => of([])));
  }

  private generateSessionId(): string {
    return 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}