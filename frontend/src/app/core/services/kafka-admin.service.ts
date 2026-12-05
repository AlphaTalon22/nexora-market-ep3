import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ClusterInfo,
  ConsumerGroupKafka,
  GrupoDetalle,
  OperacionResponse,
  TopicoDetalle,
  TopicoKafka,
} from '../models/kafka-admin';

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

  detalleTopico(nombre: string): Observable<TopicoDetalle> {
    const encoded = encodeURIComponent(nombre);
    return this.http.get<TopicoDetalle>(`/api/kafka-admin/topicos/${encoded}`);
  }

  detalleGrupo(id: string): Observable<GrupoDetalle> {
    const encoded = encodeURIComponent(id);
    return this.http.get<GrupoDetalle>(`/api/kafka-admin/grupos/${encoded}`);
  }

  crearTopico(nombre: string, particiones: number, replicacion: number): Observable<OperacionResponse> {
    return this.http.post<OperacionResponse>('/api/kafka-admin/topicos', {
      nombre,
      particiones,
      replicacion,
    });
  }

  actualizarConfiguracion(nombre: string, configuracion: Record<string, string>): Observable<OperacionResponse> {
    return this.http.put<OperacionResponse>(`/api/kafka-admin/topicos/${encodeURIComponent(nombre)}/configuracion`, { configuracion });
  }

  aumentarParticiones(nombre: string, total: number): Observable<OperacionResponse> {
    return this.http.post<OperacionResponse>(`/api/kafka-admin/topicos/${encodeURIComponent(nombre)}/particiones`, { particiones: total });
  }

  eliminarTopico(nombre: string, forzar = false): Observable<void> {
    const url = `/api/kafka-admin/topicos/${encodeURIComponent(nombre)}`;
    const options = forzar ? { params: new HttpParams().set('forzar', 'true') } : {};
    return this.http.delete<void>(url, options);
  }
}
