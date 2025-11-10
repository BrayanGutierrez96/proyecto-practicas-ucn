# 🎓 Sistema de Gestión de Prácticas Universitarias

Plataforma web para gestionar el proceso de prácticas profesionales universitarias, permitiendo:

- Registro de estudiantes y empresas
- Publicación de vacantes laborales
- Postulación a prácticas
- Registro de informes de práctica
- Inicio de sesión y control de acceso por roles (Student / Company / Admin)

---

## 🚀 Tecnologías Utilizadas

| Componente | Tecnología |
|----------|------------|
Backend | Node.js, Express.js  
Base de Datos | MongoDB + Mongoose  
Autenticación | JWT (JSON Web Tokens)  
---

## 📦 Características del Sistema

| Funcionalidad | Descripción |
|--------------|-------------|
👨‍🎓 Registro de estudiantes | Guardado de datos académicos  
🏢 Registro de empresas | Información empresarial básica  
💼 Gestión de vacantes | Empresas crean oportunidades laborales  
✋ Postulación a vacantes | Estudiantes aplican a ofertas  
📄 Registro de informes | Estudiantes cargan reportes de práctica  
🔐 Login con JWT | Control de acceso seguro  
🛂 Roles | Student, Company, Admin  

---

## 🗂️ Arquitectura del Proyecto

src/
├── controllers/
├── middlewares/
├── routes/
├── schemas/
├── utils/
├── app.js
└── db.js


---

## 🧠 Modelos Principales

### Student
| Campo | Tipo |
|---|---|
name | String  
age | Number  
major | String  

### Company
| Campo | Tipo |
|---|---|
name | String  
industry | String  
location | String  

### User
| Campo | Tipo |
|---|---|
email | String  
password | String (encriptado)  
role | "student" / "company" / "admin"  
studentId *(opcional)* | ObjectId  
companyId *(opcional)* | ObjectId  

### Vacancy
| Campo | Tipo |
|---|---|
position | String  
department | String  
location | String  
salary | Number  
companyId | ObjectId (Company)  

### Application
| Campo | Tipo |
|---|---|
studentId | ObjectId  
vacancyId | ObjectId  
status | applied / reviewed / accepted / rejected  

> 📌 *Índice único evita doble postulación*

### Internship Report
| Campo | Tipo |
|---|---|
title | String  
content | String  
studentId | ObjectId  
companyId | ObjectId  

---

## 🔐 Control de Acceso

| Acción | Student | Company | Admin |
|--------|--------|---------|-------|
Ver vacantes | ✅ | ✅ | ✅ |
Postular a vacantes | ✅ | ❌ | ❌ |
Crear vacantes | ❌ | ✅ | ✅ |
Subir informes | ✅ | ❌ | ✅ |
Ver postulaciones | Solo propias | Solo de sus vacantes | ✅ |

---

## 🌐 Endpoints Principales

### Autenticación
| Método | Ruta |
|---|---|
POST | `/app/v1/session/register`  
POST | `/app/v1/session/login`  
POST | `/app/v1/session/logout`  

### Estudiantes / Empresas
| Método | Ruta |
|---|---|
POST | `/app/v1/students`  
POST | `/app/v1/companies`  

### Vacantes
| Método | Ruta |
|---|---|
POST | `/app/v1/vacancies` *(Company)*  
GET | `/app/v1/vacancies`  

### Postulaciones
| Método | Ruta |
|---|---|
POST | `/app/v1/applications` *(Student)*  
GET | `/app/v1/applications`  

### Informes de Práctica
| Método | Ruta |
|---|---|
POST | `/app/v1/internship-reports`  
GET | `/app/v1/internship-reports`  

---

## ⚙️ Variables de Entorno

Crear archivo `.env`:

```env
PORT=3000
MONGO_URI=<URL_DE_MONGO>
JWT_SECRET=superSecreto123
```

▶️ Ejecución
```env
npm install
npm run dev
```

✅ Flujo de Uso
```env
Crear estudiante y empresa

Registrar cuentas (student, company)

Login para obtener token

Empresa publica vacante

Estudiante aplica a vacante

Estudiante sube informe

Consultas según rol
```
📌 To-Do / Próximos pasos

 Frontend con React + TailwindCSS

 Protección completa por rol en UI

 Tests con Vitest 

 Depliegue en Railway

👨‍💻 Autor

###### Brayan Steven Gutiérrez Navarro
Universidad Católica del Norte
Taller Integrador – Unidad 3 (12.5%)