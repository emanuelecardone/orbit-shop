import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AiAssistantComponent } from './components/ai-assistant/ai-assistant.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ToastComponent } from './components/toast/toast.component';

@Component({
  imports: [RouterOutlet, NavbarComponent, ToastComponent, AiAssistantComponent],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
}
