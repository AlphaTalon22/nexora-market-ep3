# Nexora Market

Tienda online de tecnología construida con **arquitectura de microservicios cloud native**. El backend son 7 microservicios Spring Boot que se comunican por **Apache Kafka** (streaming de eventos) y **RabbitMQ** (colas de mensajes). El frontend es **Angular**. La seguridad usa **Microsoft Entra ID** (OAuth 2.0 / OpenID Connect con JWT) y la entrada a la API pasa por **AWS API Gateway**. Todo está desplegado en **AWS** con **Terraform**.

| | |
|---|---|
| **Asignatura** | DSY1107 · Desarrollo Cloud Native I · Duoc UC |
| **Integrantes** | Enzo Ramirez · Vicente Guajardo |
| **Docente** | Claudio Arturo Galvez |

---

## Tabla de contenidos

1. [Arquitectura](#1-arquitectura)
2. [Tecnologías](#2-tecnologías)
3. [Estructura del repositorio](#3-estructura-del-repositorio)
4. [Microservicios](#4-microservicios)
5. [Mensajería](#5-mensajería)
6. [Seguridad](#6-seguridad)
7. [Ejecución en local](#7-ejecución-en-local)
8. [Despliegue en AWS con Terraform](#8-despliegue-en-aws-con-terraform)
9. [Variables de entorno](#9-variables-de-entorno)
10. [Pruebas](#10-pruebas)

---

## 1. Arquitectura

```mermaid
flowchart LR
    U[Usuario] -->|login OAuth2 / OIDC| E[Microsoft Entra ID]
    U -->|HTTPS + JWT| G[AWS API Gateway<br/>autorizador JWT]
    G -->|/| F[Frontend Angular<br/>nginx]
    G -->|/api/*| MS

    subgraph MS[EC2 apps · 7 microservicios Spring Boot]
        P[ms-productos]
        PE[ms-pedidos]
        PA[ms-pagos]
        N[ms-notificaciones]
        A[ms-analitica]
        KA[ms-kafka-admin]
        RA[ms-rabbit-admin]
    end

    subgraph INFRA[EC2 infra · Docker Compose]
        K[Kafka<br/>3 ZooKeeper + 3 brokers]
        R[RabbitMQ<br/>clúster 2 nodos]
        UI[Kafka UI]
    end

    MS --> DB[(Amazon RDS<br/>MySQL 8.4)]
    MS <--> K
    MS <--> R
    UI --> K
```

**Flujo de una compra:**

1. El usuario inicia sesión con Entra ID y el frontend obtiene un JWT.
2. Al confirmar el carrito, `ms-pedidos` guarda el pedido y publica `PEDIDO_CREADO` en Kafka.
3. `ms-pagos` consume el evento y habilita el cobro. Al pagar, publica el resultado en RabbitMQ (`pago.aprobado` / `pago.rechazado`) y el comando `boleta.generar`.
4. `ms-pedidos` recibe el resultado por RabbitMQ y publica `PEDIDO_PAGADO` o `PEDIDO_RECHAZADO` en Kafka.
5. En paralelo: `ms-productos` descuenta stock, `ms-analitica` actualiza el dashboard y `ms-notificaciones` registra la notificación y genera la boleta.

**Vistas del frontend:** Inicio, Catálogo, Carrito, Mis pedidos (lista y detalle con estado en tiempo real), Mi cuenta (notificaciones y boletas), Dashboard de analítica, **Admin Kafka** (clúster, tópicos, configuración, particiones, consumer groups y lag) y **Admin RabbitMQ** (nodos, colas con DLQ, exchanges y bindings).

---

## 2. Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | Java 17, Spring Boot 4.1.1, Spring Data JPA, Spring Kafka, Spring AMQP, Spring Security (OAuth2 Resource Server), Maven multimódulo |
| Frontend | Angular 22 (standalone), Angular Material, MSAL Angular (Entra ID), Vitest |
| Streaming | Apache Kafka (Confluent 7.5) con 3 nodos ZooKeeper y 3 brokers, Kafka UI |
| Mensajería | RabbitMQ 4.2 en clúster de 2 nodos, exchanges topic y direct, DLQ |
| Identidad | Microsoft Entra ID (IDaaS), OAuth 2.0 / OpenID Connect, JWT |
| API Manager | AWS API Gateway (HTTP API) con autorizador JWT |
| Nube | AWS: EC2, RDS MySQL 8.4, Security Groups, Elastic IP |
| Infraestructura como código | Terraform (provider AWS ~> 6.0), Docker Compose |

---

## 3. Estructura del repositorio

```
nexora-market-ep3/
├── backend/                  Maven multimódulo
│   ├── nexora-common/        Contratos compartidos de Kafka (eventos, enums, tópicos)
│   ├── ms-productos/
│   ├── ms-pedidos/
│   ├── ms-pagos/
│   ├── ms-notificaciones/
│   ├── ms-analitica/
│   ├── ms-kafka-admin/
│   └── ms-rabbit-admin/
├── frontend/                 Aplicación Angular
└── infra/
    ├── kafka/                docker-compose: 3 ZooKeeper + 3 brokers + creación de tópicos
    ├── kafka-ui/             docker-compose: Kafka UI
    ├── rabbitmq/             docker-compose: clúster RabbitMQ de 2 nodos
    ├── mysql/                docker-compose: MySQL local con las 5 bases
    └── terraform/            Infraestructura AWS (EC2, RDS, API Gateway, Security Groups)
```

---

## 4. Microservicios

| Microservicio | Puerto | Base de datos | Función | Kafka | RabbitMQ |
|---|---|---|---|---|---|
| **ms-productos** | 8081 | `nexora_productos` | Catálogo y stock | Produce `InventarioEvento`. Consume pedidos (grupo `productos-stock`) para descontar stock | — |
| **ms-pedidos** | 8082 | `nexora_pedidos` | Creación, consulta y cancelación de pedidos | Produce `PedidoEvento`. Consume inventario (grupo `pedidos-catalogo`) para su catálogo local | Publica `pedido.creado`. Consume `nexora.pedidos.pagos.q` |
| **ms-pagos** | 8083 | `nexora_pagos` | Procesamiento de pagos | Consume pedidos (grupo `pagos-pedidos`) | Publica `pago.aprobado`, `pago.rechazado` y `boleta.generar` |
| **ms-notificaciones** | 8084 | `nexora_notificaciones` | Notificaciones y boletas | — | Consume `nexora.notificaciones.q` y `nexora.boletas.q` |
| **ms-analitica** | 8085 | `nexora_analitica` | Dashboard: ventas, top productos y alertas de stock | Consume pedidos (`analitica-pedidos`) e inventario (`analitica-inventario`) | — |
| **ms-kafka-admin** | 8086 | — | Administración de Kafka: clúster, tópicos, configuraciones, particiones, consumer groups y lag | Kafka AdminClient | — |
| **ms-rabbit-admin** | 8087 | — | Administración de RabbitMQ: consulta nodos, colas (con su DLQ), exchanges y bindings; crea y elimina colas, exchanges y bindings | — | AmqpAdmin + API HTTP de management |

### Endpoints

Todos exigen JWT, salvo `GET /api/productos/**` (catálogo público).

| Prefijo | Endpoints |
|---|---|
| `/api/productos` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}` |
| `/api/pedidos` | `GET /`, `GET /{id}`, `POST /`, `POST /{id}/cancelar` |
| `/api/pagos` | `GET /`, `GET /pedido/{pedidoId}`, `POST /` |
| `/api/notificaciones` | `GET /`, `GET /pedido/{pedidoId}` |
| `/api/boletas` | `GET /` |
| `/api/analitica` | `GET /resumen`, `GET /ventas-por-minuto`, `GET /top-productos`, `GET /alertas`, `GET /eventos-recientes` |
| `/api/kafka-admin` | `GET /cluster`, `GET /topicos`, `GET /topicos/{nombre}`, `POST /topicos`, `PUT /topicos/{nombre}/configuracion`, `POST /topicos/{nombre}/particiones`, `DELETE /topicos/{nombre}?forzar=`, `GET /grupos`, `GET /grupos/{id}` |
| `/api/rabbit-admin` | `GET /nodes`, `GET /queues`, `GET /exchanges`, `GET /bindings` (vía API de management), `POST /queues`, `GET /queues/{nombre}`, `DELETE /queues/{nombre}`, `POST /exchanges`, `DELETE /exchanges/{nombre}`, `POST /bindings`, `DELETE /bindings` |

---

## 5. Mensajería

### Apache Kafka

**Clúster:** 3 nodos ZooKeeper (quórum 2 de 3) y 3 brokers. `default.replication.factor=3`, `min.insync.replicas=2` y `auto.create.topics.enable=false`: los tópicos se crean con su configuración desde `kafka-init` o `ms-kafka-admin`.

| Tópico | Particiones | Réplicas | Política | Retención | Eventos |
|---|---|---|---|---|---|
| `nexora.pedidos.eventos` | 3 | 3 | delete | 7 días | `PEDIDO_CREADO`, `PEDIDO_PAGADO`, `PEDIDO_RECHAZADO`, `PEDIDO_CANCELADO` |
| `nexora.inventario.eventos` | 3 | 3 | compact,delete | 30 días | `PRODUCTO_CREADO`, `PRODUCTO_ACTUALIZADO`, `STOCK_DESCONTADO` |
| `nexora.pedidos.eventos.DLT` | 3 | 3 | delete | 14 días | Mensajes de pedidos que no se pudieron procesar |
| `nexora.inventario.eventos.DLT` | 3 | 3 | delete | 14 días | Mensajes de inventario que no se pudieron procesar |

- **Key del mensaje:** `pedidoId` o `productoId`. Todos los eventos de una misma entidad caen en la misma partición y se procesan en orden.
- **Productores:** `acks=all`, idempotencia activada y publicación **después del commit** de la base de datos (`@TransactionalEventListener(AFTER_COMMIT)`).
- **Consumidores:** 5 consumer groups con `concurrency=3` (uno por partición) y `AckMode.RECORD`.
- **Errores:** `ErrorHandlingDeserializer` para JSON inválido; `DefaultErrorHandler` con 3 reintentos (backoff 1, 2 y 4 s) y luego `DeadLetterPublishingRecoverer` hacia el DLT.
- **Idempotencia:** cada consumidor registra el `eventoId` procesado en la tabla `eventos_procesados` y descarta los duplicados.

### RabbitMQ

**Clúster:** 2 nodos (`rabbit@rabbitmq-1`, `rabbit@rabbitmq-2`) con la misma cookie Erlang y descubrimiento `classic_config`.

| Exchange | Tipo | Routing key | Cola destino |
|---|---|---|---|
| `nexora.eventos.topic` | topic | `pedido.*`, `pago.*` | `nexora.notificaciones.q` |
| `nexora.eventos.topic` | topic | `pago.*` | `nexora.pedidos.pagos.q` |
| `nexora.documentos.direct` | direct | `boleta.generar` | `nexora.boletas.q` |
| `nexora.dlx.direct` | direct | `<cola>.dead` | `<cola>.dlq` |

| Cola | Función | DLQ (retención 24 h) |
|---|---|---|
| `nexora.notificaciones.q` | Notificar al cliente el estado del pedido y del pago | `nexora.notificaciones.dlq` |
| `nexora.pedidos.pagos.q` | Actualizar el pedido según el resultado del pago | `nexora.pedidos.pagos.dlq` |
| `nexora.boletas.q` | Generar la boleta del pedido pagado | `nexora.boletas.dlq` |

- **ACK manual:** un mensaje inválido recibe `basicNack(requeue=false)` y va directo a la DLQ. Un error transitorio se reintenta una vez y, si vuelve a fallar, va a la DLQ.
- **Registro:** cada envío a la DLQ queda en el log con el prefijo `[NACK -> DLQ]`, el id del evento y el motivo.

---

## 6. Seguridad

1. **IDaaS:** tenant propio en Microsoft Entra ID, con usuarios registrados, una app SPA (frontend) y una API expuesta con el scope `access_as_user`.
2. **Frontend:** MSAL Angular con flujo Authorization Code + PKCE (OAuth 2.0 / OpenID Connect). Un interceptor agrega `Authorization: Bearer <JWT>` a cada llamada a `/api/*`, y un guard protege las rutas privadas.
3. **API Gateway:** autorizador JWT que valida el **emisor** (`iss`) y la **audiencia** (`aud`) del token antes de llegar al backend. Sin token o con un token inválido responde `401`.
4. **Microservicios:** cada uno es un **OAuth2 Resource Server** que vuelve a validar firma, emisor, audiencia y expiración (defensa en profundidad). El usuario se identifica por el claim `oid` del token, nunca por el body.
5. **Secretos:** ninguna clave está en el repositorio. En local van en archivos `.env` (ignorados por git) y en AWS en `terraform.tfvars` (ignorado), que Terraform inyecta como variables de entorno.

---

## 7. Ejecución en local

**Requisitos:** Git, Java 17 o superior, Node 22 o superior, Docker Desktop.

```powershell
git clone https://github.com/AlphaTalon22/nexora-market-ep3.git
cd nexora-market-ep3
```

**1. Credenciales de RabbitMQ** (este archivo no se versiona):

```powershell
copy infra\rabbitmq\.env.example infra\rabbitmq\.env
notepad infra\rabbitmq\.env      # completar RABBITMQ_USER, RABBITMQ_PASS y RABBITMQ_ERLANG_COOKIE
```

**2. Infraestructura.** El orden importa, porque Kafka crea la red `nexora-net`:

```powershell
cd infra\kafka;    docker compose up -d     # si un broker queda "unhealthy", esperar 30 s y repetir
cd ..\mysql;       docker compose up -d
cd ..\rabbitmq;    docker compose up -d
cd ..\kafka-ui;    docker compose up -d
docker ps
```

**3. Backend:**

```powershell
cd ..\..\backend
.\mvnw.cmd -DskipTests package
java -jar ms-productos\target\ms-productos-1.0.0.jar     # repetir para cada microservicio, cada uno en su terminal
```

Los microservicios leen las credenciales de RabbitMQ desde `RABBITMQ_USER` y `RABBITMQ_PASS` (ver sección 9).

**4. Frontend:**

```powershell
cd ..\frontend
npm ci
npm start
```

| Servicio | URL |
|---|---|
| Tienda | http://localhost:4200 |
| Kafka UI | http://localhost:8080 |
| RabbitMQ (nodo 1 / nodo 2) | http://localhost:15672 / http://localhost:15673 |
| Kafka (brokers) | localhost:9092, 9093, 9094 |
| MySQL | localhost:3306 |

---

## 8. Despliegue en AWS con Terraform

Terraform crea toda la infraestructura:

- **Security Groups:** Kafka, AMQP y MySQL solo aceptan conexiones desde los microservicios.
- **RDS** MySQL 8.4.
- **EC2 infra:** Docker con Kafka, Kafka UI y RabbitMQ.
- **EC2 apps:** los 7 microservicios como servicios systemd y nginx con el frontend.
- **IPs elásticas.**
- **API Gateway** con el autorizador JWT y las rutas hacia cada microservicio y el frontend.

```powershell
cd infra\terraform
copy terraform.tfvars.example terraform.tfvars    # completar valores; este archivo NO se sube al repo
terraform init
terraform plan -out plan.tfplan                   # revisar los cambios
terraform apply plan.tfplan                       # CREA o modifica la infraestructura en AWS
terraform output                                  # URL del API Gateway, IPs y comandos útiles
```

- Las credenciales de AWS se configuran en `~/.aws/credentials`. En AWS Academy se copian desde *AWS Details*.
- Al iniciar, las EC2 clonan este repositorio, levantan los `docker-compose` y compilan los microservicios.
- Para actualizar el backend sin volver a aplicar Terraform: `~/redeploy.sh` en la EC2 de apps (hace git pull, compila y reinicia los servicios).
- El frontend se compila con `npm run build` y se sube a la EC2 de apps con el comando que entrega `terraform output comando_subir_frontend`.

---

## 9. Variables de entorno

Solo se listan los nombres. Los valores nunca se versionan.

**Microservicios**

| Variable | Uso |
|---|---|
| `PORT` | Puerto HTTP del microservicio |
| `DB_URL`, `DB_USER`, `DB_PASS` | Conexión a MySQL / RDS |
| `KAFKA_BOOTSTRAP` | Lista de brokers de Kafka |
| `RABBITMQ_ADDRESSES` | Nodos de RabbitMQ (`host:puerto,host:puerto`) |
| `RABBITMQ_USER`, `RABBITMQ_PASS` | Credenciales de RabbitMQ |
| `RABBITMQ_MGMT_URL` | URL de la API de management de RabbitMQ (solo ms-rabbit-admin) |
| `NEXORA_JWT_ISSUER_URI` | Emisor de los tokens (tenant de Entra ID) |
| `NEXORA_JWT_AUDIENCE` | Audiencia esperada (API registrada en Entra ID) |

**Docker Compose**

| Archivo | Variables |
|---|---|
| `infra/rabbitmq/.env` | `RABBITMQ_USER`, `RABBITMQ_PASS`, `RABBITMQ_ERLANG_COOKIE` |
| `infra/kafka-ui` | `KAFKA_UI_USER`, `KAFKA_UI_PASS` |

**Terraform (`terraform.tfvars`)**

`region`, `mi_ip`, `repo_url`, `repo_branch`, `key_name`, `instance_type_infra`, `instance_type_apps`, `db_instance_class`, `db_username`, `db_password`, `rabbit_user`, `rabbit_pass`, `rabbit_cookie`, `kafka_ui_pass`, `entra_tenant_id`, `entra_audience`, `cidr_paneles`

**Frontend:** `src/environments/environment.ts` (producción) y `environment.development.ts` (local) definen `apiBaseUrl`, el `redirectUri` de MSAL y los scopes.

---

## 10. Pruebas

```powershell
# Backend: pruebas unitarias (JUnit 5, Mockito, @WebMvcTest con seguridad: 401 sin token / 200 con token)
cd backend
.\mvnw.cmd clean test

# Frontend: compilación y pruebas (Vitest)
cd ..\frontend
npm run build
npm test -- --watch=false
```

Estado actual: **124 pruebas en el backend** (incluye `ms-rabbit-admin` con `MockRestServiceServer`) y **42 pruebas en el frontend**, todas en verde.

**Prueba end-to-end:** iniciar sesión, agregar productos al carrito, confirmar y pagar. Luego verificar:

- el estado **PAGADO** en *Mis pedidos*;
- los eventos en Kafka UI (misma partición, consumer groups con lag 0);
- los mensajes en RabbitMQ;
- la notificación y la boleta en *Mi cuenta*;
- la venta en el *Dashboard*.

**Prueba de DLQ:** desde la consola de RabbitMQ, publicar un mensaje inválido (por ejemplo `{esto no es json`) en `nexora.notificaciones.q`. Debe aparecer en `nexora.notificaciones.dlq` y en el log de `ms-notificaciones` con `[NACK -> DLQ]`.
