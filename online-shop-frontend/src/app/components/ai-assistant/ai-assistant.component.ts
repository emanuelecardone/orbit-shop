import { HttpClient } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { afterNextRender, Component, effect, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product } from '../../models/product.model';
import { AppPreferencesService } from '../../services/app-preferences.service';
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
        <section id="orbit-assistant-chat" class="mb-4 flex h-[min(34rem,calc(100vh-8rem))] w-[min(23rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-3xl border border-cyan-200/20 bg-slate-950/95 shadow-2xl shadow-cyan-950/40 backdrop-blur-xl" [attr.aria-label]="'ASSISTANT.LABEL' | translate">
          <header class="flex items-center justify-between border-b border-white/10 bg-slate-900/80 px-4 py-3.5">
            <div class="flex items-center gap-3">
              <span class="grid size-9 place-items-center rounded-xl border border-cyan-200/25 bg-cyan-300/10 text-cyan-100">✦</span>
              <div><h2 class="text-sm font-semibold text-white">{{ 'ASSISTANT.LABEL' | translate }}</h2><p class="text-[11px] text-emerald-200">{{ 'ASSISTANT.STATUS' | translate }}</p></div>
            </div>
            <button type="button" (click)="isOpen.set(false)" class="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" [attr.aria-label]="'ASSISTANT.CLOSE' | translate">×</button>
          </header>
          <div class="flex-1 space-y-4 overflow-y-auto p-4" #chatScroll>
            @if (messages().length === 0) {
              <div class="rounded-2xl border border-white/5 bg-slate-900/60 p-3.5 text-sm leading-6 text-slate-300">
                {{ 'ASSISTANT.GREETING' | translate }}
              </div>
              <div class="flex flex-wrap gap-2">
                @for (question of ('ASSISTANT.SUGGESTIONS' | translate); track question) {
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
                          <span class="line-clamp-1 text-slate-100">{{ product.name }} <span class="text-slate-500">· {{ ('CATEGORIES.' + product.category) | translate }}</span></span>
                          <span class="shrink-0 text-cyan-200">{{ product.price | currency:'EUR':'symbol':'1.2-2':locale() }}</span>
                        </a>
                      }
                    </div>
                  }
                </div>
              </div>
            }
            @if (isThinking()) {
              <div class="flex items-center gap-2 text-xs text-slate-500" role="status"><span class="flex gap-1"><i class="size-1.5 animate-bounce rounded-full bg-cyan-300"></i><i class="size-1.5 animate-bounce rounded-full bg-violet-300 [animation-delay:120ms]"></i><i class="size-1.5 animate-bounce rounded-full bg-fuchsia-300 [animation-delay:240ms]"></i></span> {{ 'ASSISTANT.THINKING' | translate }}</div>
            }
          </div>
          <form class="border-t border-white/10 p-3" (submit)="submit($event)">
            <label for="chat-message" class="sr-only">{{ 'ASSISTANT.INPUT_LABEL' | translate }}</label>
            <div class="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 p-1.5 focus-within:border-cyan-200/40">
              <input id="chat-message" [value]="draft()" (input)="draft.set(valueFrom($event))" [placeholder]="'ASSISTANT.INPUT_PLACEHOLDER' | translate"
                class="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-600" [disabled]="isThinking()" />
              <button type="submit" [disabled]="!draft().trim() || isThinking()" class="grid size-9 shrink-0 place-items-center rounded-lg bg-cyan-300 text-slate-950 transition hover:bg-cyan-200 disabled:opacity-40" [attr.aria-label]="'ASSISTANT.SEND' | translate">↑</button>
            </div>
          </form>
        </section>
      }
      <button type="button" (click)="isOpen.update(open => !open)"
        class="ai-assistant-launcher ml-auto flex h-14 items-center gap-3 rounded-full border border-cyan-200/40 bg-gradient-to-r from-slate-950 via-cyan-950 to-violet-950 px-4 text-cyan-50 shadow-lg shadow-cyan-950/40 backdrop-blur transition hover:-translate-y-1 hover:shadow-cyan-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
        [attr.aria-label]="(isOpen() ? 'ASSISTANT.CLOSE_BUTTON' : 'ASSISTANT.OPEN_BUTTON') | translate" [attr.aria-expanded]="isOpen()" [attr.aria-controls]="isOpen() ? 'orbit-assistant-chat' : null">
        <span class="text-xl text-cyan-100" aria-hidden="true">✦</span>
        <span class="hidden text-sm font-semibold tracking-wide sm:inline">{{ (isOpen() ? 'ASSISTANT.CLOSE_BUTTON' : 'ASSISTANT.OPEN_BUTTON') | translate }}</span>
        <span class="text-sm font-semibold tracking-wide sm:hidden">{{ (isOpen() ? 'ASSISTANT.CLOSE_BUTTON' : 'ASSISTANT.OPEN_SHORT') | translate }}</span>
        @if (!isOpen()) {
          <span class="size-2 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,.6)] motion-safe:animate-pulse motion-reduce:animate-none" aria-hidden="true"></span>
        }
      </button>
    </div>
  `,
  imports: [CurrencyPipe, RouterLink, TranslatePipe],
})
export class AiAssistantComponent {
  private readonly http = inject(HttpClient);
  private readonly translate = inject(TranslateService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly productService = inject(ProductService);
  private readonly injector = inject(Injector);
  private readonly chatScroll = viewChild<ElementRef<HTMLDivElement>>('chatScroll');
  readonly isOpen = signal(false);
  readonly isThinking = signal(false);
  readonly draft = signal('');
  readonly messages = signal<ChatMessage[]>([]);
  readonly locale = this.preferences.locale;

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
        { messages: history, language: this.preferences.language() },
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
        text: this.translate.instant('ASSISTANT.REMOTE_FALLBACK', { answer: fallback.text }),
        products: fallback.products,
      }]);
    } finally {
      this.isThinking.set(false);
    }
  }

  private localAnswer(prompt: string, products: Product[]): Omit<ChatMessage, 'role'> {
    const normalized = prompt.toLocaleLowerCase();
    const matchedProducts = this.relatedProducts(prompt, products);
    if (/(pag|pay|stripe|carta|card|checkout|acquist|purchas|ordin|order)/.test(normalized)) {
      return {
        text: this.translate.instant('ASSISTANT.CHECKOUT_HELP'),
      };
    }
    if (/(demo|credential|login|sign.?in|register|account|carrell|cart)/.test(normalized)) {
      return {
        text: this.translate.instant('ASSISTANT.LOGIN_HELP'),
      };
    }
    if (/(vend|sell|listing|list.*product|publish|pubblic|prodotto.*vendita)/.test(normalized)) {
      return {
        text: this.translate.instant('ASSISTANT.SELL_HELP'),
      };
    }
    if (/(sito|website|funzion|work|iniz|start|aiut|help|come|how)/.test(normalized) && !matchedProducts.length) {
      return {
        text: this.translate.instant('ASSISTANT.SITE_HELP'),
      };
    }
    if (/(prodott|product|catalog|disponibil|available|avete|have|mostra|show)/.test(normalized)) {
      return products.length
        ? { text: this.translate.instant('ASSISTANT.CATALOG_READY'), products: products.slice(0, 8) }
        : { text: this.translate.instant('ASSISTANT.CATALOG_EMPTY') };
    }
    if (matchedProducts.length) {
      return {
        text: this.translate.instant(matchedProducts.length === 1 ? 'ASSISTANT.MATCH_ONE' : 'ASSISTANT.MATCH_MANY'),
        products: matchedProducts,
      };
    }
    return {
      text: products.length
        ? this.translate.instant('ASSISTANT.GENERAL_WITH_CATALOG')
        : this.translate.instant('ASSISTANT.GENERAL'),
    };
  }

  private relatedProducts(prompt: string, products: Product[]): Product[] {
    const normalized = prompt.toLocaleLowerCase();
    return products.filter(product =>
      `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase()
        .split(/\s+/)
        .some(word => word.length > 2 && normalized.includes(word)),
    ).slice(0, 4);
  }

}
