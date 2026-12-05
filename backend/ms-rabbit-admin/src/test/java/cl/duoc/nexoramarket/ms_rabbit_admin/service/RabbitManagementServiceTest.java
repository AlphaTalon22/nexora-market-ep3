package cl.duoc.nexoramarket.ms_rabbit_admin.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class RabbitManagementServiceTest {

	private static final String BASE = "http://localhost:15672";

	private MockRestServiceServer server;
	private RabbitManagementService service;

	@BeforeEach
	void setUp() {
		RestClient.Builder builder = RestClient.builder();
		server = MockRestServiceServer.bindTo(builder).build();
		service = new RabbitManagementService(builder.build(), BASE);
	}

	@Test
	void listaNodosConEstado() {
		server.expect(requestTo(BASE + "/api/nodes"))
				.andRespond(withSuccess("""
						[{"name":"rabbit@rabbitmq-1","running":true,"type":"disc"}]
						""", MediaType.APPLICATION_JSON));

		assertThat(service.nodos())
				.singleElement()
				.satisfies(nodo -> {
					assertThat(nodo.nombre()).isEqualTo("rabbit@rabbitmq-1");
					assertThat(nodo.estado()).isEqualTo("running");
					assertThat(nodo.tipo()).isEqualTo("disc");
				});
		server.verify();
	}

	@Test
	void listaColasYResuelveDlq() {
		server.expect(requestTo(BASE + "/api/queues/%2F"))
				.andRespond(withSuccess("""
						[{"name":"nexora.notificaciones.q","messages":4,"consumers":1,
						  "arguments":{"x-dead-letter-exchange":"nexora.dlx.direct",
						               "x-dead-letter-routing-key":"notificaciones.dead"}}]
						""", MediaType.APPLICATION_JSON));
		server.expect(requestTo(BASE + "/api/bindings/%2F"))
				.andRespond(withSuccess("""
						[{"source":"nexora.dlx.direct","destination":"nexora.notificaciones.dlq",
						  "destination_type":"queue","routing_key":"notificaciones.dead"}]
						""", MediaType.APPLICATION_JSON));

		assertThat(service.colas())
				.singleElement()
				.satisfies(cola -> {
					assertThat(cola.nombre()).isEqualTo("nexora.notificaciones.q");
					assertThat(cola.mensajes()).isEqualTo(4);
					assertThat(cola.consumidores()).isEqualTo(1);
					assertThat(cola.dlq()).isEqualTo("nexora.notificaciones.dlq");
				});
		server.verify();
	}

	@Test
	void listaExchangesSinLosDelSistema() {
		server.expect(requestTo(BASE + "/api/exchanges/%2F"))
				.andRespond(withSuccess("""
						[{"name":"","type":"direct","durable":true},
						 {"name":"amq.direct","type":"direct","durable":true},
						 {"name":"nexora.eventos.topic","type":"topic","durable":true}]
						""", MediaType.APPLICATION_JSON));

		assertThat(service.exchanges())
				.singleElement()
				.satisfies(exchange -> {
					assertThat(exchange.nombre()).isEqualTo("nexora.eventos.topic");
					assertThat(exchange.tipo()).isEqualTo("topic");
					assertThat(exchange.durable()).isTrue();
				});
		server.verify();
	}

	@Test
	void listaSoloBindingsDeColas() {
		server.expect(requestTo(BASE + "/api/bindings/%2F"))
				.andRespond(withSuccess("""
						[{"source":"nexora.eventos.topic","destination":"nexora.notificaciones.q",
						  "destination_type":"queue","routing_key":"pedido.*"},
						 {"source":"nexora.eventos.topic","destination":"otro.exchange",
						  "destination_type":"exchange","routing_key":"pago.*"}]
						""", MediaType.APPLICATION_JSON));

		assertThat(service.bindings())
				.singleElement()
				.satisfies(binding -> {
					assertThat(binding.exchange()).isEqualTo("nexora.eventos.topic");
					assertThat(binding.cola()).isEqualTo("nexora.notificaciones.q");
					assertThat(binding.routingKey()).isEqualTo("pedido.*");
				});
		server.verify();
	}
}
