import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RabbitAdminService } from './rabbit-admin.service';

describe('RabbitAdminService', () => {
  let service: RabbitAdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RabbitAdminService],
    });
    service = TestBed.inject(RabbitAdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('nodos should issue a GET request', () => {
    service.nodos().subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/nodes');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('colas should issue a GET request', () => {
    service.colas().subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/queues');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('exchanges should issue a GET request', () => {
    service.exchanges().subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/exchanges');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('bindings should issue a GET request', () => {
    service.bindings().subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/bindings');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('crearCola should issue a POST request', () => {
    service.crearCola({ nombre: 'demo.q' }).subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/queues');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nombre: 'demo.q' });
    req.flush({ nombre: 'demo.q', mensajes: 0, consumidores: 0 });
  });

  it('eliminarCola should issue a DELETE request', () => {
    service.eliminarCola('demo.q').subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/queues/demo.q');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('crearExchange should issue a POST request', () => {
    service.crearExchange({ nombre: 'demo.topic', tipo: 'TOPIC' }).subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/exchanges');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nombre: 'demo.topic', tipo: 'TOPIC' });
    req.flush({ nombre: 'demo.topic', tipo: 'TOPIC', durable: true });
  });

  it('eliminarExchange should issue a DELETE request', () => {
    service.eliminarExchange('demo.topic').subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/exchanges/demo.topic');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('crearBinding should issue a POST request', () => {
    service.crearBinding({ exchange: 'demo.topic', cola: 'demo.q', routingKey: 'demo.*' }).subscribe();
    const req = httpMock.expectOne('/api/rabbit-admin/bindings');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      exchange: 'demo.topic',
      cola: 'demo.q',
      routingKey: 'demo.*',
    });
    req.flush({ exchange: 'demo.topic', cola: 'demo.q', routingKey: 'demo.*' });
  });

  it('eliminarBinding should issue a DELETE request with query params', () => {
    service.eliminarBinding({ exchange: 'demo.topic', cola: 'demo.q', routingKey: 'demo.*' }).subscribe();
    const req = httpMock.expectOne(
      (request) => request.url === '/api/rabbit-admin/bindings' && request.method === 'DELETE',
    );
    expect(req.request.params.get('cola')).toBe('demo.q');
    expect(req.request.params.get('exchange')).toBe('demo.topic');
    expect(req.request.params.get('routingKey')).toBe('demo.*');
    req.flush(null);
  });
});
