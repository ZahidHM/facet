// Contenido de la documentación de ejemplo (API ficticia «Cauce»).
type Code = Record<string, string>;
export type Block =
  | { k: "p"; x: string } | { k: "note"; x: string } | { k: "warn"; x: string }
  | { k: "code"; c: Code }
  | { k: "ver"; items: [string, string][] }
  | { k: "ep"; m: "GET" | "POST" | "DELETE"; path: string; d: string; params: [string, string, boolean, string][]; res: string; c: Code };
export type Page = { id: string; screen: "guia" | "referencia" | "cambios"; group: string; title: string; lead: string; s: { id: string; title: string; b: Block[] }[] };
export const TAGS = ["Nuevo", "Mejora", "Corrección", "Obsoleto", "Incompatible"];

const H = "https://api.cauce.dev/v1";
const get = (path: string, js = path): Code => ({
  curl: `curl ${H}${path} \\\n  -H "Authorization: Bearer $CAUCE_KEY"`,
  js: `const r = await fetch("${H}${js}", {\n  headers: { Authorization: "Bearer " + process.env.CAUCE_KEY },\n});\nconst data = await r.json();`,
  py: `r = requests.get("${H}${js}",\n    headers={"Authorization": "Bearer " + KEY})\ndata = r.json()`,
});

