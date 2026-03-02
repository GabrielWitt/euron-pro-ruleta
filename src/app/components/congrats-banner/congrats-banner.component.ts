import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-congrats-banner',
  imports: [CommonModule],
  templateUrl: './congrats-banner.component.html',
  styleUrl: './congrats-banner.component.scss'
})
export class CongratsBannerComponent {
  @Output() close = new EventEmitter<void>();
  @Input() alertText: string = 'DISFRUTA Y ACCEDE A CONTENIDO MÉDICO EXCLUSIVO.'; // Default text

  constructor() { }

  goToSpinWheel(): void { this.close.emit(); }
}
