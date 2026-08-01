const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { app } = require('../index');

function request(server, path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: server.address().port,
        path,
        method: options.method || 'GET',
        headers: options.headers || {}
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({ statusCode: res.statusCode, body });
        });
      }
    );

    req.on('error', reject);

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

test('GET /students returns students with the expected structure', async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const response = await request(server, '/students');
    const students = JSON.parse(response.body);

    assert.ok(Array.isArray(students));
    assert.ok(students.length > 0);

    const student = students[0];
    assert.equal(typeof student.id, 'number');
    assert.equal(typeof student.firstName, 'string');
    assert.equal(typeof student.lastName, 'string');
    assert.equal(typeof student.age, 'number');
    assert.equal(typeof student.email, 'string');
    assert.equal(typeof student.phone, 'string');
    assert.ok(student.address && typeof student.address === 'object');
    assert.equal(typeof student.address.country, 'string');
    assert.equal(typeof student.address.city, 'string');
    assert.equal(typeof student.isActive, 'boolean');
    assert.ok(Array.isArray(student.courses));
  } finally {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('POST /students creates a student with the full structure', async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const payload = JSON.stringify({
      firstName: 'Carlos',
      lastName: 'Mendoza',
      age: 24,
      email: 'carlos.mendoza@email.com',
      phone: '+503 7000 1111',
      address: { country: 'El Salvador', city: 'Santa Ana' },
      isActive: true,
      courses: ['Programación', 'Base de Datos']
    });

    const response = await request(server, '/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload
    });

    assert.equal(response.statusCode, 201);
    const student = JSON.parse(response.body);
    assert.equal(student.firstName, 'Carlos');
    assert.equal(student.lastName, 'Mendoza');
    assert.equal(student.address.city, 'Santa Ana');
    assert.deepEqual(student.courses, ['Programación', 'Base de Datos']);
  } finally {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('students persist to a JSON file and remain available after reload', async () => {
  const tempDataFile = path.join(os.tmpdir(), `students-${Date.now()}.json`);
  fs.writeFileSync(tempDataFile, JSON.stringify([{ id: 1, firstName: 'Persist', lastName: 'Test', age: 20, email: 'persist@test.com', phone: '+503 7000 9999', address: { country: 'El Salvador', city: 'San Salvador' }, isActive: true, courses: ['Matemáticas'] }], null, 2));

  process.env.STUDENTS_FILE = tempDataFile;
  delete require.cache[require.resolve('../index')];

  const { app: reloadedApp } = require('../index');
  const server = reloadedApp.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const payload = JSON.stringify({
      firstName: 'Persisted',
      lastName: 'Student',
      age: 23,
      email: 'persisted@student.com',
      phone: '+503 7000 8888',
      address: { country: 'El Salvador', city: 'Santa Ana' },
      isActive: false,
      courses: ['Base de Datos']
    });

    const response = await request(server, '/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload
    });

    assert.equal(response.statusCode, 201);
    const persistedData = JSON.parse(fs.readFileSync(tempDataFile, 'utf8'));
    assert.ok(persistedData.some((student) => student.firstName === 'Persisted'));
  } finally {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});
