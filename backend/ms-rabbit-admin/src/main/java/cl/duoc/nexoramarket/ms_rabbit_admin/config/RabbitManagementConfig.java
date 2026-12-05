package cl.duoc.nexoramarket.ms_rabbit_admin.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RabbitManagementConfig {

	@Bean
	RestClient rabbitManagementRestClient(
			RestClient.Builder builder,
			@Value("${spring.rabbitmq.username:guest}") String username,
			@Value("${spring.rabbitmq.password:guest}") String password) {
		return builder.defaultHeaders(headers -> headers.setBasicAuth(username, password)).build();
	}
}
