import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, Output, Renderer2 } from '@angular/core';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-euron-form',
  imports: [CommonModule],
  templateUrl: './euron-form.component.html',
  styleUrl: './euron-form.component.scss'
})
export class EuronFormComponent implements AfterViewInit {
  @Output() formLoaded = new EventEmitter<void>();
  loading = true;

  constructor(private renderer: Renderer2, private el: ElementRef, private service: GameService) { }

  ngAfterViewInit(): void {
    // Cargar el script de forms2 solo si no existe
    if (!document.querySelector('script[src="//4web.eurofarma.com.br/js/forms2/js/forms2.min.js"]')) {
      const script = this.renderer.createElement('script');
      script.src = '//4web.eurofarma.com.br/js/forms2/js/forms2.min.js';
      script.onload = () => {
        this.loadForm();
      };
      this.renderer.appendChild(document.body, script);
    } else {
      this.loadForm();
    }
  }
  
  private loadForm(): void {
    let that = this;
    const interval = setInterval(() => {
      const MktoForms2 = (window as any).MktoForms2;
      if (MktoForms2) {
        clearInterval(interval);

        MktoForms2.loadForm(
          "//4web.eurofarma.com.br",
          "142-QVB-501",
          6497,
          (form: any) => {
            // remueve la hoja de estilos inline que Marketo inyecta
            form.getFormElem().find("style").remove();
            // añade una clase para scope si lo prefieres
            form.getFormElem().addClass("euron-theme");
            this.loading = false;

            // Personalización opcional del texto
            const htmlTextEl = form.getFormElem().find('.mktoHtmlText');
            if (htmlTextEl.length) {
              htmlTextEl.css({ color: '#fff' });
            }

            console.log('Formulario cargado correctamente');

            // Captura envío exitoso y llama a la API
            form.onSuccess((values: any, followUpUrl: string) => {
              console.log("✅ Formulario enviado ao Marketo com sucesso. Acionando API Euronpro.", values);

              // Apenas dispara a função da API, mas não a espera (deixa rodar em segundo plano)
              that.service.callApi(values.Email);

              // O código abaixo executa imediatamente, liberando o formulário do Marketo
              this.formLoaded.emit();
              return false;
            });
          }
        );
      }
    }, 300);
  }
}