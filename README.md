# Lambda Project Base

Proyecto base para construir APIs serverless con AWS Lambda usando Serverless Framework v4, TypeScript, arquitectura hexagonal y múltiples stacks independientes.

## Requisitos previos

- [Node.js 20+](https://nodejs.org)
- [AWS CLI](https://aws.amazon.com/cli/)
- Serverless Framework v4: `npm install -g serverless`

---

## Opción A: Usar este repo como plantilla

```bash
git clone <este-repo> mi-proyecto
cd mi-proyecto
```

Edita los siguientes valores en todos los `serverless.yml` y en las plantillas de `bootstrap-templates/`:
- `org` → tu organización en Serverless Dashboard
- `app` → tu app en Serverless Dashboard
- `lambda-second-project` → nombre de tu proyecto

Luego:
```bash
npm install
```

---

## Opción B: Crear desde cero

### 1. Crear el proyecto con Serverless Framework

```bash
serverless
```

Selecciona `AWS / Node.js / TypeScript`, ingresa el nombre del proyecto. Puedes omitir el Serverless Dashboard.

```bash
cd nombre-del-proyecto
npm init -y
```

### 2. Limpiar archivos por defecto

Elimina los archivos que genera Serverless:
```bash
rm -f handler.ts handler.js serverless.yml
rm -rf src
```

### 3. Instalar dependencias base

```bash
# Dependencias de runtime
npm install aws-lambda

# Dependencias de desarrollo
npm install --save-dev @types/aws-lambda @types/node serverless-offline
```

### 4. Ejecutar el script de inicialización

```bash
bash scripts/init.sh
```

Esto crea automáticamente:
- `infra/apiGateway/` — API Gateway HTTP compartido
- `layers/shared/` — layer con utilidades compartidas
- `bootstrap-templates/` — plantillas para nuevos stacks
- `scripts/create-stack.sh` — script para crear stacks
- Configura `serverless-compose.yml`, `tsconfig.json` y `package.json`

### 5. Configurar credenciales AWS

```bash
aws configure --profile nombre-de-tu-perfil

# Verificar
aws sts get-caller-identity --profile nombre-de-tu-perfil
```

### 6. Instalar dependencias

```bash
npm install
```

---

## Crear un nuevo stack de negocio

```bash
# Un stack
npm run create-stack payments

# Varios a la vez
npm run create-stack payments notifications webhooks
```

Después de crear stacks, corre `npm install` para registrar los workspaces.

Estructura generada:
```
stacks/<nombre>/
├── serverless.yml
├── package.json
├── src/
│   └── hello<Nombre>.ts              ← handler de ejemplo
├── layer/
│   └── <nombre>/                     ← arquitectura hexagonal
│       ├── application/
│       │   └── usecases/
│       ├── domain/
│       │   ├── entities/
│       │   ├── exceptions/
│       │   ├── repositories/         ← interfaces / puertos
│       │   └── services/
│       └── infrastructure/
│           ├── repositories/         ← implementaciones concretas
│           ├── adapters/             ← servicios externos
│           └── mappers/              ← dominio ↔ persistencia
└── tests/
    └── integration/
```

---

## Arquitectura del proyecto

```
infra/
  apiGateway/          ← HTTP API Gateway V2 compartido
layers/
  shared/              ← código compartido entre todos los stacks
stacks/
  <nombre>/            ← un stack por dominio de negocio
bootstrap-templates/   ← plantillas para generar nuevos stacks
scripts/
  init.sh              ← inicializa el proyecto base
  create-stack.sh      ← crea un nuevo stack de negocio
serverless-compose.yml ← orquesta todos los servicios
```

### Orden de deploy

```
sharedLayer → apiGateway → stacks de negocio (en paralelo)
```

### Flujo de dependencias en cada stack (arquitectura hexagonal)

```
src/handler → application/usecases → domain ← infrastructure
```

### Layer compartido

`@lambda-project/shared` está disponible en todos los stacks:

```typescript
import { ok, created, notFound, badRequest, internalError } from "@lambda-project/shared";

export const myHandler = async (event: APIGatewayProxyEvent) => {
  return ok({ message: "Hello" });
};
```

---

## Deploy

```bash
# Dev (por defecto)
serverless deploy --aws-profile nombre-de-tu-perfil

# Producción
serverless deploy --stage prod --aws-profile nombre-de-tu-perfil
```

Todos los stacks usan la misma URL base del API Gateway compartido:
```
GET https://<id>.execute-api.us-east-1.amazonaws.com/users
GET https://<id>.execute-api.us-east-1.amazonaws.com/orders
```

---

## Remover recursos de AWS

```bash
# Desde el directorio de cada stack
cd stacks/users
serverless remove --aws-profile nombre-de-tu-perfil

# O directamente con AWS CLI
aws cloudformation delete-stack \
  --stack-name lambda-second-project-users-dev \
  --profile nombre-de-tu-perfil
```

---

## Referencia de comandos

| Acción | Comando |
|---|---|
| Crear stack | `npm run create-stack <nombre>` |
| Deploy todos | `serverless deploy --aws-profile <perfil>` |
| Deploy a prod | `serverless deploy --stage prod --aws-profile <perfil>` |
| Dev local | `serverless offline` |
| Ver logs | `cd stacks/<nombre> && serverless logs -f <función> --aws-profile <perfil>` |
