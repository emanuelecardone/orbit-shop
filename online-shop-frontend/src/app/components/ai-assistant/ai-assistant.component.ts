import { HttpClient } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { afterNextRender, Component, effect, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  products?: Product[];
}

interface ChatResponse {
  reply: string;
}

@Component({
  selector: 'app-ai-assistant',
  template: `
    <div class="fixed bottom-6 right-6 z-50">
      @if (isOpen()) {
        <section id="orbit-assistant-chat" class="mb-4 flex h-[min(34rem,calc(100vh-8rem))] w-[min(23rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-3xl border border-cyan-200/20 bg-slate-950/95 shadow-2xl shadow-cyan-950/40 backdrop-blur-xl" aria-label="Assistente Orbit">
          <header class="flex items-center justify-between border-b border-white/10 bg-slate-900/80 px-4 py-3.5">
            <div class="flex items-center gap-3">
              <span class="grid size-9 place-items-center rounded-xl border border-cyan-200/25 bg-cyan-300/10 text-cyan-100">✦</span>
              <div><h2 class="text-sm font-semibold text-white">Orbit Assistant</h2><p class="text-[11px] text-emerald-200">Online · catalogo aggiornato</p></div>
            </div>
            <button type="button" (click)="isOpen.set(false)" class="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Chiudi chat">×</button>
          </header>
          <div class="flex-1 space-y-4 overflow-y-auto p-4" #chatScroll>
            @if (messages().length === 0) {
              <div class="rounded-2xl border border-white/5 bg-slate-900/60 p-3.5 text-sm leading-6 text-slate-300">
                Ciao! Posso aiutarti a esplorare il catalogo, spiegarti login e carrello o guidarti nel checkout test. Come posso aiutarti?
              </div>
              <div class="flex flex-wrap gap-2">
                @for (question of suggestions; track question) {
                  <button type="button" (click)="send(question)" class="rounded-full border border-cyan-200/15 bg-cyan-300/5 px-3 py-2 text-[11px] text-cyan-100 transition hover:bg-cyan-300/10">{{ question }}</button>
                }
              </div>
            }
            @for (message of messages(); track $index) {
              <div class="flex" [class.justify-end]="message.role === 'user'">
                <div class="max-w-[90%] rounded-2xl px-3.5 py-3 text-sm leading-6"
                  [class.bg-cyan-300/10]="message.role === 'user'" [class.text-cyan-50]="message.role === 'user'"
                  [class.bg-slate-900]="message.role === 'assistant'" [class.text-slate-300]="message.role === 'assistant'">
                  <p class="whitespace-pre-line">{{ message.text }}</p>
                  @if (message.products?.length) {
                    <div class="mt-3 space-y-2">
                      @for (product of message.products; track product.id) {
                        <a [routerLink]="['/products', product.id]" (click)="isOpen.set(false)" class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-2.5 text-xs transition hover:border-cyan-200/30">
                          <span class="line-clamp-1 text-slate-100">{{ product.name }} <span class="text-slate-500">· {{ product.category }}</span></span>
                          <span class="shrink-0 text-cyan-200">{{ product.price | number:'1.2-2' }} €</span>
                        </a>
                      }
                    </div>
                  }
                </div>
              </div>
            }
            @if (isThinking()) {
              <div class="flex items-center gap-2 text-xs text-slate-500" role="status"><span class="flex gap-1"><i class="size-1.5 animate-bounce rounded-full bg-cyan-300"></i><i class="size-1.5 animate-bounce rounded-full bg-violet-300 [animation-delay:120ms]"></i><i class="size-1.5 animate-bounce rounded-full bg-fuchsia-300 [animation-delay:240ms]"></i></span> Orbit sta pensando...</div>
            }
          </div>
          <form class="border-t border-white/10 p-3" (submit)="submit($event)">
            <label for="chat-message" class="sr-only">Scrivi un messaggio</label>
            <div class="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 p-1.5 focus-within:border-cyan-200/40">
              <input id="chat-message" [value]="draft()" (input)="draft.set(valueFrom($event))" placeholder="Scrivi un messaggio..."
                class="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-600" [disabled]="isThinking()" />
              <button type="submit" [disabled]="!draft().trim() || isThinking()" class="grid size-9 shrink-0 place-items-center rounded-lg bg-cyan-300 text-slate-950 transition hover:bg-cyan-200 disabled:opacity-40" aria-label="Invia messaggio">↑</button>
            </div>
          </form>
        </section>
      }
      <button type="button" (click)="isOpen.update(open => !open)"
        class="ml-auto flex h-14 items-center gap-3 rounded-full border border-cyan-200/40 bg-gradient-to-r from-slate-950 via-cyan-950 to-violet-950 px-4 text-cyan-50 shadow-lg shadow-cyan-950/40 backdrop-blur transition hover:-translate-y-1 hover:shadow-cyan-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
        [attr.aria-label]="isOpen() ? 'Chiudi assistente AI' : 'Apri assistente AI'" [attr.aria-expanded]="isOpen()" [attr.aria-controls]="isOpen() ? 'orbit-assistant-chat' : null">
        <span class="text-xl text-cyan-100" aria-hidden="true">✦</span>
        <span class="text-sm font-semibold tracking-wide">{{ isOpen() ? 'Chiudi chat' : 'Assistente AI' }}</span>
        @if (!isOpen()) {
          <span class="size-2 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,.6)] motion-safe:animate-pulse motion-reduce:animate-none" aria-hidden="true"></span>
        }
      </button>
    </div>
  `,
  imports: [DecimalPipe, RouterLink],
})
export class AiAssistantComponent {
  private readonly http = inject(HttpClient);
  private readonly productService = inject(ProductService);
  private readonly injector = inject(Injector);
  private readonly chatScroll = viewChild<ElementRef<HTMLDivElement>>('chatScroll');
  readonly isOpen = signal(false);
  readonly isThinking = signal(false);
  readonly draft = signal('');
  readonly messages = signal<ChatMessage[]>([]);
  readonly suggestions = ['Come funziona il sito?', 'Quali prodotti avete?', 'Come provo il pagamento Stripe?', 'Credenziali demo'];

