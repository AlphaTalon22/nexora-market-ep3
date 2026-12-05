package cl.duoc.nexoramarket.ms_rabbit_admin.exception;

public class RabbitManagementException extends RuntimeException {

	public RabbitManagementException(String mensaje) {
		super(mensaje);
	}

	public RabbitManagementException(String mensaje, Throwable causa) {
		super(mensaje, causa);
	}
}
