# Ejercicio 3: Bootstrap, Firebase Auth, Storage y APK con Cordova

Aplicación web y móvil desarrollada con React para la asignatura Programación de Componentes. Es la versión final del formulario de registro de clientes: está estilizada con Bootstrap, exige iniciar sesión con Firebase Authentication, sube la foto de cada cliente a Firebase Storage y guarda los datos en Firestore. El mismo código se exporta como aplicación Android (APK) usando Apache Cordova.

## Tecnologías

- React 19 y Vite 7
- Bootstrap 5
- simple-react-validator
- Firebase: Authentication, Firestore Database y Storage
- Apache Cordova, Android Studio (Android SDK) y Gradle

## Requisitos

- Node.js 20 o superior y npm
- Proyecto en Firebase con plan Blaze (requerido por Cloud Storage)
- Para generar el APK: JDK 17, Android Studio con Android SDK, Gradle y Cordova CLI

## Configuración de Firebase

1. Registrar una aplicación web en el proyecto y copiar el `firebaseConfig` en `src/firebase.js`.
2. **Authentication**: habilitar el proveedor "Correo electrónico/contraseña".
3. **Firestore Database**: crear la base de datos y publicar estas reglas:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Ejercicio 2
    match /registros/{id} {
      allow read: if true;
      allow create: if request.resource.data.nombre is string
                    && request.resource.data.correo is string
                    && request.resource.data.edad >= 18;
      allow update, delete: if false;
    }

    // Ejercicio 3: cada usuario solo ve y crea sus propios registros
    match /clientes/{id} {
      allow read: if request.auth != null && resource.data.uid == request.auth.uid;
      allow create: if request.auth != null
                    && request.resource.data.uid == request.auth.uid
                    && request.resource.data.edad >= 18;
      allow update, delete: if false;
    }
  }
}
```

4. **Storage**: crear el bucket y publicar estas reglas:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /fotos/{uid}/{archivo} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow write: if request.auth != null
                   && request.auth.uid == uid
                   && request.resource.size < 2 * 1024 * 1024
                   && request.resource.contentType.matches('image/.*');
    }
  }
}
```

## Ejecución en el navegador

```bash
npm install
npm run dev
```

Versión de producción para la web (carpeta `dist`, usada en Netlify):

```bash
npm run build
```

## Estructura del proyecto

```
ejercicio3-app
├── index.html
├── package.json
├── vite.config.js                Rutas relativas para web y Cordova
├── cordova
│   ├── config.xml                Configuración de la app Android
│   ├── package.json              Plataformas de Cordova
│   └── build.example.json        Plantilla para firmar el APK
└── src
    ├── main.jsx                  Punto de entrada, importa Bootstrap
    ├── App.jsx                   Muestra Login o Panel según la sesión
    ├── index.css                 Estilos propios
    ├── firebase.js               Conexión con Auth, Firestore y Storage
    ├── data
    │   └── regiones.js
    ├── services
    │   ├── authService.js        Registro, inicio y cierre de sesión
    │   └── clientesService.js    Subida de fotos y registros de clientes
    └── components
        ├── Login.jsx             Inicio de sesión y creación de cuenta
        ├── Panel.jsx             Vista principal con sesión iniciada
        ├── BarraNavegacion.jsx   Barra superior con el usuario
        ├── FormularioCliente.jsx Formulario con validaciones y foto
        └── ListaClientes.jsx     Registros del usuario en tarjetas
```

## Requerimientos implementados

| Requerimiento | Implementación |
|---|---|
| Estilizar con Bootstrap | Bootstrap 5 importado en `main.jsx`. Se usan `container`, `row`/`col` (diseño responsivo), `card`, `navbar`, `form-control`, `form-select`, `form-check`, `btn`, `alert`, `badge` y `spinner-border`. Los errores de validación usan `is-invalid` e `invalid-feedback` |
| Firebase Auth | `authService.js` usa `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut` y `onAuthStateChanged`. Sin sesión solo se muestra el login |
| Firebase Storage | `clientesService.js` sube la foto con `uploadBytes` a `fotos/{uid}/` y obtiene su enlace con `getDownloadURL`, que se guarda junto al registro en Firestore |
| Configurar Android Studio, Gradle y Cordova | Carpeta `cordova` con `config.xml` y el script `npm run build:cordova`, que genera la app web dentro de `cordova/www` |
| Exportar a APK | `cordova build android --release` con `packageType: apk` |
| Firmar el APK | Llave creada con `keytool` y configurada en `cordova/build.json` |

## Validaciones

- **Login**: correo obligatorio y válido, contraseña de al menos 6 caracteres y confirmación igual a la contraseña al crear una cuenta (regla propia `igual_password`).
- **Formulario**: las mismas reglas del Ejercicio 2 (nombre, correo, celular chileno, edad de 18 a 99, región, mensaje y términos), más la foto: obligatoria, debe ser imagen (`imagen`) y pesar como máximo 2 MB (`max_2mb`).

## Generación del APK con Cordova

### 1. Preparar el entorno (una sola vez)

- Instalar JDK 17 y definir la variable `JAVA_HOME`.
- Instalar Android Studio y, desde SDK Manager, el Android SDK Platform y las Build-Tools de la versión que pide cordova-android. Definir `ANDROID_HOME` y agregar `platform-tools` al `PATH`.
- Instalar Gradle y agregar su carpeta `bin` al `PATH`.
- Instalar Cordova: `npm install -g cordova`.

### 2. Construir la app y agregar la plataforma

```bash
npm run build:cordova
cd cordova
cordova platform add android
cordova requirements
```

`cordova requirements` debe mostrar Java, Android SDK, Android target y Gradle como instalados.

### 3. Crear la llave de firma

Desde la carpeta raíz del proyecto:

```bash
keytool -genkey -v -keystore registro.keystore -alias registro -keyalg RSA -keysize 2048 -validity 10000
```

Copiar `cordova/build.example.json` como `cordova/build.json` y completar las contraseñas. Tanto la llave como `build.json` están excluidos del repositorio en `.gitignore`.

### 4. Generar el APK firmado

```bash
cd cordova
cordova build android --release
```

El APK queda en `cordova/platforms/android/app/build/outputs/apk/release/app-release.apk`.

### 5. Probar en un dispositivo

Copiar el APK al teléfono e instalarlo (permitiendo la instalación de apps de origen desconocido), o con el teléfono conectado por USB y la depuración USB activa:

```bash
adb install -r platforms/android/app/build/outputs/apk/release/app-release.apk
```

Cada vez que se modifique el código React se debe ejecutar de nuevo `npm run build:cordova` y luego `cordova build android --release`.
