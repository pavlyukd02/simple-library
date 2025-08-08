import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Library System (e2e)', () => {
  let app: INestApplication;
  let jwtUser: string;
  let jwtAdmin: string;
  let userId: number;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('POST /users/register — регистрация пользователя', async () => {
    const res = await request(app.getHttpServer())
      .post('/users/register')
      .send({
        name: 'Test User',
        email: 'user@test.com',
        password: '123456',
      })
      .expect(201);
    expect(res.body).toHaveProperty('id');
    userId = res.body.id;
  });

  it('POST /users/register — регистрация админа', async () => {
    const res = await request(app.getHttpServer())
      .post('/users/register')
      .send({
        name: 'Admin',
        email: 'admin@test.com',
        password: 'adminpass',
        role: 'ADMIN',
      })
      .expect(201);
    expect(res.body).toHaveProperty('id');
  });

  it('POST /auth/login — логин пользователя', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user@test.com', password: '123456' })
      .expect(201);
    expect(res.body).toHaveProperty('access_token');
    jwtUser = res.body.access_token;
  });

  it('POST /auth/login — логин админа', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'adminpass' })
      .expect(201);
    expect(res.body).toHaveProperty('access_token');
    jwtAdmin = res.body.access_token;
  });

  it('GET /users — доступ только для админа', async () => {
    await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${jwtUser}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${jwtAdmin}`)
      .expect(200);
  });

  it('GET /users/:id/active-borrows — доступ только для себя или админа', async () => {
    // Для неавторизованного
    await request(app.getHttpServer())
      .get(`/users/${userId}/active-borrows`)
      .expect(401);
    // Для другого пользователя (jwtAdmin)
    await request(app.getHttpServer())
      .get(`/users/${userId}/active-borrows`)
      .set('Authorization', `Bearer ${jwtAdmin}`)
      .expect(200);
    // Для самого пользователя
    await request(app.getHttpServer())
      .get(`/users/${userId}/active-borrows`)
      .set('Authorization', `Bearer ${jwtUser}`)
      .expect(200);
  });

  it('POST /genres — USER не может создавать жанры', async () => {
    await request(app.getHttpServer())
      .post('/genres')
      .set('Authorization', `Bearer ${jwtUser}`)
      .send({ name: 'Detective' })
      .expect(403);
  });

  it('POST /genres — ADMIN может создавать жанры', async () => {
    await request(app.getHttpServer())
      .post('/genres')
      .set('Authorization', `Bearer ${jwtAdmin}`)
      .send({ name: 'Detective' })
      .expect(201);
  });
});
