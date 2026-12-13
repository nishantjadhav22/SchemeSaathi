const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../app');
const { env } = require('../config/env');
const { AUTH_COOKIE_NAME } = require('../utils/cookieOptions');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setupTestDb');

const app = createApp();

const validRegisterPayload = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@example.com',
  mobileNumber: '9876543210',
  password: 'Password@123',
  confirmPassword: 'Password@123',
  acceptedTerms: true,
};

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe('Module 1 Authentication API Tests', () => {
  describe('POST /api/auth/register', () => {
    it('registers a citizen successfully with valid data and sets HTTP-only cookie', async () => {
      const res = await request(app).post('/api/auth/register').send(validRegisterPayload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe('aarav.sharma@example.com');
      expect(res.body.user.fullName).toBe('Aarav Sharma');
      expect(res.body.user.password).toBeUndefined();

      const setCookie = res.headers['set-cookie'] || [];
      expect(setCookie.some((c) => c.startsWith(`${AUTH_COOKIE_NAME}=`) && c.includes('HttpOnly'))).toBe(
        true
      );
    });

    it('registers a citizen without optional mobile number', async () => {
      const { mobileNumber, ...withoutMobile } = validRegisterPayload;
      const res = await request(app).post('/api/auth/register').send(withoutMobile);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.mobileNumber).toBe('');
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send(validRegisterPayload);
      const res = await request(app).post('/api/auth/register').send(validRegisterPayload);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegisterPayload, email: 'invalid-email' });

      expect(res.status).toBe(400);
      expect(res.body.errors.email).toBeDefined();
    });

    it('rejects weak password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegisterPayload, password: 'weak', confirmPassword: 'weak' });

      expect(res.status).toBe(400);
      expect(res.body.errors.password).toBeDefined();
    });

    it('rejects missing required fields', async () => {
      const res = await request(app).post('/api/auth/register').send({});

      expect(res.status).toBe(400);
      expect(res.body.errors.fullName).toBeDefined();
      expect(res.body.errors.email).toBeDefined();
      expect(res.body.errors.password).toBeDefined();
      expect(res.body.errors.acceptedTerms).toBeDefined();
    });

    it('rejects password confirmation mismatch', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegisterPayload, confirmPassword: 'Different@123' });

      expect(res.status).toBe(400);
      expect(res.body.errors.confirmPassword).toBeDefined();
    });

    it('rejects invalid mobile number when provided', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegisterPayload, mobileNumber: '12345' });

      expect(res.status).toBe(400);
      expect(res.body.errors.mobileNumber).toBeDefined();
    });
  });

  describe('POST /api/auth/login, GET /api/auth/me & POST /api/auth/logout', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validRegisterPayload);
    });

    it('logs in with correct credentials and persists session cookie for /api/auth/me', async () => {
      const agent = request.agent(app);

      const loginRes = await agent.post('/api/auth/login').send({
        email: validRegisterPayload.email,
        password: validRegisterPayload.password,
        rememberMe: true,
      });

      expect(loginRes.status).toBe(200);
      expect(loginRes.body.success).toBe(true);
      expect(loginRes.body.user.email).toBe(validRegisterPayload.email);
      expect(loginRes.body.user.password).toBeUndefined();

      const meRes = await agent.get('/api/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.email).toBe(validRegisterPayload.email);

      const logoutRes = await agent.post('/api/auth/logout');
      expect(logoutRes.status).toBe(200);

      const meAfterLogout = await agent.get('/api/auth/me');
      expect(meAfterLogout.status).toBe(401);
    });

    it('rejects incorrect password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: validRegisterPayload.email,
        password: 'WrongPassword@1',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects unregistered email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password@123',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects missing credentials with 400', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: '',
        password: '',
      });

      expect(res.status).toBe(400);
      expect(res.body.errors.email).toBeDefined();
      expect(res.body.errors.password).toBeDefined();
    });

    it('rejects expired JWT session with 401 SESSION_EXPIRED', async () => {
      const expiredToken = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, env.JWT_SECRET, {
        expiresIn: '-10s',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`${AUTH_COOKIE_NAME}=${expiredToken}`]);

      expect(res.status).toBe(401);
      expect(res.body.code).toBe('SESSION_EXPIRED');
    });

    it('rejects malformed JWT session with 401 INVALID_TOKEN', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`${AUTH_COOKIE_NAME}=invalid.jwt.token`]);

      expect(res.status).toBe(401);
      expect(res.body.code).toBe('INVALID_TOKEN');
    });
  });
});
