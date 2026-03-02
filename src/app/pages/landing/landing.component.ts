import { Component, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { GameService } from '../../services/game.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent {
  specialties: string[] = ['Cardiología', 'Gastroenterología', 'Ginecología', 'Pediatría', 'Traumatología', 'Urología'];
  currentIndex = 0;
  itemsToShow: number = 5;

  constructor(private gameService: GameService, private router: Router) {}

  ngOnInit() {
    this.updateItemsToShow(window.innerWidth);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    const width = (event.target as Window).innerWidth;
    this.updateItemsToShow(width);
  }

  updateItemsToShow(width: number) {
    this.itemsToShow = width < 768 ? 3 : 5; // Puedes ajustar el breakpoint según tu diseño
  }

  get displaySpecialties(): string[] {
    const half = Math.floor(this.itemsToShow / 2);
    const total = this.specialties.length > 0 ? this.specialties.length : 11; // Evitar división por cero
    const result = [];


    for (let i = -half; i <= half; i++) {
      const index = (this.currentIndex + i + total) % total;+
      result.push(this.specialties[index]);
    }

    return result;
  }

  get selectedSpecialty(): string {
    return this.specialties[this.currentIndex];
  }

  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.specialties.length) % this.specialties.length;
  }

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.specialties.length;
  }

  selectSpecialtyByClick(clickedSpecialty: string) {
    const index = this.specialties.findIndex(s => s === clickedSpecialty);
    if (index !== -1) {
      this.currentIndex = index;
    }
  }

  startQuiz() {
    this.gameService.setSpecialty(this.selectedSpecialty);
    this.router.navigate(['/quiz']);
  }
}