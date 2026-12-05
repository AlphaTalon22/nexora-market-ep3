import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BindingRabbit,
  ColaRabbit,
  CrearBindingRequest,
  CrearColaRequest,
  CrearExchangeRequest,
  ExchangeRabbit,
  NodoRabbit,
} from '../models/rabbit-admin';

@Injectable({ providedIn: 'root' })
export class RabbitAdminService {
  private readonly http = inject(HttpClient);

  nodos(): Observable<NodoRabbit[]> {
    return this.http.get<NodoRabbit[]>('/api/rabbit-admin/nodes');
  }

  colas(): Observable<ColaRabbit[]> {
    return this.http.get<ColaRabbit[]>('/api/rabbit-admin/queues');
  }

  exchanges(): Observable<ExchangeRabbit[]> {
    return this.http.get<ExchangeRabbit[]>('/api/rabbit-admin/exchanges');
  }

  bindings(): Observable<BindingRabbit[]> {
    return this.http.get<BindingRabbit[]>('/api/rabbit-admin/bindings');
  }

  crearCola(request: CrearColaRequest): Observable<ColaRabbit> {
    return this.http.post<ColaRabbit>('/api/rabbit-admin/queues', request);
  }

  eliminarCola(nombre: string): Observable<void> {
    return this.http.delete<void>(`/api/rabbit-admin/queues/${encodeURIComponent(nombre)}`);
  }

  crearExchange(request: CrearExchangeRequest): Observable<ExchangeRabbit> {
    return this.http.post<ExchangeRabbit>('/api/rabbit-admin/exchanges', request);
  }

  eliminarExchange(nombre: string): Observable<void> {
    return this.http.delete<void>(`/api/rabbit-admin/exchanges/${encodeURIComponent(nombre)}`);
  }

  crearBinding(request: CrearBindingRequest): Observable<BindingRabbit> {
    return this.http.post<BindingRabbit>('/api/rabbit-admin/bindings', request);
  }

  eliminarBinding(request: CrearBindingRequest): Observable<void> {
    const params = new HttpParams()
      .set('cola', request.cola)
      .set('exchange', request.exchange)
      .set('routingKey', request.routingKey);
    return this.http.delete<void>('/api/rabbit-admin/bindings', { params });
  }
}
