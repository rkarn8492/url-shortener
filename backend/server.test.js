const request = require('supertest');
const { app, urlDB, clickDB, rateLimit } = require('./server');

// Mock crypto for consistent testing
jest.mock('crypto', () => ({
  randomBytes: jest.fn(() => Buffer.from('test')),
}));

describe('URL Shortener API', () => {
  beforeEach(() => {
    // Clear databases before each test
    urlDB.clear();
    clickDB.clear();
    rateLimit.clear();
  });

  describe('GET /', () => {
    it('should return API running message', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.text).toBe('URL Shortener API Running');
    });
  });

  describe('POST /api/shorten', () => {
    it('should create a short URL', async () => {
      const response = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com' });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('shortUrl');
      expect(response.body).toHaveProperty('code');
    });

    it('should return error for missing URL', async () => {
      const response = await request(app)
        .post('/api/shorten')
        .send({});
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('URL required');
    });

    it('should enforce rate limiting', async () => {
      // Simulate rate limit exceeded
      rateLimit.set('127.0.0.1', { count: 5, start: Date.now() });
      const response = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com' });
      expect(response.status).toBe(429);
      expect(response.body.error).toBe('Too Many Requests');
    });
  });

  describe('GET /:code', () => {
    it('should redirect to original URL', async () => {
      // First create a short URL
      const createResponse = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com' });
      const code = createResponse.body.code;

      const response = await request(app).get(`/${code}`);
      expect(response.status).toBe(302); // Redirect
      expect(response.headers.location).toBe('https://example.com');
    });

    it('should return 404 for invalid code', async () => {
      const response = await request(app).get('/invalid');
      expect(response.status).toBe(404);
      expect(response.text).toBe('Not found');
    });
  });

  describe('GET /api/analytics/:code', () => {
    it('should return analytics for existing code', async () => {
      // Create a short URL and simulate clicks
      const createResponse = await request(app)
        .post('/api/shorten')
        .send({ url: 'https://example.com' });
      const code = createResponse.body.code;

      // Simulate clicks
      clickDB.get(code).push(Date.now());

      const response = await request(app).get(`/api/analytics/${code}`);
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('totalClicks', 1);
      expect(response.body).toHaveProperty('clicksByDate');
    });

    it('should return 404 for non-existing code', async () => {
      const response = await request(app).get('/api/analytics/invalid');
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Not found');
    });
  });

  describe('GET /api/urls', () => {
    it('should return list of all short codes', async () => {
      // Create some URLs
      await request(app).post('/api/shorten').send({ url: 'https://example1.com' });
      await request(app).post('/api/shorten').send({ url: 'https://example2.com' });

      const response = await request(app).get('/api/urls');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });
  });
});