  constructor() {
    effect(() => {
      this.messages();
      this.isThinking();
      if (!this.isOpen() || !this.chatScroll()) return;

      afterNextRender(() => {
        const container = this.chatScroll()?.nativeElement;
        if (container) container.scrollTop = container.scrollHeight;
      }, { injector: this.injector });
    });
  }

  valueFrom(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  submit(event: Event): void {
    event.preventDefault();
    const message = this.draft().trim();
    if (message) this.send(message);
  }

  send(text: string): void {
    const prompt = text.trim();
    if (!prompt || this.isThinking()) return;
    this.messages.update(messages => [...messages, { role: 'user', text: prompt }]);
    this.draft.set('');
    this.isThinking.set(true);
    void this.respond(prompt);
  }

  private async respond(prompt: string): Promise<void> {
    const products = this.productService.products();
    try {
      const history = this.messages().map(message => ({
        role: message.role,
        content: message.text,
      }));
      const response = await firstValueFrom(this.http.post<ChatResponse>(
        `${environment.apiUrl}/ai/chat`,
        { messages: history },
      ));
      const answer = response.reply?.trim();
      if (!answer) throw new Error('Il backend AI ha restituito una risposta vuota.');
      const related = this.relatedProducts(prompt, products);
      const includesCatalog = /(product|catalog|disponibil|avete|mostra)/i.test(prompt);
      this.messages.update(messages => [...messages, {
        role: 'assistant',
        text: answer,
        products: related.length ? related : includesCatalog ? products.slice(0, 8) : [],
      }]);
    } catch {
      const fallback = this.localAnswer(prompt, products);
      this.messages.update(messages => [...messages, {
        role: 'assistant',
        text: `Non riesco a raggiungere l’assistente remoto; ti rispondo con l’assistente locale.\n\n${fallback.text}`,
        products: fallback.products,
      }]);
    } finally {
      this.isThinking.set(false);
    }
  }

  private localAnswer(prompt: string, products: Product[]): Omit<ChatMessage, 'role'> {
    const normalized = prompt.toLocaleLowerCase('it');
    const matchedProducts = this.relatedProducts(prompt, products);
    if (/(pag|stripe|carta|checkout|acquist|ordin)/.test(normalized)) {
      return {
        text: 'Il checkout è una simulazione Stripe in modalità test: apri il carrello e scegli “Procedi al pagamento”. Usa 4242 4242 4242 4242, una scadenza futura come 12/28 e CVC 123. Per provare un rifiuto usa 4000 0000 0000 0002. Nessun addebito reale.',
      };
    }
    if (/(demo|credenzial|login|registr|acced|carrell)/.test(normalized)) {
      return {
        text: 'Puoi esplorare liberamente lo shop e leggere i dettagli senza account. Il login serve solo per aggiungere al carrello; dopo l’accesso tornerai allo shop e l’articolo selezionato verrà aggiunto. Account demo: demo@shop.it / 123456.',
      };
    }
    if (/(vend|vendita|pubblic|inserire.*prodot|mettere.*vendita)/.test(normalized)) {
      return {
        text: 'Per mettere in vendita un articolo, clicca “+ Vendi prodotto” nella barra in alto. Serve aver effettuato il login; se non sei autenticato, ti porterò alla pagina di accesso e poi tornerai automaticamente al modulo di pubblicazione. Inserisci nome, descrizione, prezzo, categoria e quantità; l’immagine è facoltativa.',
      };
    }
    if (/(sito|funzion|iniz|aiut|come)/.test(normalized) && !matchedProducts.length) {
      return {
        text: 'Esplora e filtra i prodotti senza login, apri “Vedi info” per i dettagli e accedi solo quando vuoi aggiungere un articolo al carrello. Il checkout è una simulazione Stripe test, senza addebiti reali. Se vuoi, posso aiutarti a trovare un prodotto dal catalogo.',
      };
    }
    if (/(prodott|catalog|disponibil|avete|mostra)/.test(normalized)) {
      return products.length
        ? { text: 'Ecco il catalogo disponibile. Seleziona un prodotto per aprire la scheda completa.', products: products.slice(0, 8) }
        : { text: 'Il catalogo non è ancora disponibile. Controlla che il backend sia attivo e aggiorna la pagina.' };
    }
    if (matchedProducts.length) {
      return {
        text: `Ecco ${matchedProducts.length === 1 ? 'il prodotto' : 'alcuni prodotti'} del catalogo che potrebbero interessarti. Apri una scheda per vedere disponibilità e dettagli.`,
        products: matchedProducts,
      };
    }
    return {
      text: products.length
        ? 'Posso aiutarti con login, carrello, checkout test o prodotti del catalogo. Prova a chiedermi il nome di un prodotto o la sua categoria.'
        : 'Posso spiegarti login, carrello e checkout test. Il catalogo non è ancora caricato: verifica che il backend sia attivo.',
    };
  }

  private relatedProducts(prompt: string, products: Product[]): Product[] {
    const normalized = prompt.toLocaleLowerCase('it');
    return products.filter(product =>
      `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase('it')
        .split(/\s+/)
        .some(word => word.length > 2 && normalized.includes(word)),
    ).slice(0, 4);
  }

}
