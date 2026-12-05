import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import {
  ClusterInfo,
  ConsumerGroupKafka,
  GrupoDetalle,
  TopicoDetalle,
  TopicoKafka,
} from '../../core/models/kafka-admin';
import { KafkaAdminService } from '../../core/services/kafka-admin.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin-kafka',
  standalone: true,
  imports: [MatButton, MatFormField, MatLabel, MatIcon, MatInput, MatProgressSpinner],
  templateUrl: './admin-kafka.component.html',
  styleUrl: './admin-kafka.component.css',
})
export class AdminKafkaComponent {
  private readonly kafka = inject(KafkaAdminService);
  private readonly toast = inject(ToastService);

  readonly cargando = signal(true);
  readonly error = signal('');
  readonly cluster = signal<ClusterInfo | null>(null);
  readonly topicos = signal<TopicoKafka[]>([]);
  readonly grupos = signal<ConsumerGroupKafka[]>([]);

  readonly crearNombre = signal('');
  readonly crearParticiones = signal('3');
  readonly crearReplicas = signal('3');

  readonly detalleTopico = signal<TopicoDetalle | null>(null);
  readonly configuracionDetalle = computed(() =>
    Object.entries(this.detalleTopico()?.configuracion ?? {}),
  );

  readonly edicionRetencion = signal<string | null>(null);
  readonly retencionMs = signal('');

  readonly edicionParticiones = signal<string | null>(null);
  readonly particionesNuevas = signal('');

  readonly confirmacionEliminar = signal<string | null>(null);
  readonly forzarEliminar = signal<string | null>(null);

  readonly grupoDetalle = signal<GrupoDetalle | null>(null);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      cluster: this.kafka.cluster(),
      topicos: this.kafka.listarTopicos(),
      grupos: this.kafka.consumerGroups(),
    }).subscribe({
      next: ({ cluster, topicos, grupos }) => {
        this.cluster.set(cluster);
        this.topicos.set(topicos);
        this.grupos.set(grupos);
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

  crearTopico(): void {
    const nombre = this.crearNombre().trim();
    const particiones = Number(this.crearParticiones());
    const replicas = Number(this.crearReplicas());

    if (!nombre) {
      this.toast.error('Ingresa un nombre para el tópico.');
      return;
    }
    if (!Number.isInteger(particiones) || particiones < 1) {
      this.toast.error('Las particiones deben ser un entero mayor o igual a 1.');
      return;
    }
    if (!Number.isInteger(replicas) || replicas < 1) {
      this.toast.error('Las réplicas deben ser un entero mayor o igual a 1.');
      return;
    }

    this.kafka.crearTopico(nombre, particiones, replicas).subscribe({
      next: (respuesta) => {
        this.toast.exito(respuesta.mensaje);
        this.crearNombre.set('');
        this.crearParticiones.set('3');
        this.crearReplicas.set('3');
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  verDetalle(topico: TopicoKafka): void {
    this.kafka.detalleTopico(topico.nombre).subscribe({
      next: (detalle) => this.detalleTopico.set(detalle),
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  cerrarDetalle(): void {
    this.detalleTopico.set(null);
  }

  editarRetencion(topico: TopicoKafka): void {
    this.edicionRetencion.set(topico.nombre);
    this.retencionMs.set(String(topico.retencionMs));
    this.edicionParticiones.set(null);
    this.confirmacionEliminar.set(null);
    this.forzarEliminar.set(null);
  }

  cancelarRetencion(): void {
    this.edicionRetencion.set(null);
    this.retencionMs.set('');
  }

  guardarRetencion(topico: TopicoKafka): void {
    const valor = Number(this.retencionMs());
    if (!Number.isFinite(valor) || valor < 0) {
      this.toast.error('retention.ms debe ser un número mayor o igual a 0.');
      return;
    }

    this.kafka
      .actualizarConfiguracion(topico.nombre, { 'retention.ms': String(valor) })
      .subscribe({
        next: (respuesta) => {
          this.toast.exito(respuesta.mensaje);
          this.cancelarRetencion();
          this.cargar();
        },
        error: (error: unknown) => this.toast.error(this.mensajeError(error)),
      });
  }

  editarParticiones(topico: TopicoKafka): void {
    this.edicionParticiones.set(topico.nombre);
    this.particionesNuevas.set(String(topico.particiones + 1));
    this.edicionRetencion.set(null);
    this.confirmacionEliminar.set(null);
    this.forzarEliminar.set(null);
  }

  cancelarParticiones(): void {
    this.edicionParticiones.set(null);
    this.particionesNuevas.set('');
  }

  guardarParticiones(topico: TopicoKafka): void {
    const total = Number(this.particionesNuevas());
    if (!Number.isInteger(total) || total <= topico.particiones) {
      this.toast.error(`El total de particiones debe ser mayor que ${topico.particiones}.`);
      return;
    }

    this.kafka.aumentarParticiones(topico.nombre, total).subscribe({
      next: (respuesta) => {
        this.toast.exito(respuesta.mensaje);
        this.cancelarParticiones();
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  solicitarEliminar(topico: TopicoKafka): void {
    this.confirmacionEliminar.set(topico.nombre);
    this.forzarEliminar.set(null);
    this.edicionRetencion.set(null);
    this.edicionParticiones.set(null);
  }

  cancelarEliminar(): void {
    this.confirmacionEliminar.set(null);
    this.forzarEliminar.set(null);
  }

  confirmarEliminar(topico: TopicoKafka): void {
    this.kafka.eliminarTopico(topico.nombre).subscribe({
      next: () => {
        this.toast.exito(`Tópico ${topico.nombre} eliminado.`);
        this.cancelarEliminar();
        this.cargar();
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 403) {
          this.confirmacionEliminar.set(null);
          this.forzarEliminar.set(topico.nombre);
          return;
        }
        this.toast.error(this.mensajeError(error));
      },
    });
  }

  forzarEliminacion(topico: TopicoKafka): void {
    this.kafka.eliminarTopico(topico.nombre, true).subscribe({
      next: () => {
        this.toast.exito(`Tópico ${topico.nombre} eliminado forzadamente.`);
        this.cancelarEliminar();
        this.cargar();
      },
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  verLag(grupo: ConsumerGroupKafka): void {
    this.kafka.detalleGrupo(grupo.grupo).subscribe({
      next: (detalle) => this.grupoDetalle.set(detalle),
      error: (error: unknown) => this.toast.error(this.mensajeError(error)),
    });
  }

  cerrarLag(): void {
    this.grupoDetalle.set(null);
  }

  private mensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const detalle = error.error?.detail ?? error.error?.message;
      if (typeof detalle === 'string' && detalle.trim().length > 0) {
        return detalle;
      }
      return `Error ${error.status}: ${error.statusText || 'no se pudo completar la operación'}`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
