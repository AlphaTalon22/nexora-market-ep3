package cl.duoc.nexoramarket.ms_rabbit_admin.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import cl.duoc.nexoramarket.ms_rabbit_admin.dto.BindingRequest;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.CrearColaRequest;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.CrearExchangeRequest;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.BindingResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.ColaResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.ExchangeResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.RabbitManagementDtos.NodoResponse;
import cl.duoc.nexoramarket.ms_rabbit_admin.dto.ReglasNombres;
import cl.duoc.nexoramarket.ms_rabbit_admin.service.RabbitAdminService;
import cl.duoc.nexoramarket.ms_rabbit_admin.service.RabbitManagementService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;

/**
 * API REST de administración de RabbitMQ (expuesta a través del frontend en /api/rabbit-admin/**).
 *
 * <pre>
 * GET    /api/rabbit-admin/nodes                  listar nodos          200
 * GET    /api/rabbit-admin/queues                 listar colas          200
 * GET    /api/rabbit-admin/exchanges              listar exchanges      200
 * GET    /api/rabbit-admin/bindings               listar bindings       200
 * POST   /api/rabbit-admin/queues                 crear cola           201 / 400 / 409
 * GET    /api/rabbit-admin/queues/{nombre}        ver estado de cola   200 / 404
 * DELETE /api/rabbit-admin/queues/{nombre}        eliminar cola        204 / 404
 * POST   /api/rabbit-admin/exchanges              crear exchange       201 / 400 / 409
 * DELETE /api/rabbit-admin/exchanges/{nombre}     eliminar exchange    204 / 404
 * POST   /api/rabbit-admin/bindings               crear binding        201 / 400 / 404
 * DELETE /api/rabbit-admin/bindings?cola=&exchange=&routingKey=   eliminar binding  204 / 400 / 404
 * </pre>
 */
@RestController
@RequestMapping("/api/rabbit-admin")
public class RabbitAdminController {

	private final RabbitAdminService adminService;
	private final RabbitManagementService managementService;

	public RabbitAdminController(RabbitAdminService adminService, RabbitManagementService managementService) {
		this.adminService = adminService;
		this.managementService = managementService;
	}

	// ------------------------- Consultas -------------------------

	@GetMapping("/nodes")
	public List<NodoResponse> nodos() {
		return managementService.nodos();
	}

	@GetMapping("/queues")
	public List<ColaResponse> colas() {
		return managementService.colas();
	}

	@GetMapping("/exchanges")
	public List<ExchangeResponse> exchanges() {
		return managementService.exchanges();
	}

	@GetMapping("/bindings")
	public List<BindingResponse> bindings() {
		return managementService.bindings();
	}

	// ----------------------------- Colas -----------------------------

	@PostMapping("/queues")
	public ResponseEntity<cl.duoc.nexoramarket.ms_rabbit_admin.dto.Respuestas.ColaResponse> crearCola(
			@Valid @RequestBody CrearColaRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(adminService.crearCola(request));
	}

	@GetMapping("/queues/{nombre}")
	public cl.duoc.nexoramarket.ms_rabbit_admin.dto.Respuestas.ColaResponse obtenerCola(@PathVariable
			@Pattern(regexp = ReglasNombres.NOMBRE_RECURSO, message = ReglasNombres.NOMBRE_RECURSO_MENSAJE)
			String nombre) {
		return adminService.obtenerCola(nombre);
	}

	@DeleteMapping("/queues/{nombre}")
	public ResponseEntity<Void> eliminarCola(@PathVariable
			@Pattern(regexp = ReglasNombres.NOMBRE_RECURSO, message = ReglasNombres.NOMBRE_RECURSO_MENSAJE)
			String nombre) {
		adminService.eliminarCola(nombre);
		return ResponseEntity.noContent().build();
	}

	// --------------------------- Exchanges ---------------------------

	@PostMapping("/exchanges")
	public ResponseEntity<cl.duoc.nexoramarket.ms_rabbit_admin.dto.Respuestas.ExchangeResponse> crearExchange(
			@Valid @RequestBody CrearExchangeRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(adminService.crearExchange(request));
	}

	@DeleteMapping("/exchanges/{nombre}")
	public ResponseEntity<Void> eliminarExchange(@PathVariable
			@Pattern(regexp = ReglasNombres.NOMBRE_RECURSO, message = ReglasNombres.NOMBRE_RECURSO_MENSAJE)
			String nombre) {
		adminService.eliminarExchange(nombre);
		return ResponseEntity.noContent().build();
	}

	// ---------------------------- Bindings ----------------------------

	@PostMapping("/bindings")
	public ResponseEntity<cl.duoc.nexoramarket.ms_rabbit_admin.dto.Respuestas.BindingResponse> crearBinding(
			@Valid @RequestBody BindingRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(adminService.crearBinding(request));
	}

	/**
	 * DELETE sin cuerpo: el binding se identifica por parámetros de consulta
	 * (?cola=...&amp;exchange=...&amp;routingKey=...), que se validan con las mismas reglas del POST.
	 */
	@DeleteMapping("/bindings")
	public ResponseEntity<Void> eliminarBinding(@Valid @ModelAttribute BindingRequest request) {
		adminService.eliminarBinding(request);
		return ResponseEntity.noContent().build();
	}
}
