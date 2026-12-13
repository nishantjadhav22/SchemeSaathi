const request = require('supertest');
const createApp = require('../app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setupTestDb');

const app = createApp();

const validProfilePayload = {
  fullName: 'Priya Deshmukh',
  dateOfBirth: '1999-05-15',
  gender: 'Female',
  state: 'Maharashtra',
  district: 'Pune',
  annualFamilyIncome: 240000,
  education: 'Graduate',
  educationStatus: 'Completed',
  course: 'B.Sc Computer Science',
  institutionName: 'Savitribai Phule Pune University',
  occupation: 'Private Employee',
  category: 'OBC',
  disabilityDetails: {
    hasDisability: false,
    type: '',
    percentage: null,
  },
  familyDetails: {
    maritalStatus: 'Single',
    familySize: 4,
    dependents: 1,
  },
};

const registerAndLoginCitizen = async (email = 'priya@example.com', fullName = 'Priya Deshmukh') => {
  const agent = request.agent(app);
  const regRes = await agent.post('/api/auth/register').send({
    fullName,
    email,
    mobileNumber: '9876543211',
    password: 'Password@123',
    confirmPassword: 'Password@123',
    acceptedTerms: true,
  });
  return { agent, userId: regRes.body.user.id };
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

describe('Module 1 Citizen Profile API Tests', () => {
  it('creates a citizen profile, auto-calculates age and 100% completion', async () => {
    const { agent } = await registerAndLoginCitizen();

    const createRes = await agent.post('/api/profile').send(validProfilePayload);
    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.profile.state).toBe('Maharashtra');
    expect(createRes.body.profile.district).toBe('Pune');
    expect(typeof createRes.body.profile.age).toBe('number');
    expect(createRes.body.profile.age).toBeGreaterThanOrEqual(24);
    expect(createRes.body.profile.profileCompleted).toBe(true);
    expect(createRes.body.profile.profileCompletionPercentage).toBe(100);
    expect(createRes.body.profile.missingProfileFields).toHaveLength(0);
  });

  it('allows zero annual family income (0 INR)', async () => {
    const { agent } = await registerAndLoginCitizen();

    const createRes = await agent
      .post('/api/profile')
      .send({ ...validProfilePayload, annualFamilyIncome: 0 });

    expect(createRes.status).toBe(201);
    expect(createRes.body.profile.annualFamilyIncome).toBe(0);
    expect(createRes.body.profile.profileCompleted).toBe(true);
  });

  it('fetches the saved citizen profile', async () => {
    const { agent } = await registerAndLoginCitizen();
    await agent.post('/api/profile').send(validProfilePayload);

    const fetchRes = await agent.get('/api/profile');
    expect(fetchRes.status).toBe(200);
    expect(fetchRes.body.profile.occupation).toBe('Private Employee');
    expect(fetchRes.body.profile.course).toBe('B.Sc Computer Science');
  });

  it('updates an existing citizen profile and persists changes', async () => {
    const { agent } = await registerAndLoginCitizen();
    await agent.post('/api/profile').send(validProfilePayload);

    const updateRes = await agent.put('/api/profile').send({
      district: 'Nagpur',
      occupation: 'Business Owner',
      annualFamilyIncome: 450000,
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.profile.district).toBe('Nagpur');
    expect(updateRes.body.profile.occupation).toBe('Business Owner');
    expect(updateRes.body.profile.annualFamilyIncome).toBe(450000);

    const refetched = await agent.get('/api/profile');
    expect(refetched.body.profile.district).toBe('Nagpur');
  });

  it('rejects profile creation with missing required fields', async () => {
    const { agent } = await registerAndLoginCitizen();

    const res = await agent.post('/api/profile').send({
      fullName: 'Priya Deshmukh',
    });

    expect(res.status).toBe(400);
    expect(res.body.errors.dateOfBirth).toBeDefined();
    expect(res.body.errors.state).toBeDefined();
    expect(res.body.errors.district).toBeDefined();
    expect(res.body.errors.annualFamilyIncome).toBeDefined();
    expect(res.body.errors.occupation).toBeDefined();
  });

  it('rejects invalid negative income', async () => {
    const { agent } = await registerAndLoginCitizen();

    const res = await agent
      .post('/api/profile')
      .send({ ...validProfilePayload, annualFamilyIncome: -5000 });

    expect(res.status).toBe(400);
    expect(res.body.errors.annualFamilyIncome).toBeDefined();
  });

  it('rejects future or invalid date of birth', async () => {
    const { agent } = await registerAndLoginCitizen();

    const res = await agent
      .post('/api/profile')
      .send({ ...validProfilePayload, dateOfBirth: '2099-01-01' });

    expect(res.status).toBe(400);
    expect(res.body.errors.dateOfBirth).toBeDefined();
  });

  it('blocks unauthorized access to profile endpoints', async () => {
    const getRes = await request(app).get('/api/profile');
    const postRes = await request(app).post('/api/profile').send(validProfilePayload);
    const putRes = await request(app).put('/api/profile').send({ district: 'Nagpur' });

    expect(getRes.status).toBe(401);
    expect(postRes.status).toBe(401);
    expect(putRes.status).toBe(401);
  });

  it('blocks attempts to access or modify another citizen profile', async () => {
    const citizenOne = await registerAndLoginCitizen('citizen1@example.com', 'Citizen One');
    const citizenTwo = await registerAndLoginCitizen('citizen2@example.com', 'Citizen Two');

    const getOtherParam = await citizenOne.agent.get(`/api/profile/${citizenTwo.userId}`);
    expect(getOtherParam.status).toBe(403);

    const putOtherParam = await citizenOne.agent
      .put(`/api/profile/${citizenTwo.userId}`)
      .send({ district: 'HackedDistrict' });
    expect(putOtherParam.status).toBe(403);

    const putOtherBody = await citizenOne.agent
      .put('/api/profile')
      .send({ userId: citizenTwo.userId, district: 'HackedDistrict' });
    expect(putOtherBody.status).toBe(403);
  });
});
