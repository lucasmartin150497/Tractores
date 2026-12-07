# Horas de tractores

App para el celular (PWA): se instala con ícono propio («TRACTORES»), abre a pantalla completa y funciona sin señal.

## Qué hace
- Un tarjeta por tractor con el horómetro actual, horas de los últimos 30 días y cuánto falta para el service (verde / naranja cuando falta poco / rojo si está vencido).
- «Cargar horas»: horómetro al empezar (se completa solo) y al terminar, operador, tarea, lote y nota.
- Registrar service, agregar / editar / borrar tractores, editar o borrar registros (con «Deshacer»).
- «Copiar planilla» para pegar los registros en Excel o Numbers.

## Para publicarla (una sola vez)
1. **GitHub** (gratis): crear una cuenta, conectarla en claude.ai → Configuración → Conectores → GitHub, y avisarle a Claude. Claude sube el código y la publica con GitHub Pages en una dirección tipo `https://usuario.github.io/horas-tractores/`.
2. **Firebase** (gratis, para que todos vean los mismos datos): en console.firebase.google.com crear un proyecto → agregar una app Web → copiar la configuración que muestra y pegarla en `config.js`. Activar *Authentication → Anónimo* y *Firestore Database*. Reglas de Firestore:
   ```
   rules_version = '2';
   service cloud.firestore { match /databases/{db}/documents { match /{doc=**} { allow read, write: if request.auth != null; } } }
   ```
   Sin este paso la app funciona en «modo prueba»: cada celular guarda solo sus datos.

## Instalarla en el celular
- **iPhone (Safari):** abrir la dirección → botón Compartir → «Agregar a pantalla de inicio».
- **Android (Chrome):** abrir la dirección → «Instalar app» (o menú ⋮ → Instalar aplicación).
