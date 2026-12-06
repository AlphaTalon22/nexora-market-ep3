package cl.duoc.nexoramarket.ms_rabbit_admin.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.web.client.RestClient;

/**
 * Verifica que el bean del cliente de management se crea sin depender de un
 * RestClient.Builder autoconfigurado (evita el fallo de arranque en Spring Boot 4).
 */
class RabbitManagementConfigTest {

	@Test
	void creaElRestClientSinBuilderAutoconfigurado() {
		try (AnnotationConfigApplicationContext contexto = new AnnotationConfigApplicationContext(
				RabbitManagementConfig.class)) {
			assertThat(contexto.getBean("rabbitManagementRestClient", RestClient.class)).isNotNull();
		}
	}
}
