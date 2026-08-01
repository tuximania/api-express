# API REST con Express

Proyecto de ejemplo para una API REST de administración de estudiantes usando Node.js y Express.

![Diagrama de la API REST de estudiantes](./assets/api-rest-students.svg)

## Requisitos
- Servidor Express en `index.js`
- Datos de estudiantes guardados en un archivo JSON en disco
- Endpoints funcionales para `GET`, `POST`, `PUT` y `DELETE`
- Respuestas JSON con códigos HTTP correctos
- Sin base de datos

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

El servidor arrancará en `http://localhost:3000`.

## Pruebas manuales

### Con navegador
- `http://localhost:3000/`
- `http://localhost:3000/students`
- `http://localhost:3000/students/1`

### Con VS Code REST Client
Abre el archivo `api-requests.http` y ejecuta las peticiones con el botón `Send Request`.

### Con PowerShell
Ejemplo de `Invoke-RestMethod` para crear un estudiante:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/students" `
  -ContentType "application/json" `
  -Body '{
    "firstName":"Ana",
    "lastName":"García",
    "age":21,
    "email":"ana@email.com",
    "phone":"+503 7000 3333",
    "address":{"country":"El Salvador","city":"Soyapango"},
    "isActive":true,
    "courses":["Programación","Diseño"]
  }'
```

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/students` | Devuelve todos los estudiantes |
| GET | `/students/:id` | Devuelve el estudiante con el ID indicado |
| POST | `/students` | Crea un nuevo estudiante |
| PUT | `/students/:id` | Actualiza un estudiante existente |
| DELETE | `/students/:id` | Elimina un estudiante |

## Estructura de datos del estudiante

```json
{
  "id": 1,
  "firstName": "Juan",
  "lastName": "Pérez",
  "age": 20,
  "email": "juan.perez@email.com",
  "phone": "+503 7000 0000",
  "address": {
    "country": "El Salvador",
    "city": "San Salvador"
  },
  "isActive": true,
  "courses": ["Matemáticas", "Programación", "Base de Datos"]
}
```

## JSON de ejemplo para `POST` y `PUT`

```json
{
  "firstName": "Alejandro",
  "lastName": "López",
  "age": 21,
  "email": "alejandro.lopez@email.com",
  "phone": "+503 7000 1234",
  "address": {
    "country": "El Salvador",
    "city": "Santa Tecla"
  },
  "isActive": true,
  "courses": ["Programación", "Base de Datos"]
}
```

## Comportamiento
- `201 Created` al crear un estudiante
- `200 OK` al consultar o actualizar datos
- `204 No Content` al eliminar un estudiante
- `400 Bad Request` si los datos son inválidos
- `404 Not Found` si no existe el estudiante
