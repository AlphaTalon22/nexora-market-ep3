export interface BrokerInfo {
  id: number;
  host: string;
  puerto: number;
}

export interface ClusterInfo {
  brokers: BrokerInfo[];
  controller: BrokerInfo;
}

export interface TopicoKafka {
  nombre: string;
  particiones: number;
  replicas: number;
  isr: number;
  retencionMs: number;
}

export interface ConsumerGroupKafka {
  grupo: string;
  estado: string;
  lagTotal: number;
}

export interface OperacionResponse {
  nombre: string;
  mensaje: string;
}

export interface ParticionDetalle {
  particion: number;
  lider: number | null;
  replicas: number[];
  isr: number[];
  offsetInicio: number;
  offsetFin: number;
}

export interface TopicoDetalle {
  nombre: string;
  particiones: ParticionDetalle[];
  configuracion: Record<string, string>;
}

export interface MiembroGrupo {
  miembroId: string;
  clientId: string;
  host: string;
  particiones: string[];
}

export interface LagParticion {
  topico: string;
  particion: number;
  offsetConsumido: number;
  offsetFinal: number;
  lag: number;
}

export interface GrupoDetalle {
  grupo: string;
  estado: string;
  miembros: MiembroGrupo[];
  lagPorParticion: LagParticion[];
}
