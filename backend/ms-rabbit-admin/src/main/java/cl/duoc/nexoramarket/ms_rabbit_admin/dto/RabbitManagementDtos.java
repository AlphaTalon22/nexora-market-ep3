package cl.duoc.nexoramarket.ms_rabbit_admin.dto;

import java.util.Map;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

public final class RabbitManagementDtos {

	private RabbitManagementDtos() {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record NodoJson(String name, boolean running, String type) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record ColaJson(String name, long messages, int consumers, Map<String, Object> arguments) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record ExchangeJson(String name, String type, boolean durable) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record BindingJson(
			String source,
			String destination,
			@JsonProperty("destination_type") String destinationType,
			@JsonProperty("routing_key") String routingKey,
			Map<String, Object> arguments) {
	}

	public record NodoResponse(String nombre, String estado, String tipo) {
	}

	public record ColaResponse(String nombre, long mensajes, int consumidores, String dlq) {
	}

	public record ExchangeResponse(String nombre, String tipo, boolean durable) {
	}

	public record BindingResponse(String exchange, String cola, String routingKey) {
	}
}
