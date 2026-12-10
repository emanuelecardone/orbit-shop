import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AiAssistantComponent } from './components/ai-assistant/ai-assistant.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { PreferencesComponent } from './components/preferences/preferences.component';
import { ToastComponent } from './components/toast/toast.component';
import { AppPreferencesService } from './services/app-preferences.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [RouterOutlet, NavbarComponent, PreferencesComponent, ToastComponent, AiAssistantComponent, TranslatePipe],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  readonly preferences = inject(AppPreferencesService);
}
