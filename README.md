# Anillo Claude

Un anillo pequeño que vive escondido en el borde de tu pantalla y te dice cuánto te queda de Claude:

- **Aro grueso:** lo que queda de tu límite de 5 horas (se apaga a gris por debajo del 15%).
- **Arco fino:** lo que queda de tu límite semanal.

Solo asoma una rayita en el borde. Acerca el ratón y entra deslizándose con la hora en que vuelve cada límite; aléjalo y se esconde.

## Instalar (Windows)

1. Descarga `Anillo-Claude-Setup.exe` desde [Releases](../../releases/latest).
2. Ábrelo. Se instala solo y se abre al iniciar Windows.

> El instalador no está firmado: si Windows muestra SmartScreen, pulsa **Más información → Ejecutar de todas formas**.

**Requisito:** tener [Claude Code](https://claude.com/claude-code) instalado y con la sesión iniciada en ese PC. El anillo usa esa sesión para leer tu uso; no pide contraseña ni envía nada a otro sitio.

## Usarlo

- **Arrastrar:** súbelo, bájalo o pásalo al otro borde; se pega al más cercano.
- **Clic derecho:** color (Mono o Niebla), lado, actualizar ahora, abrir al iniciar Windows, cerrar.
- Se actualiza cada 5 minutos. Si Claude pide esperar o no hay conexión, sigue mostrando el último dato bueno.
- Si ves "Sesión caducada", abre Claude Code y se renueva solo.

## Aviso

Lee el uso desde `https://api.anthropic.com/api/oauth/usage`, el mismo que usa Claude Code. No es una API pública documentada: Anthropic puede cambiarla y el anillo dejaría de funcionar. Proyecto personal, no afiliado a Anthropic.

## Desarrollo

```sh
npm install
npm start        # abre el anillo
npm test         # comprobación rápida
npm run dist     # crea el instalador en dist/
```

`preview/` tiene las pruebas de diseño que llevaron a este estilo.

## Licencia

MIT
