import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ClusterInfo, ConsumerGroupKafka, TopicoKafka } from '../models/kafka-admin';

@Injectable({ providedIn: 'root' })
export class KafkaAdminService {
  private readonly http = inject(HttpClient);

  cluster(): Observable<ClusterInfo> {
    return this.http.get<ClusterInfo>('/api/kafka-admin/cluster');
  }

  listarTopicos(): Observable<TopicoKafka[]> {
    return this.http.get<TopicoKafka[]>('/api/kafka-admin/topicos');
  }

  consumerGroups(): Observable<ConsumerGroupKafka[]> {
    return this.http.get<ConsumerGroupKafka[]>('/api/kafka-admin/grupos');
  }

  detalleTopico(nombre: string): Observable<TopicoKafka> {
    const encoded = encodeURIComponent(nombre);
    return this.http.get<TopicoKafka>(`/api/kafka-admin/topicos/${encoded}`);
  }

  crearTopico(nombre: string, particiones: number, replicacion: number): Observable<{ nombre: string; mensaje: string }> {
    return this.http.post<{ nombre: string; mensaje: string }>('/api/kafka-admin/topicos', {
      nombre,
      particiones,
      replicacion,
    });
  }

  actualizarConfiguracion(nombre: string, configuracion: Map<string, string>): Observable<{ nombre: string; mensaje: string }> {
    return this.http.put<{ nombre: string; mensaje: string }>(`/api/kafka-admin/topicos/${encodeURIComponent(nombre)}/configuracion`, { configuracion });
  }

  aumentarParticiones(nombre: string, total: number): Observable<{ nombre: string; mensaje: string }> {
    return this.http.post<{ nombre: string; mensaje: string }>(`/api/kafka-admin/topicos/${encodeURIComponent(nombre)}/particiones`, { particulas: total });
  }

  eliminarTopico(nombre: string, forzar = false): Observable<any> {
    const params = new HttpParams().set('forzar', forzar ? 'true' : 'false');
    const url = `/api/kafka-admin/topicos/${encodeURIComponent(nombre)}`;
    return this.http.delete(url, { params });
  }
}
