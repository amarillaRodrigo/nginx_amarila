# Gestor de Tareas

## Verificar instalación de docker
```bash
docker --version
docker-compose --version
```

## Ejecutar el proyecto

1. Copiar configuración del backend:
```bash
cp backend/.env.example backend/.env
```

2. Levantar todos los servicios:
```bash
docker-compose up --build -d
```

3. Abrir en el navegador:
- Frontend: http://localhost
- API: http://localhost/api/tasks

## Comandos útiles

Ver logs:
```bash
docker-compose logs -f
```

Parar servicios:
```bash
docker-compose down
```