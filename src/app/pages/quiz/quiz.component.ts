import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { GameService } from '../../services/game.service';
import { AlertBannerComponent } from "../../components/alert-banner/alert-banner.component";
import { CongratsBannerComponent } from "../../components/congrats-banner/congrats-banner.component";
import { CommonModule } from '@angular/common';
import { PrizeValidationComponent } from '../../components/prize-validation/prize-validation.component';

@Component({
  selector: 'app-quiz',
  imports: [RouterModule, CommonModule, AlertBannerComponent, PrizeValidationComponent, CongratsBannerComponent,],
  templateUrl: './quiz.component.html',
  styleUrl: './quiz.component.scss'
})
export class QuizComponent implements OnInit {
  questions: any[] = [];
  currentIndex = 0;
  showAlert = false;
  canGoNext = false;
  showModal = false;
  showCongrats = false;
  messageAlert: string = "";

  constructor(private gameService: GameService, private router: Router) {}

  ngOnInit() {
    this.questions = this.gameService.getQuestionsForSpecialty();
    if (this.questions.length === 0) {
      // Si no hay preguntas, regresa a landing
      this.router.navigate(['/']);
    }
  }

  selectOption(option: any) {
    this.showAlert = false;
    if (option.correct) {
      this.showAlert = false;
      this.canGoNext = true;
    } else {
      this.showAlert = true;
      setTimeout(() => {
        this.showAlert = false;
      }, 3000);
      this.canGoNext = false;
    }
  }

  nextQuestion() {
    if (!this.canGoNext) return;

    this.showAlert = false;
    this.canGoNext = false;
    if(this.currentIndex + 1 >= this.questions.length){
      // Fin del quiz, ir a ruleta
      //this.router.navigateByUrl('/ruleta');
      this.openModal();
    } else { this.currentIndex++; }
  }
  
  handleUserUpdate(user: any) {
    this.showModal = false;
    this.showCongrats = true;
    this.messageAlert = '¡Ruleta desbloqueada! ¡A girar!';
  }

  openModal() { this.showModal = true; }

  closeModal() { this.showModal = false; }

  closeAlert() { this.showAlert = false; }

  closeCongrats() { this.showCongrats = false; }

  loadPrizes(){ 
      this.showCongrats = true;
      this.messageAlert = '¡Ruleta desbloqueada! ¡A girar!';
  }
}