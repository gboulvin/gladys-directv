# DirecTV

Receptores DirecTV: canal actual, cambio de canal, mando y espera

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **DirecTV** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

En el receptor, permita el acceso externo: **Ajustes → Whole-Home → Dispositivo externo → Permitir acceso externo**. Después, en la pestaña **Configuración** de la integración, introduzca la **dirección IP** del receptor (asígnele una fija en su router). El puerto (8080) y la dirección del cliente (`0` = receptor principal; use la de un cliente Genie para una mini caja) rara vez cambian. Haga clic en **Probar la conexión** y guarde.

## Uso

El receptor aparece en la pestaña de descubrimiento como un dispositivo con tres funciones: **Encendido** (encendido o en espera, controlable), **Canal** (el canal actual, cámbielo para sintonizar) y **Programa** (el título en pantalla). El receptor se lee con el intervalo elegido (como mínimo un minuto). La integración solo habla con el receptor de su red local: sin cuenta ni nube.

## Escenas y paneles

**Disparadores**: _Canal cambiado_ (filtro por canal; variables: número, nombre del canal, título del programa) y _Receptor encendido o en espera_. **Acciones**: _Cambiar de canal_ y _Pulsar una tecla del mando_ (encendido, reproducir, pausa, guía, flechas...). **Widget**: _Receptor DirecTV_ muestra el canal y el programa, con botones de canal +/-, pausa y espera.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-directv/issues).
