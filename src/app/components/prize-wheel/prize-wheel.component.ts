import { Component, ElementRef, ViewChild, AfterViewInit, Output, EventEmitter, Input } from '@angular/core';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-prize-wheel',
  imports: [],
  templateUrl: './prize-wheel.component.html',
  styleUrl: './prize-wheel.component.scss'
})
export class PrizeWheelComponent implements AfterViewInit {
  @ViewChild('wheelCanvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  @Output() prizeSelected = new EventEmitter<string>();
  @Input() prizes: string[] = ['CUADERNO', 'CUADERNO', 'CUADERNO', 'CUADERNO', 'CUADERNO', 'CUADERNO', 'CUADERNO', 'SIGUE PARTICIPANDO'];

  ctx!: CanvasRenderingContext2D;
  size = 400;
  angle = 0;
  spinning = false;

  colors: string[] = [];
  segments = 0;
  baseColors = ['#00cbb3', '#ffffff', '#202020', '#00cbb3', '#ffffff', '#202020', '#00cbb3', '#90f1c2'];

  constructor(private game: GameService) { }

  ngAfterViewInit() {
    this.ctx = this.canvas.nativeElement.getContext('2d')!;
    this.loadPrizes();
  }

  async loadPrizes() {
    this.prizes = await this.game.getPrizesForRoulette();
    this.segments = this.prizes.length;
    this.colors = this.prizes.map((_, i) => this.baseColors[i % this.baseColors.length]);

    this.drawWheel();
  }

  drawWheel() {
    const radius = this.size / 2;
    const angleStep = (2 * Math.PI) / this.segments;
    this.ctx.clearRect(0, 0, this.size, this.size);

    for (let i = 0; i < this.segments; i++) {
      const startAngle = i * angleStep;
      const endAngle = startAngle + angleStep;

      this.ctx.beginPath();
      this.ctx.moveTo(radius, radius);
      this.ctx.arc(radius, radius, radius, startAngle, endAngle);
      this.ctx.fillStyle = this.colors[i];
      this.ctx.fill();

      this.ctx.save();
      this.ctx.translate(radius, radius);
      this.ctx.rotate(startAngle + angleStep / 2);
      this.ctx.textAlign = 'right';
      this.ctx.fillStyle = this.colors[i] === '#202020' ? '#ffffff' : '#000000';
      this.ctx.font = 'bold 14px sans-serif';
      
      if (this.prizes[i] === 'Sigue Participando' || this.prizes[i] === 'SIGUE PARTICIPANDO') {
        this.ctx.fillText('Sigue', radius - 10, -15);
        this.ctx.fillText('Participando', radius - 10, 15);
      } else {
        this.ctx.fillText(this.prizes[i], radius - 10, 0);
      }

      this.ctx.restore();
    }
  }

  drawRotatedWheel() {
    this.ctx.save();
    const radius = this.size / 2;
    this.ctx.clearRect(0, 0, this.size, this.size);
    this.ctx.translate(radius, radius);
    this.ctx.rotate(this.angle);
    this.ctx.translate(-radius, -radius);
    this.drawWheel();
    this.ctx.restore();
  }

  spinWheel() {
    if (this.spinning) return;
    this.spinning = true;

    const spinAngle = 360 * 5 + Math.floor(Math.random() * 360);
    const targetRotation = (spinAngle * Math.PI) / 180;

    let current = 0;
    const step = targetRotation / 100;

    const interval = setInterval(() => {
      this.angle += step;
      this.drawRotatedWheel();
      current += step;

      if (current >= targetRotation) {
        clearInterval(interval);
        this.spinning = false;

        const normalizedAngle = this.angle % (2 * Math.PI);
        const segmentAngle = (2 * Math.PI) / this.segments;
        const index = Math.floor((2 * Math.PI - normalizedAngle + segmentAngle / 2) / segmentAngle) % this.segments;
        const prizeWon = this.prizes[index];

        // Emitimos el premio hacia el componente padre
        this.prizeSelected.emit(prizeWon);
      }
    }, 16);
  }
}