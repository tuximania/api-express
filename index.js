const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const app = express();
const port = process.env.PORT || 3000;
const dataFilePath = process.env.STUDENTS_FILE || path.join(__dirname, 'students.json');

app.use(express.json());

const defaultStudents = [
  {
    id: 1,
    firstName: 'Juan',
    lastName: 'Pérez',
    age: 20,
    email: 'juan.perez@email.com',
    phone: '+503 7000 0000',
    address: { country: 'El Salvador', city: 'San Salvador' },
    isActive: true,
    courses: ['Matemáticas', 'Programación', 'Base de Datos']
  },
  {
    id: 2,
    firstName: 'Ana',
    lastName: 'López',
    age: 22,
    email: 'ana.lopez@email.com',
    phone: '+503 7000 1111',
    address: { country: 'El Salvador', city: 'Santa Ana' },
    isActive: true,
    courses: ['Diseño', 'Algoritmos']
  },
  {
    id: 3,
    firstName: 'Carlos',
    lastName: 'Mendoza',
    age: 19,
    email: 'carlos.mendoza@email.com',
    phone: '+503 7000 2222',
    address: { country: 'El Salvador', city: 'San Miguel' },
    isActive: false,
    courses: ['Redes', 'Bases de Datos']
  }
];

function loadStudentsFromFile() {
  try {
    if (fs.existsSync(dataFilePath)) {
      const rawData = fs.readFileSync(dataFilePath, 'utf8');
      const parsedData = JSON.parse(rawData);

      if (Array.isArray(parsedData) && parsedData.length > 0) {
        return parsedData;
      }
    }
  } catch (error) {
    console.warn(`No se pudo cargar ${dataFilePath}: ${error.message}`);
  }

  fs.writeFileSync(dataFilePath, JSON.stringify(defaultStudents, null, 2), 'utf8');
  return defaultStudents;
}

function saveStudentsToFile() {
  fs.writeFileSync(dataFilePath, JSON.stringify(students, null, 2), 'utf8');
}

let students = loadStudentsFromFile();

function findStudent(id) {
  return students.find((student) => student.id === id);
}

function isValidStudentPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }

  const { firstName, lastName, age, email, phone, address, isActive, courses } = payload;

  if (typeof firstName !== 'string' || firstName.trim() === '') return false;
  if (typeof lastName !== 'string' || lastName.trim() === '') return false;
  if (typeof age !== 'number' || !Number.isInteger(age) || age <= 0) return false;
  if (typeof email !== 'string' || email.trim() === '') return false;
  if (typeof phone !== 'string' || phone.trim() === '') return false;
  if (!address || typeof address !== 'object' || Array.isArray(address)) return false;
  if (typeof address.country !== 'string' || address.country.trim() === '') return false;
  if (typeof address.city !== 'string' || address.city.trim() === '') return false;
  if (typeof isActive !== 'boolean') return false;
  if (!Array.isArray(courses) || courses.length === 0 || courses.some((course) => typeof course !== 'string' || course.trim() === '')) {
    return false;
  }

  return true;
}

function buildStudent(payload, id) {
  return {
    id,
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    age: payload.age,
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    address: {
      country: payload.address.country.trim(),
      city: payload.address.city.trim()
    },
    isActive: payload.isActive,
    courses: payload.courses.map((course) => course.trim())
  };
}

app.get('/', (req, res) => {
  res.json({
    message: 'API REST de estudiantes activa',
    endpoints: ['/students', '/students/:id']
  });
});

app.get('/students', (req, res) => {
  res.json(students);
});

app.get('/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const student = findStudent(id);

  if (!student) {
    return res.status(404).json({ error: 'Estudiante no encontrado' });
  }

  res.json(student);
});

app.post('/students', (req, res) => {
  if (!isValidStudentPayload(req.body)) {
    return res.status(400).json({ error: 'Datos de estudiante inválidos. Se requiere firstName, lastName, age, email, phone, address, isActive y courses.' });
  }

  const nextId = students.length > 0 ? Math.max(...students.map((student) => student.id)) + 1 : 1;
  const newStudent = buildStudent(req.body, nextId);

  students.push(newStudent);
  saveStudentsToFile();
  res.status(201).json(newStudent);
});

app.put('/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const student = findStudent(id);

  if (!student) {
    return res.status(404).json({ error: 'Estudiante no encontrado' });
  }

  if (!isValidStudentPayload(req.body)) {
    return res.status(400).json({ error: 'Datos de estudiante inválidos. Se requiere firstName, lastName, age, email, phone, address, isActive y courses.' });
  }

  Object.assign(student, buildStudent(req.body, id));
  saveStudentsToFile();
  res.json(student);
});

app.delete('/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = students.findIndex((student) => student.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Estudiante no encontrado' });
  }

  students.splice(index, 1);
  saveStudentsToFile();
  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Servidor Express escuchando en http://localhost:${port}`);
  });
}

module.exports = { app, students };
