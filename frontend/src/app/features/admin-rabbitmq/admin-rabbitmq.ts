import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import {
  BindingRabbit,
  ColaRabbit,
  CrearBindingRequest,
  CrearColaRequest,
  CrearExchangeRequest,
  ExchangeRabbit,
  NodoRabbit,
} from '../../core/models/rabbit-admin';
import { RabbitAdminService } from '../../core/services/rabbit-admin.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin-rabbitmq',
  standalone: true,
  imports: [
    MatButton,
    MatFormField,
    MatLabel,
    MatIcon,
    MatInput,
    MatOption,
    MatSelect,
    MatProgressSpinner,
  ],
  templateUrl: './admin-rabbitmq.html',
  styleUrl: './admin-rabbitmq.css',
})
export class AdminRabbitmqComponent {
  private readonly rabbit = inject(RabbitAdminService);
  private readonly toast = inject(ToastService);

  readonly cargando = signal(true);
  readonly error = signal('');
  readonly nodos = signal<NodoRabbit[]>([]);
  readonly colas = signal<ColaRabbit[]>([]);
  readonly exchanges = signal<ExchangeRabbit[]>([]);
  readonly bindings = signal<BindingRabbit[]>([]);

  readonly colaNombre = signal('');
  readonly colaDlx = signal('');
  readonly colaDlrk = signal('');

  readonly exchangeNombre = signal('');
  readonly exchangeTipo = signal<'DIRECT' | 'TOPIC' | 'FANOUT'>('TOPIC');

  readonly bindingExchange = signal('');
  readonly bindingCola = signal('');
  readonly bindingRoutingKey = signal('');

  readonly confirmacionCola = signal<string | null>(null);
  readonly confirmacionExchange = signal<string | null>(null);
  readonly confirmacionBinding = signal<BindingRabbit | null>(null);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      nodos: this.rabbit.nodos(),
      colas: this.rabbit.colas(),
      exchanges: this.rabbit.exchanges(),
      bindings: this.rabbit.bindings(),
    }).subscribe({
      next: ({ nodos, colas, exchanges, bindings }) => {
        this.nodos.set(nodos);
        this.colas.set(colas);
        this.exchanges.set(exchanges);
        this.bindings.set(bindings);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        const mensaje = this.mensajeError(error);
        this.error.set(mensaje);
        this.cargando.set(false);
        this.toast.error(mensaje);
      },
    });
  }

  crearCola(): void {
    const nombre = this.colaNombre().trim();
    const deadLetterExchange = this.colaDlx().trim();
    const deadLetterRoutingKey = this.colaDlrk().trim();

    if (!nombre) {
      this.toast.error('Ingresa un nombre para la cola.');
      return;
    }
    if (deadLetterRoutingKey && !deadLetterExchange) {
      this.toast.error('La routing key de DLQ requiere un exchange de DLQ.');
      return;
    }

    const request: CrearColaRequest = {
      nombre,
      deadLetterExchange: deadLetterExchange || null,
      deadLetterRoutingKey: deadLetterRoutingKey || null,
    };

    this.rabbit.crearCola(request).subscribe({
      next: () => {
        this.toast.exito(`Cola ${nombre} creada.`);
        this.colaNombre.set('');
        this.colaDlx.set('');
        this.colaDlrk.set('');
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  crearExchange(): void {
    const nombre = this.exchangeNombre().trim();
    if (!nombre) {
      this.toast.error('Ingresa un nombre para el exchange.');
      return;
    }

    const request: CrearExchangeRequest = { nombre, tipo: this.exchangeTipo() };

    this.rabbit.crearExchange(request).subscribe({
      next: () => {
        this.toast.exito(`Exchange ${nombre} creado.`);
        this.exchangeNombre.set('');
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  crearBinding(): void {
    const exchange = this.bindingExchange().trim();
    const cola = this.bindingCola().trim();
    const routingKey = this.bindingRoutingKey().trim();

    if (!exchange || !cola) {
      this.toast.error('Selecciona o escribe el exchange y la cola del binding.');
      return;
    }

    const request: CrearBindingRequest = { exchange, cola, routingKey };

    this.rabbit.crearBinding(request).subscribe({
      next: () => {
        this.toast.exito('Binding creado.');
        this.bindingExchange.set('');
        this.bindingCola.set('');
        this.bindingRoutingKey.set('');
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  solicitarEliminarCola(cola: ColaRabbit): void {
    this.confirmacionCola.set(cola.nombre);
    this.confirmacionExchange.set(null);
    this.confirmacionBinding.set(null);
  }

  cancelarEliminarCola(): void {
    this.confirmacionCola.set(null);
  }

  confirmarEliminarCola(cola: ColaRabbit): void {
    this.rabbit.eliminarCola(cola.nombre).subscribe({
      next: () => {
        this.toast.exito(`Cola ${cola.nombre} eliminada.`);
        this.cancelarEliminarCola();
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  solicitarEliminarExchange(exchange: ExchangeRabbit): void {
    this.confirmacionExchange.set(exchange.nombre);
    this.confirmacionCola.set(null);
    this.confirmacionBinding.set(null);
  }

  cancelarEliminarExchange(): void {
    this.confirmacionExchange.set(null);
  }

  confirmarEliminarExchange(exchange: ExchangeRabbit): void {
    this.rabbit.eliminarExchange(exchange.nombre).subscribe({
      next: () => {
        this.toast.exito(`Exchange ${exchange.nombre} eliminado.`);
        this.cancelarEliminarExchange();
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  solicitarEliminarBinding(binding: BindingRabbit): void {
    this.confirmacionBinding.set(binding);
    this.confirmacionCola.set(null);
    this.confirmacionExchange.set(null);
  }

  cancelarEliminarBinding(): void {
    this.confirmacionBinding.set(null);
  }

  confirmarEliminarBinding(binding: BindingRabbit): void {
    this.rabbit.eliminarBinding(binding).subscribe({
      next: () => {
        this.toast.exito('Binding eliminado.');
        this.cancelarEliminarBinding();
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  private mensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const detalle = error.error?.mensaje ?? error.error?.detail ?? error.error?.message;
      if (typeof detalle === 'string' && detalle.trim().length > 0) {
        return detalle;
      }
      return `Error ${error.status}: ${error.statusText || 'no se pudo completar la operación'}`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
