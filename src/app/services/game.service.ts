import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ClientDBService } from './client-db.service';
import { firstValueFrom, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private specialty: string = '';
  private questionMap: any = {};
  private datesMap: any = {};
  private questionsLoaded = false;
  private prizeMap: any = {};
  private prizesLoaded = false;

  constructor(private http: HttpClient, private dbService: ClientDBService) {
    this.loadQuestions();
  }

  private async loadQuestions() {
    if (this.questionsLoaded && this.prizesLoaded) return;
    try {
      const questions =  await this.dbService.getAllQuestions();
      const availableDates = await this.dbService.getAvailableDates();
      this.questionsLoaded = true;
      this.questionMap = questions;
      this.datesMap = availableDates;
    } catch (error) {
      console.error('Error loading data:', error);
      this.questionsLoaded = false;
      return;
    }
  }

  setSpecialty(specialty: string) {
    this.specialty = specialty;
  }

  getQuestionsForSpecialty() {
    if (!this.specialty || !this.questionMap) return [];

    // If questionMap is an object, not an array, use Object.values
    const items = Array.isArray(this.questionMap) ? this.questionMap : Object.values(this.questionMap);
    // console.log('Items:', items);

    for (const item of items) {
      if (item.name === this.specialty) {
        return item.questions.map((q: any, idx: number) => ({
          question: q.question,
          options: q.options.map((opt: any) => ({
            text: opt.text,
            correct: opt.correct
          }))
        }));
      }
    }
    return [];
  }

  getAvailableDates() {
    if (!this.datesMap) return [];
    return this.datesMap;
  }

  async getPrizesForRoulette(): Promise<string[]> {
    if (!this.prizesLoaded || !this.prizeMap) {
      try {
        const data = await this.dbService.getAllPrizes();
        this.prizesLoaded = true;
        this.prizeMap = data;
      } catch (error) {
        console.error('Error loading prizes:', error);
        this.prizesLoaded = false;
        return [];
      }
    }
    // If prizeMap is an object, not an array, use Object.values
    const items = Array.isArray(this.prizeMap) ? this.prizeMap : Object.values(this.prizeMap);
    let prizes = [];
    for (const item of items) {
      if(item.count > 1) {
        for(let i=0; i < item.count; i++) {
          prizes.push(item.prize);
        }
      } else {
        prizes.push(item.prize);
      }
    }
    prizes = this.orderPrizes(prizes);
    return prizes;
  }

  orderPrizes(prizes: string[]) {
    const shuffled = [...prizes]; // copia para no mutar el original
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  async callApi(email: string): Promise<any> {
    const URL_API = 'https://euronpro-profile.mobilex.tech/api/User';
    const payload = { email,
      identify: "Ecuador - Ruleta EuronPro 2025", 
      language: "ES"
    };
    
    console.log("Payload para a API Euronpro:", payload);
    try {
      const data = await firstValueFrom(
        this.http.post(URL_API, payload, {
          headers: { 'Content-Type': 'application/json' }
        })
      );
      console.log('✅ API Euronpro respondeu com sucesso:', data);
      return data;
    } catch (error) {
      console.error('❌ Falha crítica ao chamar a API Euronpro:', error);
      return null;
    }
  }
}