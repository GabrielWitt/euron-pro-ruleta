import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientDBService, Submission } from '../../services/client-db.service';
import { CommonModule } from '@angular/common';
import { EuronFormComponent } from "../euron-form/euron-form.component";

@Component({
  selector: 'app-prize-validation',
  imports: [ReactiveFormsModule, CommonModule, EuronFormComponent],
  templateUrl: './prize-validation.component.html',
  styleUrls: ['./prize-validation.component.scss']
})
export class PrizeValidationComponent {
  @Output() updateUser = new EventEmitter<Submission>();
  @Output() formLoaded = new EventEmitter<void>();
  isVisible = true;
  uploadedImageUrl: string | null = null;
  loading = true;
  error = '';

  form: any;

  constructor(
    private fb: FormBuilder,
    private submissionService: ClientDBService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      image: [null]
    });
  }

  async onEmailChange(event: any) {
    if (this.form.invalid) {
      this.error = 'Verifica el correo e imagen.';
      return;
    }
    const email = event.target.value;
    this.form.patchValue({ email });
    const data = await this.submissionService.checkPrizeByEmail(email);
    if( data.exists && data.imageBase64) {
      this.updateUser.emit(data);
      this.close();
    }
  }

  async onSubmit() {
    if (!this.uploadedImageUrl) {
      this.error = 'Por favor, sube una imagen.';
      return;
    }
    if (this.form.invalid) {
      this.error = 'Verifica el correo e imagen.';
      return;
    }
    this.error = '';
    this.loading = true;

    const submission: Submission = {
      email: '' + this.form.value.email,
      imageBase64: '' + this.uploadedImageUrl,
      prize: null
    };
    console.log('Enviando datos:', submission);

    try {
      const data = await this.submissionService.saveSubmission(submission);
      if (data.wasCreated) {
        this,this.updateUser.emit(data.submission);
        this.uploadedImageUrl = null; // Limpiar imagen después del envío
        this.form.reset();
      } else {
        if(data.submission.prize) {
          alert(`Ya tienes un premio asignado: ${data.submission.prize}`);
        }
        else {
          alert('Ya has enviado tu información, puedes girar la ruleta.');
        }
      }
      this.close();
    } catch (err: any) {
      this.error = err.message || 'Error al enviar la información.';
      console.error('Error al guardar la información:', err);
    } finally {
      this.loading = false;
    }
  }

  close() {
    this.isVisible = false;
  }

  onFormCompleted() {
    this.formLoaded.emit();
    this.isVisible = false;
  }
}