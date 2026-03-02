import { Component, ViewChild } from '@angular/core';
import { PrizeValidationComponent } from '../../components/prize-validation/prize-validation.component';
import { CommonModule } from '@angular/common';
import { Submission } from '../../services/client-db.service';
import { AlertBannerComponent } from '../../components/alert-banner/alert-banner.component';
import { CongratsBannerComponent } from '../../components/congrats-banner/congrats-banner.component';
import { Router } from '@angular/router';
import { GameService } from '../../services/game.service';
import { PrizeWheelComponent } from "../../components/prize-wheel/prize-wheel.component";

@Component({
  selector: 'app-roulette',
  imports: [PrizeValidationComponent, AlertBannerComponent, CongratsBannerComponent, CommonModule, PrizeWheelComponent],
  templateUrl: './roulette.component.html',
  styleUrl: './roulette.component.scss'
})
export class RouletteComponent {
  @ViewChild(PrizeWheelComponent) wheel!: PrizeWheelComponent;
  prizes: string[] = [];
  colors = ['#00cbb3', '#ffffff', '#202020', '#00cbb3', '#ffffff', '#202020', '#00cbb3', '#90f1c2'];

  showModal = false;
  showAlert = false;
  showCongrats = false;
  messageAlert: string = "";
  spin: boolean = false;
  ShowWheel: boolean = false;

  user: Submission= {
    email: '',
    imageBase64: '',
    prize: null,
  };

  constructor( private gameService: GameService, private router: Router) {
  }

  ngOnInit() {
    const now = new Date().getTime();
    const dates = this.gameService.getAvailableDates();
    if(dates.length === 0) { 
      const start = dates[0].start_date.seconds * 1000 + dates[0].start_date.nanoseconds / 1_000_000;
      const end = dates[0].end_date.seconds * 1000 + dates[0].end_date.nanoseconds / 1_000_000;
      this.ShowWheel = now >= start && now <= end; 
    }
  }

  async loadPrizes() {
    this.prizes = await this.gameService.getPrizesForRoulette();
    this.spin = true;
    this.messageAlert = '¡Ruleta desbloqueada! ¡A girar!';
    this.showCongrats = true;
  }

  openModal() { this.showModal = true; }

  closeModal() { this.showModal = false; }

  closeAlert() { this.showAlert = false; }

  closeCongrats() { this.showCongrats = false; }

  spinWheel() {
    if (this.wheel) { this.wheel.spinWheel(); }
  }

  handleUserUpdate(user: Submission) {
    this.user = user;
    if(this.user.email && this.user.imageBase64) {
      this.showModal = false;
      this.showCongrats = true;
      this.messageAlert = '¡Ruleta desbloqueada! ¡A girar!';
    }
  }

  handlePrizeSelected(prize: string) {
    this.user.prize = prize;
    this.messageAlert = `¡Felicidades! Has ganado: ${prize}. Ve con esta pantalla al stand para reclamarlo.`;
    this.showAlert = true;
  }

  clickToStart() {
    if(this.user.prize){ 
      this.messageAlert = `Tu premio es: ${this.user.prize}`;
      this.showAlert = true;
      return;
    }
    if(this.spin) {
      this.spinWheel();
    } else {
      this.openModal();
    }
  }

  backToStart() {
    if(this.showAlert) return
    this.router.navigate(['/']);
  }

  ngOnDestroy() {
      this.user = {
        email: '',
        imageBase64: '',
        prize: null,
      };
  }


  addShowFlag(items: Item[]): Item[] {
    const now = new Date().getTime();

    return items.map(item => {
      const start = item.start_date.seconds * 1000 + item.start_date.nanoseconds / 1_000_000;
      const end = item.end_date.seconds * 1000 + item.end_date.nanoseconds / 1_000_000;

      const show = now >= start && now <= end;

      return { ...item, show };
    });
  }
}

type FirestoreTimestamp = {
  seconds: number;
  nanoseconds: number;
};

type Item = {
  start_date: FirestoreTimestamp;
  end_date: FirestoreTimestamp;
  show?: boolean;
};
