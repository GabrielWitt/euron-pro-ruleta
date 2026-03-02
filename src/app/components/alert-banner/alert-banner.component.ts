import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-alert-banner',
  imports: [CommonModule],
  templateUrl: './alert-banner.component.html',
  styleUrl: './alert-banner.component.scss'
})
export class AlertBannerComponent {
  @Output() close = new EventEmitter<void>();
  @Input() message: string = '¡Ocurrió un error!';
  @Input() show: boolean = false;
  @Input() prize: string | null = null;
  @Input() showCloseButton = false;

  onClose() { this.close.emit(); }
}
