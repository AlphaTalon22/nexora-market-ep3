import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { KafkaAdminService } from './kafka-admin.service';

describe('KafkaAdminService', () => {
  let service: KafkaAdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [KafkaAdminService],
    });
    service = TestBed.inject(KafkaAdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('cluster should issue a GET request', () => {
    service.cluster().subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/cluster');
    expect(req.request.method).toBe('GET');
    req.flush({ brokers: [], controller: null } as any);
  });

  it('listarTopicos should issue a GET request', () => {
    service.listarTopicos().subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos');
    expect(req.request.method).toBe('GET');
    req.flush([] as any);
  });

  it('consumerGroups should issue a GET request', () => {
    service.consumerGroups().subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/grupos');
    expect(req.request.method).toBe('GET');
    req.flush([] as any);
  });

  it('detalleTopico should issue a GET request', () => {
    service.detalleTopico('test-topic').subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos/test-topic');
    expect(req.request.method).toBe('GET');
    req.flush({ nombre: 'test-topic', particiones: [], configuracion: {} });
  });

  it('detalleGrupo should issue a GET request', () => {
    service.detalleGrupo('test-group').subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/grupos/test-group');
    expect(req.request.method).toBe('GET');
    req.flush({ grupo: 'test-group', estado: 'Stable', miembros: [], lagPorParticion: [] });
  });

  it('crearTopico should issue a POST request with body', () => {
    service.crearTopico('test-topic', 3, 1).subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nombre: 'test-topic', particiones: 3, replicacion: 1 });
    req.flush({ nombre: 'test-topic', mensaje: 'Tópico creado' });
  });

  it('actualizarConfiguracion should issue a PUT request with body', () => {
    service.actualizarConfiguracion('test-topic', { 'retention.ms': '604800000' }).subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos/test-topic/configuracion');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ configuracion: { 'retention.ms': '604800000' } });
    req.flush({ nombre: 'test-topic', mensaje: 'Configuración actualizada' });
  });

  it('aumentarParticiones should issue a POST request with body', () => {
    service.aumentarParticiones('test-topic', 5).subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos/test-topic/particiones');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ particiones: 5 });
    req.flush({ nombre: 'test-topic', mensaje: 'Particiones aumentadas a 5' });
  });

  it('eliminarTopico con forzar=true should issue DELETE with ?forzar=true', () => {
    service.eliminarTopico('test-topic', true).subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos/test-topic?forzar=true');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('eliminarTopico sin forzar should issue DELETE without forzar parameter', () => {
    service.eliminarTopico('test-topic', false).subscribe();
    const req = httpMock.expectOne('/api/kafka-admin/topicos/test-topic');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
