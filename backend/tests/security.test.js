const request = require('supertest');
const createApp = require('../app');
const { User } = require('../models/User');
const { AUTH_COOKIE_NAME } = require('../utils/cookieOptions');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setupTestDb');

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe('Module 1 Security & Hardening Tests', () => {
  it('hashes passwords in MongoDB and never returns password hashes in API responses', async () => {
    const app = createApp();
    const agent = request.agent(app);

    const registerRes = await agent.post('/api/auth/register').send({
      fullName: 'Vikram Patel',
      email: 'vikram@example.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      acceptedTerms: true,
    });

    expect(registerRes.status).toBe(201);
    expect(JSON.stringify(registerRes.body)).not.toContain('Password@123');
    expect(registerRes.body.user.password).toBeUndefined();

    const dbUser = await User.findOne({ email: 'vikram@example.com' }).select('+password');
    expect(dbUser.password).not.toBe('Password@123');
    expect(dbUser.password.startsWith('$2')).toBe(true);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.body.user.password).toBeUndefined();

    const profileRes = await agent.get('/api/profile');
    expect(profileRes.body.profile.password).toBeUndefined();
  });

  it('sets HttpOnly authentication cookie and enforces protected routes', async () => {
    const app = createApp();

    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Meera Nair',
      email: 'meera@example.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      acceptedTerms: true,
    });

    const cookies = regRes.headers['set-cookie'] || [];
    const authCookie = cookies.find((c) => c.startsWith(`${AUTH_COOKIE_NAME}=`));
    expect(authCookie).toBeDefined();
    expect(authCookie).toContain('HttpOnly');

    const unauthRes = await request(app).get('/api/auth/me');
    expect(unauthRes.status).toBe(401);
  });

  it('prevents overwriting protected account fields (email/password) via /api/profile', async () => {
    const app = createApp();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      fullName: 'Rohan Joshi',
      email: 'rohan@example.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      acceptedTerms: true,
    });

    const updateRes = await agent.put('/api/profile').send({
      district: 'Thane',
      email: 'hijack@example.com',
      password: 'HijackedPassword@1',
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.profile.email).toBe('rohan@example.com');
    expect(updateRes.body.profile.district).toBe('Thane');

    const loginOldPassword = await request(app).post('/api/auth/login').send({
      email: 'rohan@example.com',
      password: 'Password@123',
    });
    expect(loginOldPassword.status).toBe(200);
  });

  it('enforces rate limiting headers and blocks excessive auth attempts with 429', async () => {
    const strictApp = createApp({ authRateLimitMax: 3 });

    for (let i = 0; i < 3; i += 1) {
      const res = await request(strictApp).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'Password@123',
      });
      expect(res.headers['ratelimit-limit']).toBe('3');
    }

    const blockedRes = await request(strictApp).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'Password@123',
    });

    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body.code).toBe('AUTH_RATE_LIMITED');
  });

  it('enforces CORS policy for allowed and disallowed origins', async () => {
    const app = createApp({ allowedOrigins: ['http://localhost:3000'] });

    const allowedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:3000');

    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(allowedRes.headers['access-control-allow-credentials']).toBe('true');

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://malicious.example.com');

    expect(blockedRes.status).toBe(403);
  });
});
