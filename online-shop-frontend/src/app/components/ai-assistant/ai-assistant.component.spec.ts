import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { AiAssistantComponent } from './ai-assistant.component';

describe('AiAssistantComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AiAssistantComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('labels the chat launcher as the AI assistant', () => {
    const fixture = TestBed.createComponent(AiAssistantComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[aria-label="Apri assistente AI"]') as HTMLButtonElement;

    expect(button.textContent).toContain('Assistente AI');
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('sends message history to the backend and displays response.reply', async () => {
    const fixture = TestBed.createComponent(AiAssistantComponent);
    const component = fixture.componentInstance;

    component.send('Ciao, cosa vendete?');
    const request = http.expectOne(`${environment.apiUrl}/ai/chat`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      messages: [{ role: 'user', content: 'Ciao, cosa vendete?' }],
    });
    request.flush({ reply: 'Abbiamo diversi prodotti tech.' });
    await fixture.whenStable();

    expect(component.messages()[1]).toMatchObject({
      role: 'assistant',
      text: 'Abbiamo diversi prodotti tech.',
    });
  });

  it('falls back to localAnswer when the backend cannot respond', async () => {
    const fixture = TestBed.createComponent(AiAssistantComponent);
    const component = fixture.componentInstance;

    component.send('Come funziona il sito?');
    http.expectOne(`${environment.apiUrl}/ai/chat`).error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(component.messages()[1]?.text).toContain('assistente locale');
    expect(component.messages()[1]?.text).toContain('Esplora e filtra i prodotti senza login');
  });

  it('scrolls the open chat to the latest messages', async () => {
    const fixture = TestBed.createComponent(AiAssistantComponent);
    const component = fixture.componentInstance;
    component.isOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const chat = fixture.nativeElement.querySelector('.overflow-y-auto') as HTMLDivElement;
    Object.defineProperty(chat, 'scrollHeight', { configurable: true, value: 720 });
    component.send('Ciao');
    const request = http.expectOne(`${environment.apiUrl}/ai/chat`);
    request.flush({ reply: 'Ciao! Come posso aiutarti?' });
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(chat.scrollTop).toBe(720);
  });
});