export const PAGES: Page[] = [
  { id: "inicio-rapido", screen: "guia", group: "Primeros pasos", title: "Inicio rápido", lead: "Cobra tu primera factura en menos de diez minutos: crea una clave, haz una petición y comprueba la respuesta.",
    s: [
      { id: "clave", title: "1. Crea una clave de API", b: [
        { k: "p", x: "Entra en Ajustes › Desarrolladores y genera una clave de prueba. Empieza por ck_test_ y solo toca datos de prueba." },
        { k: "warn", x: "La clave se muestra una sola vez. Guárdala en una variable de entorno y no la subas a un repositorio." }] },
      { id: "peticion", title: "2. Haz tu primera petición", b: [
        { k: "p", x: "Pide la lista de clientes. Cambia el lenguaje con las pestañas: la elección se recuerda en toda la documentación." },
        { k: "code", c: get("/clientes?limite=2") }] },
      { id: "respuesta", title: "3. Comprueba la respuesta", b: [
        { k: "p", x: "Una respuesta correcta devuelve el código 200 y un objeto con la lista en data y el cursor para la página siguiente." },
        { k: "code", c: { json: `{\n  "data": [\n    { "id": "cli_8f2a", "nombre": "Estudio Aldaba", "plan": "pro" },\n    { "id": "cli_1c9d", "nombre": "Taller Norte", "plan": "starter" }\n  ],\n  "siguiente": "cur_5d1e"\n}` } },
        { k: "note", x: "Si recibes 401, revisa que la cabecera Authorization empiece por «Bearer » y que la clave no haya caducado." }] },
    ] },
  { id: "autenticacion", screen: "guia", group: "Primeros pasos", title: "Autenticación", lead: "Cauce usa claves de API en una cabecera. Hay claves de prueba y de producción, y puedes limitar cada una a ciertos permisos.",
    s: [
      { id: "tipos", title: "Tipos de clave", b: [{ k: "p", x: "Las claves ck_test_ operan sobre un entorno aislado. Las claves ck_live_ mueven dinero real y deben guardarse solo en tu servidor." }] },
      { id: "enviar", title: "Enviar la clave", b: [
        { k: "p", x: "Envía la clave como token Bearer en cada petición. Nunca la pongas en la URL." },
        { k: "code", c: get("/cuenta") }] },
      { id: "rotar", title: "Rotación de claves", b: [
        { k: "p", x: "Crea la clave nueva, despliégala y revoca la anterior cuando ya no recibas tráfico con ella. Ambas funcionan en paralelo durante 24 horas." },
        { k: "warn", x: "Revocar una clave es inmediato e irreversible: cualquier servicio que la use empezará a recibir 401." }] },
    ] },
  { id: "paginacion", screen: "guia", group: "Conceptos", title: "Paginación y límites", lead: "Las listas se recorren con cursores y cada clave tiene un límite de peticiones por minuto.",
    s: [
      { id: "cursores", title: "Cursores", b: [
        { k: "p", x: "Cada lista acepta limite (de 1 a 100) y cursor. Cuando la respuesta incluye siguiente, pásalo como cursor para pedir más; si viene vacío, terminaste." },
        { k: "code", c: get("/facturas?limite=50&cursor=cur_5d1e", "/facturas?limite=50&cursor=cur_5d1e") }] },
      { id: "limites", title: "Límites de tasa", b: [
        { k: "p", x: "Permitimos 100 peticiones por minuto en producción y 25 en pruebas. Las cabeceras X-Limite-Restante y X-Limite-Reinicio te dicen cuánto queda." },
        { k: "warn", x: "Al superar el límite recibirás 429. Espera los segundos indicados en Retry-After antes de reintentar; reintentar de inmediato alarga el bloqueo." }] },
    ] },
  { id: "webhooks", screen: "guia", group: "Conceptos", title: "Webhooks", lead: "Cauce avisa a tu servidor cuando algo cambia: una factura pagada, un cliente nuevo, un cobro fallido.",
    s: [
      { id: "registrar", title: "Registrar un endpoint", b: [{ k: "p", x: "En Ajustes › Webhooks añade una URL HTTPS y elige los eventos. Responde con 200 en menos de cinco segundos; si no, reintentamos hasta 8 veces durante 24 horas." }] },
      { id: "firma", title: "Verificar la firma", b: [
        { k: "p", x: "Cada entrega lleva la cabecera Cauce-Firma, un HMAC-SHA256 del cuerpo con tu secreto. Compáralo antes de procesar el evento." },
        { k: "code", c: {
          js: `import { createHmac, timingSafeEqual } from "node:crypto";\n\nexport function valida(cuerpo, firma, secreto) {\n  const esperada = createHmac("sha256", secreto).update(cuerpo).digest("hex");\n  return timingSafeEqual(Buffer.from(esperada), Buffer.from(firma));\n}`,
          py: `import hmac, hashlib\n\ndef valida(cuerpo: bytes, firma: str, secreto: bytes) -> bool:\n    esperada = hmac.new(secreto, cuerpo, hashlib.sha256).hexdigest()\n    return hmac.compare_digest(esperada, firma)` } },
        { k: "note", x: "Usa siempre una comparación de tiempo constante. Una comparación normal de cadenas filtra información sobre la firma." }] },
    ] },
  { id: "ref-clientes", screen: "referencia", group: "Referencia de la API", title: "Clientes", lead: "Personas u organizaciones a las que facturas. Cada cliente pertenece a tu cuenta y tiene un identificador cli_.",
    s: [
      { id: "listar", title: "Listar clientes", b: [{ k: "ep", m: "GET", path: "/v1/clientes", d: "Devuelve tus clientes, del más reciente al más antiguo.",
        params: [["limite", "entero", false, "Cuántos devolver, de 1 a 100. Por defecto 20."], ["cursor", "cadena", false, "Valor de siguiente de la página anterior."], ["correo", "cadena", false, "Filtra por correo exacto."]],
        res: `{\n  "data": [{ "id": "cli_8f2a", "nombre": "Estudio Aldaba", "correo": "pagos@aldaba.mx" }],\n  "siguiente": null\n}`, c: get("/clientes?limite=20") }] },
      { id: "crear", title: "Crear un cliente", b: [{ k: "ep", m: "POST", path: "/v1/clientes", d: "Crea un cliente. El correo debe ser único dentro de tu cuenta.",
        params: [["nombre", "cadena", true, "Nombre completo o razón social."], ["correo", "cadena", true, "Dirección donde se envían las facturas."], ["pais", "cadena", false, "Código ISO de dos letras, por ejemplo MX."]],
        res: `{\n  "id": "cli_77be",\n  "nombre": "Casa Tinta",\n  "correo": "hola@casatinta.mx",\n  "creado": "2026-11-12T10:24:00Z"\n}`,
        c: { curl: `curl -X POST ${H}/clientes \\\n  -H "Authorization: Bearer $CAUCE_KEY" \\\n  -d nombre="Casa Tinta" -d correo=hola@casatinta.mx`, js: `await fetch("${H}/clientes", {\n  method: "POST",\n  headers: { Authorization: "Bearer " + process.env.CAUCE_KEY },\n  body: new URLSearchParams({ nombre: "Casa Tinta", correo: "hola@casatinta.mx" }),\n});`, py: `requests.post("${H}/clientes",\n    headers={"Authorization": "Bearer " + KEY},\n    data={"nombre": "Casa Tinta", "correo": "hola@casatinta.mx"})` } }] },
      { id: "borrar", title: "Eliminar un cliente", b: [{ k: "warn", x: "Eliminar un cliente conserva sus facturas pagadas pero cancela las pendientes y sus suscripciones." }, { k: "ep", m: "DELETE", path: "/v1/clientes/{id}", d: "Elimina el cliente indicado.",
        params: [["id", "cadena", true, "Identificador del cliente, en la ruta."]], res: `{ "id": "cli_77be", "eliminado": true }`,
        c: { curl: `curl -X DELETE ${H}/clientes/cli_77be \\\n  -H "Authorization: Bearer $CAUCE_KEY"`, js: `await fetch("${H}/clientes/cli_77be", {\n  method: "DELETE",\n  headers: { Authorization: "Bearer " + process.env.CAUCE_KEY },\n});`, py: `requests.delete("${H}/clientes/cli_77be",\n    headers={"Authorization": "Bearer " + KEY})` } }] },
    ] },
  { id: "ref-facturas", screen: "referencia", group: "Referencia de la API", title: "Facturas", lead: "Documentos de cobro con sus líneas, impuestos y estado. Se numeran de forma consecutiva por cuenta.",
    s: [
      { id: "listar", title: "Listar facturas", b: [{ k: "ep", m: "GET", path: "/v1/facturas", d: "Devuelve las facturas de tu cuenta, con filtros por estado y cliente.",
        params: [["estado", "cadena", false, "borrador, abierta, pagada o anulada."], ["cliente", "cadena", false, "Identificador cli_ para ver solo sus facturas."], ["limite", "entero", false, "De 1 a 100. Por defecto 20."]],
        res: `{\n  "data": [{ "id": "fac_2031", "total": 48000, "moneda": "mxn", "estado": "abierta" }],\n  "siguiente": "cur_9a0b"\n}`, c: get("/facturas?estado=abierta") }] },
      { id: "enviar", title: "Enviar una factura", b: [{ k: "note", x: "Los importes se expresan en la unidad mínima de la moneda: 48000 equivale a 480,00 MXN." }, { k: "ep", m: "POST", path: "/v1/facturas/{id}/enviar", d: "Envía la factura por correo al cliente y la pasa de borrador a abierta.",
        params: [["id", "cadena", true, "Identificador de la factura, en la ruta."], ["copia", "cadena", false, "Correo adicional que recibe una copia."]], res: `{ "id": "fac_2031", "estado": "abierta", "enviada": "2026-11-12T10:31:00Z" }`,
        c: { curl: `curl -X POST ${H}/facturas/fac_2031/enviar \\\n  -H "Authorization: Bearer $CAUCE_KEY"`, js: `await fetch("${H}/facturas/fac_2031/enviar", {\n  method: "POST",\n  headers: { Authorization: "Bearer " + process.env.CAUCE_KEY },\n});`, py: `requests.post("${H}/facturas/fac_2031/enviar",\n    headers={"Authorization": "Bearer " + KEY})` } }] },
    ] },
  { id: "ref-eventos", screen: "referencia", group: "Referencia de la API", title: "Eventos", lead: "Registro inmutable de todo lo que ocurre en tu cuenta. Es la misma fuente que alimenta los webhooks.",
    s: [{ id: "listar", title: "Listar eventos", b: [{ k: "ep", m: "GET", path: "/v1/eventos", d: "Devuelve los eventos de los últimos 30 días.",
      params: [["tipo", "cadena", false, "Por ejemplo factura.pagada o cliente.creado."], ["desde", "fecha", false, "Fecha ISO 8601; solo eventos posteriores."]],
      res: `{\n  "data": [{ "id": "evt_41c0", "tipo": "factura.pagada", "objeto": "fac_2031" }],\n  "siguiente": null\n}`, c: get("/eventos?tipo=factura.pagada") }] }],
  },
  { id: "versiones", screen: "cambios", group: "Versiones", title: "Historial de versiones", lead: "Qué cambió en la API y cuándo. Filtra por tipo de cambio para ver solo lo que te afecta.",
    s: [
      { id: "v24", title: "2.4.0 · 12 de noviembre de 2026", b: [{ k: "ver", items: [["Nuevo", "El endpoint /v1/eventos permite consultar los últimos 30 días."], ["Mejora", "Las listas aceptan hasta 100 elementos por página."], ["Corrección", "Las facturas anuladas ya no aparecen como abiertas en el filtro por estado."]] }] },
      { id: "v23", title: "2.3.0 · 8 de septiembre de 2026", b: [{ k: "ver", items: [["Nuevo", "Webhooks con firma HMAC-SHA256 en la cabecera Cauce-Firma."], ["Mejora", "Los errores incluyen un campo documentacion con enlace a la guía."], ["Obsoleto", "La cabecera X-Cauce-Token se retirará en la versión 3.0; usa Authorization."]] }] },
      { id: "v22", title: "2.2.0 · 14 de julio de 2026", b: [{ k: "ver", items: [["Incompatible", "Los importes pasan a la unidad mínima de la moneda (centavos). Revisa tus cálculos."], ["Nuevo", "Campo pais opcional al crear clientes."], ["Corrección", "El cursor de paginación ya no se repetía en la última página."]] }] },
      { id: "v21", title: "2.1.0 · 2 de mayo de 2026", b: [{ k: "ver", items: [["Nuevo", "Envío de facturas por correo con copia opcional."], ["Mejora", "La clave de prueba se reconoce por el prefijo ck_test_."]] }] },
    ] },
];
