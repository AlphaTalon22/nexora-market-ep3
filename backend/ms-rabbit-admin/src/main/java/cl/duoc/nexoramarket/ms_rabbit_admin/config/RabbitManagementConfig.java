package cl.duoc.nexoramarket.ms_rabbit_admin.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RabbitManagementConfig {

	/**
	 * Cliente HTTP para la API de management de RabbitMQ (Basic Auth con las mismas credenciales
	 * del servicio). Se crea con RestClient.builder() porque en Spring Boot 4 el bean
	 * RestClient.Builder autoconfigurado vive en el módulo spring-boot-restclient, que este
	 * microservicio no incluye.
	 */
	@Bean
	RestClient rabbitManagementRestClient(
			@Value("${spring.rabbitmq.username:guest}") String username,
			@Value("${spring.rabbitmq.password:guest}") String password) {
		return RestClient.builder()
				.defaultHeaders(headers -> headers.setBasicAuth(username, password))
				.build();
	}
}
