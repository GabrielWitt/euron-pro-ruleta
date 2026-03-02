import { Routes } from '@angular/router';
import { LandingComponent } from './pages/landing/landing.component';
import { QuizComponent } from './pages/quiz/quiz.component';
import { RouletteComponent } from './pages/roulette/roulette.component';

export const routes: Routes = [
    {path: '', component: LandingComponent},
    {path: 'quiz', component: QuizComponent},
    {path: 'ruleta', component: RouletteComponent},
    {path: '**', redirectTo: ''} // Redirect any unknown paths to the landing page
];
