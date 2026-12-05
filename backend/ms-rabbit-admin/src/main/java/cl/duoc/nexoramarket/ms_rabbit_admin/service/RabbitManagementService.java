package cl.duoc.nexoramarket.ms_rabbit_admin.service;

import java.net.URI;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.BindingJson;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.BindingResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.ColaJson;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.ColaResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.ExchangeJson;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.ExchangeResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.NodoJson;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.NodoResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.exception.RabbitManagementException;

@Service
public class RabbitManagementService {

	private static final String VHOST = "/api/queues/%2F";
	private static final String EXCHANGES = "/api/exchanges/%2F";
	private static final String BINDINGS = "/api/bindings/%2F";

	private final RestClient restClient;
	private final String managementUrl;

	public RabbitManagementService(
			RestClient rabbitManagementRestClient,
			@Value("${nexora.rabbit.management.url:http://localhost:15672}") String managementUrl) {
		this.restClient = rabbitManagementRestClient;
		this.managementUrl = managementUrl;
	}

	public List<NodoResponse> nodos() {
		NodoJson[] nodos = get("/api/nodes", NodoJson[].class);
		return Arrays.stream(nodos)
				.map(nodo -> new NodoResponse(nodo.name(), nodo.running() ? "running" : "stopped", nodo.type()))
				.toList();
	}

	public List<ColaResponse> colas() {
		ColaJson[] colas = get(VHOST, ColaJson[].class);
		BindingJson[] bindings = get(BINDINGS, BindingJson[].class);
		return Arrays.stream(colas)
				.map(cola -> new ColaResponse(cola.name(), cola.messages(), cola.consumers(),
						resolverDlq(cola, bindings)))
				.toList();
	}

	public List<ExchangeResponse> exchanges() {
		ExchangeJson[] exchanges = get(EXCHANGES, ExchangeJson[].class);
		return Arrays.stream(exchanges)
				.filter(exchange -> exchange.name() != null && !exchange.name().isBlank())
				.filter(exchange -> !exchange.name().startsWith("amq."))
				.map(exchange -> new ExchangeResponse(exchange.name(), exchange.type(), exchange.durable()))
				.toList();
	}

	public List<BindingResponse> bindings() {
		BindingJson[] bindings = get(BINDINGS, BindingJson[].class);
		return Arrays.stream(bindings)
				.filter(binding -> "queue".equals(binding.destinationType()))
				.map(binding -> new BindingResponse(binding.source(), binding.destination(), binding.routingKey()))
				.toList();
	}

	private String resolverDlq(ColaJson cola, BindingJson[] bindings) {
		if (cola.arguments() == null) {
			return null;
		}
		Object exchangeMuerto = cola.arguments().get("x-dead-letter-exchange");
		if (!(exchangeMuerto instanceof String exchange) || exchange.isBlank()) {
			return null;
		}
		Object routingMuerto = cola.arguments().get("x-dead-letter-routing-key");
		String routingKey = routingMuerto instanceof String routing ? routing : null;

		return Arrays.stream(bindings)
				.filter(binding -> "queue".equals(binding.destinationType()))
				.filter(binding -> exchange.equals(binding.source()))
				.filter(binding -> routingKey == null || Objects.equals(routingKey, binding.routingKey()))
				.map(BindingJson::destination)
				.findFirst()
				.orElse(null);
	}

	private <T> T get(String path, Class<T> tipo) {
		try {
			T respuesta = restClient.get().uri(URI.create(url(path))).retrieve().body(tipo);
			if (respuesta == null) {
				throw new RabbitManagementException("RabbitMQ devolvió una respuesta vacía para " + path);
			}
			return respuesta;
		}
		catch (RabbitManagementException ex) {
			throw ex;
		}
		catch (ResourceAccessException | RestClientResponseException ex) {
			throw ex;
		}
		catch (RuntimeException ex) {
			throw new RabbitManagementException("No se pudo consultar RabbitMQ en " + path, ex);
		}
	}

	private String url(String path) {
		String base = managementUrl.endsWith("/")
				? managementUrl.substring(0, managementUrl.length() - 1)
				: managementUrl;
		return base + path;
	}
}
