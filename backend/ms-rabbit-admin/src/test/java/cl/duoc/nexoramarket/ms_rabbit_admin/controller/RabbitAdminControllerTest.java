package cl.duoc.nexoramarket.ms_rabbit_admin.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import cl.duoc.nexoramarket.ms_rabbit_admin.config.SecurityConfig;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.NodoResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.service.RabbitAdminService;
import cl.duoc.nexoramarket.ms_rabbit_admin.service.RabbitManagementService;

@WebMvcTest(controllers = RabbitAdminController.class)
@Import(SecurityConfig.class)
class RabbitAdminControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private RabbitAdminService adminService;

	@MockitoBean
	private RabbitManagementService managementService;

	@MockitoBean
	private JwtDecoder jwtDecoder;

	@Test
	void sinTokenResponde401() throws Exception {
		mockMvc.perform(get("/api/rabbit-admin/nodes"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void nodosConTokenResponde200() throws Exception {
		when(managementService.nodos())
				.thenReturn(List.of(new NodoResponse("rabbit@rabbitmq-1", "running", "disc")));

		mockMvc.perform(get("/api/rabbit-admin/nodes").with(jwt()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].nombre").value("rabbit@rabbitmq-1"))
				.andExpect(jsonPath("$[0].estado").value("running"));
	}
}
