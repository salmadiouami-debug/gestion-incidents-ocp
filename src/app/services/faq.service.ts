import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FaqService {
  private apiUrl = 'http://localhost/ton_projet/search_faq.php';

  constructor(private http: HttpClient) {}

  searchFaq(question: string): Observable<{ reponse: string }> {
    return this.http.get<{ reponse: string }>(this.apiUrl, {
      params: { q: question }
    });
  }
}