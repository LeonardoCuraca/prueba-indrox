# Plataforma de Gestión de Campañas Amazon Ads (Simulación)

Esta prueba técnica provee una solución Full Stack simple para le gestión y monitoreo de campañas publicitarias, simulando una integración con la API de Amazon Ads. El sistema permite crear campañas, manejar errores simulados de terceros y actualizar estados en tiempo real mediante tareas asíncronas.

## 🚀 Instalación y Ejecución (Recomendado)

El proyecto está configurado para levantarse con un solo comando gracias a Docker.

1. **Clonar el repositorio:**
```bash
git clone <URL_DEL_REPOSITORIO>
cd <NOMBRE_CARPETA>
```

2. **Iniciar la Aplicación:**
Ejecuta el siguiente comando en la raíz del proyecto:
```bash
docker-compose up --build
```

3. **Acceder a la Plataforma:**
* **Frontend:** [http://localhost:5173](http://localhost:5173)
* **Backend API:** [http://localhost:8000/api/ads/campaigns/](http://localhost:8000/api/ads/campaigns/)

---

## 🧪 Pruebas de Funcionalidad

### 1. Crear Campaña
* Llena el formulario con Nombre, Presupuesto y Keywords.
* Al dar clic en "Crear", el backend contactará al servicio Mock.
* **Éxito (80%):** La campaña aparece en la tabla (estado `PROCESSING` o `ACTIVE`) con un ID externo (ej. `AMZ-XXXX`).
* **Error (20%):** Verás un mensaje de error rojo en el frontend y la campaña no se guardará.

### 2. Actualización Automática
* Observa la tabla. Sin recargar la página, los datos se refrescan cada 5 segundos gracias a React Query.

### 3. Tarea Asíncrona
* Si una campaña queda en estado `PROCESSING`, espera **1 minuto**.
* Celery Beat disparará el Worker, consultará el servicio Mock y actualizará el estado a `ACTIVE` o `FAILED` automáticamente.

---

## ⚠️ ¿Docker no funcionó? Ejecución Manual

Es probable que por temas de tiempo de ejecución, el proyecto se haya subido sin haber probado el comando docker-compose up --build, por lo que tendrás que realizar los siguientes cambios:

### 1. Iniciar Base de Datos (Redis)
Iniciar Redis con 
```bash
docker run -p 6379:6379 redis
```
En el archivo settings.py editar `CELERY_BROKER_URL` y `CELERY_RESULT_BACKEND`.
Reemplazar `redis` por `localhost`.

### 2. Iniciar el Backend (Terminal 1)
```bash
cd backend
# Activar entorno virtual

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### 3. Iniciar Tareas Asíncronas (Terminales 2 y 3)
Desde la carpeta `backend/` (con el entorno virtual activado):

* **Terminal 2 (Worker):**
    * *Windows:* `celery -A core worker -l info --pool=solo`
    * *Mac/Linux:* `celery -A core worker -l info`
* **Terminal 3 (Beat):**
    * `celery -A core beat -l info`

### 4. Iniciar el Frontend (Terminal 4)
```bash
cd frontend
npm install
npm run dev
```