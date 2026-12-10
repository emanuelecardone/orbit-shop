import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: number;
  message: string;
  kind: ToastKind;
  params?: Record<string, string | number>;
  leaving?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);
  private sequence = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(message: string, kind: ToastKind = 'info', params?: Record<string, string | number>): void {
    const id = ++this.sequence;
    this.messages.update(messages => [...messages, { id, message, kind, params }]);
    this.timers.set(id, setTimeout(() => this.dismiss(id), 3500));
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) clearTimeout(timer);
    if (!this.messages().some(message => message.id === id && !message.leaving)) return;
    this.messages.update(messages => messages.map(message => message.id === id ? { ...message, leaving: true } : message));
    this.timers.set(id, setTimeout(() => {
      this.messages.update(messages => messages.filter(message => message.id !== id));
      this.timers.delete(id);
    }, 220));
  }
}
