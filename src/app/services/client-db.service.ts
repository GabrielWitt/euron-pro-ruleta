import { HttpClient } from '@angular/common/http';
import { Injectable, NgZone, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  updateDoc,
  query,
  where,
  getDocs,
  setDoc,
  doc,
  getFirestore
} from '@angular/fire/firestore';
import { map, Observable } from 'rxjs';
import { setLogLevel, LogLevel } from "@angular/fire";

export interface Submission {
  id?: string;
  email: string;
  imageBase64: string;
  prize: string | null;
  exists?: boolean;
}

export interface prizeItem {
  count: number;
  prize: string;
}

@Injectable({ providedIn: 'root' })
export class ClientDBService {
  private collectionRef;

  constructor(private firestore: Firestore, private zone: NgZone, private http: HttpClient) {
    setLogLevel(LogLevel.VERBOSE);
    this.collectionRef = collection(this.firestore, 'submissions');
  }

  // ✅ Devuelve objeto con bandera de creación
  async saveSubmission(data: Submission): Promise<{ wasCreated: boolean; submission: Submission }> {
    const result = await this.checkPrizeByEmail(data.email);

    if (result.exists && result.prize !== null) {
      throw new Error('User already has a prize assigned.');
    }

    if (result.exists && result.prize === null) {
      // Usuario ya está en la DB pero sin premio, no lo volvemos a guardar
      return { wasCreated: false, submission: result };
    }

    // Si no hay ningún registro, guardamos
    const docRef = await addDoc(this.collectionRef, data);
    const newSubmission = { id: docRef.id, ...data };
    return { wasCreated: true, submission: newSubmission };
  }

  async checkPrizeByEmail(email: string): Promise<Submission> {
    const q = query(this.collectionRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { exists: false, prize: null, email: '', imageBase64: '' };
    }

    for (const doc of querySnapshot.docs) {
      const data = doc.data() as Submission;
      if (data.prize !== null && data.prize !== undefined) {
        return { exists: true, ...data };
      }
    }

    const doc = querySnapshot.docs[0];
    const data = doc.data() as Submission;
    return { exists: true, id: doc.id, ...data };
  }

  async updatePrizeByEmail(email: string, newPrize: string): Promise<void> {
    const q = query(this.collectionRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('No submission found for this email');
    }

    const updatePromises = querySnapshot.docs.map(docSnap =>
      updateDoc(docSnap.ref, { prize: newPrize })
    );

    await Promise.all(updatePromises);
  }

  async getAllQuestions(): Promise<any> {
    const questionsRef = collection(this.firestore, 'Questions');
    const q = query(questionsRef);
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      throw new Error('No questions found');
    }
    return querySnapshot.docs.map(doc => doc.data());
  }

  async getAllPrizes(): Promise<any> {
    return this.zone.runOutsideAngular(async () => {
      try {
        const db = getFirestore();
        const querySnapshot = await getDocs(collection(db, 'prizes'));
        return querySnapshot.docs.map(doc => doc.data());
      } catch (error) {
        console.error('Error fetching all prizes:', error);
        throw new Error('Error fetching all prizes');
      }
    });
  }

  private questionsUrl = '/assets/questions.json';

  // Método para guardar las especialidades y sus preguntas desde el JSON
  saveAllSpecialties(): void {
    this.getQuestions().subscribe(questionsList => {
      for(const specialty of questionsList) {
        const specialtyName = Object.keys(specialty)[0];
        const questions = specialty[specialtyName];
        this.saveSpecialty(specialtyName, questions).then(() => {
          console.log(`Specialty ${specialtyName} saved successfully.`);
        }).catch(error => {
          console.error(`Error saving specialty ${specialtyName}:`, error);
        });
      }
    });
  }

  getQuestions(): Observable<any> {
    return this.http.get<any>(this.questionsUrl).pipe(
      map(data => this.shuffleQuiz(data)) // aplicamos shuffle al cargar
    );
  }

  private shuffleArray<T>(array: T[]): T[] {
    return array
      .map(value => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }

  private shuffleQuiz(quiz: any) {
    return quiz.map((category: any) => {
      const [categoryName, questions] = Object.entries(category)[0];

      const shuffledQuestions = (questions as any[]).map((q: any) => {
        const shuffledOptions = this.shuffleArray(q.options);

        const relabeledOptions = shuffledOptions.map((opt, index) => {
          const label = String.fromCharCode(65 + index);
          return {
            text: (opt as { text: string }).text.replace(/^[A-C]\)\s*/, `${label}) `),
            correct: (opt as { correct: boolean }).correct
          };
        });

        return { ...q, options: relabeledOptions };
      });

      return { [categoryName]: shuffledQuestions };
    });
  }

  async saveSpecialty(name: string, questions: any[]): Promise<void> {
    const questionsCollection = collection(this.firestore, 'Questions');
    const docRef = doc(questionsCollection, name);
    return setDoc(docRef, {
      name,
      questions
    });
  }

  async getAvailableDates() {
    const datesRef = collection(this.firestore, 'dates');
      const q = query(datesRef);
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        throw new Error('No questions found');
      }
      return querySnapshot.docs.map(doc => doc.data());
  }
}
