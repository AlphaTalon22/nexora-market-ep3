export interface NodoRabbit {
  nombre: string;
  estado: string;
  tipo: string;
}

export interface ColaRabbit {
  nombre: string;
  mensajes: number;
  consumidores: number;
  dlq?: string | null;
}

export interface ExchangeRabbit {
  nombre: string;
  tipo: string;
  durable?: boolean;
}

export interface BindingRabbit {
  exchange: string;
  cola: string;
  routingKey: string;
}

export interface CrearColaRequest {
  nombre: string;
  durable?: boolean;
  deadLetterExchange?: string | null;
  deadLetterRoutingKey?: string | null;
  ttlMs?: number | null;
  maxMensajes?: number | null;
}

export interface CrearExchangeRequest {
  nombre: string;
  tipo: 'DIRECT' | 'TOPIC' | 'FANOUT';
  durable?: boolean;
}

export interface CrearBindingRequest {
  cola: string;
  exchange: string;
  routingKey: string;
}
