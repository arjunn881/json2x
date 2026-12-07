import type { ToolId, LocalizedToolDeepContent } from './types';

/**
 * Native Spanish long-form content for /es/tools/* pages.
 * Replaces the English "architecture", deep-dive and use-case blocks.
 * Written for Spanish search phrasing (formatear JSON, validar JSON,
 * convertir JSON a CSV, tildes y eñes en Excel…), neutral for Spain and Latin America.
 * architectureSummary, useCases and h2 render as plain text (no HTML).
 */
export const esToolContent: Record<ToolId, LocalizedToolDeepContent> = {
  formatter: {
    architectureSummary:
      'Los documentos pequeños se formatean al instante con el JSON.parse() nativo del navegador; a partir de 200 KB, el análisis y el resaltado de sintaxis pasan a un Web Worker dedicado para que la interfaz no se congele. La ordenación de claves es determinista y no altera valores ni la precisión de los números. Tus datos nunca se envían por la red.',
    useCases: [
      'Hacer legible una respuesta de API en una sola línea copiada de curl, Postman o la pestaña Network',
      'Ordenar la indentación de archivos de configuración editados a mano antes de hacer commit en Git',
      'Encontrar el corchete sin cerrar en un JSON que rechazó el linter',
      'Unificar la indentación entre archivos para que los diffs sean pequeños',
      'Revisar el cuerpo de un webhook con credenciales sin pegarlo en un sitio de terceros'
    ],
    sections: [
      {
        h2: '¿Qué cambia realmente al formatear un JSON?',
        html: '<p>Solo los espacios en blanco sin significado. Un formateador analiza el documento, lo convierte en un valor en memoria y lo vuelve a escribir con saltos de línea e indentación. Las claves, los valores, el orden y la precisión numérica no cambian, así que para cualquier parser JSON el resultado es idéntico al original. Por eso puedes formatear datos de producción sin miedo: el significado del documento no se altera.</p>'
      },
      {
        h2: '¿Por qué un formateador también valida?',
        html: '<p>Porque para formatear primero hay que analizar el documento con éxito. Un JSON que no se puede analizar tampoco se puede volver a escribir, así que todo formateador es, en la práctica, un validador de sintaxis. JSON2X lo aprovecha: si el análisis falla, el mensaje indica la línea y la columna del token problemático en lugar de un genérico «invalid JSON». Las cuatro causas más habituales son una coma después del último elemento (coma final), comillas simples en vez de dobles, claves sin comillas y un salto de línea sin escapar dentro de una cadena. Para un diagnóstico más detallado, usa el <a href="/es/tools/json-validator">validador JSON</a>.</p>'
      },
      {
        h2: '¿Qué tamaño de archivo admite?',
        html: '<p>Los documentos pequeños se procesan en el hilo principal y los grandes en un Web Worker, así que la pestaña sigue respondiendo. En la práctica, documentos de varios megabytes se formatean sin congelar la interfaz. Como todo ocurre en local, la velocidad depende de tu CPU y no de una subida: un archivo de 20 MB suele terminar antes aquí que en un formateador que procesa en el servidor.</p>'
      }
    ]
  },

  validator: {
    architectureSummary:
      'Ejecuta en una sola pasada una comprobación estricta de sintaxis según la RFC 8259, solo en la memoria del navegador, y convierte las posiciones en bytes de los errores del motor en números de línea y columna (empezando en 1). Incluso al validar mientras escribes no se hace ninguna petición HTTP, así que los datos de producción con claves de API o datos personales se revisan en local.',
    useCases: [
      'Confirmar que un archivo de configuración se puede analizar antes de que lo lea un despliegue',
      'Localizar la línea a la que se refería un «Unexpected token» en los logs de CI',
      'Revisar un fixture escrito a mano antes de añadirlo a las pruebas',
      'Comprobar que el cuerpo de un webhook es JSON válido y no JSON5',
      'Explicar la diferencia entre JSON válido y un objeto literal de JavaScript'
    ],
    sections: [
      {
        h2: '¿Qué hace que un JSON no sea válido?',
        html: '<p>La RFC 8259 es deliberadamente pequeña y casi todos los errores vienen de costumbres de JavaScript. No se permite una coma después del último elemento de un array u objeto. Las cadenas necesitan comillas dobles: <code>\'a\'</code> no es una cadena JSON. Las claves también deben ir entre comillas, así que <code>{name: 1}</code> falla y <code>{"name": 1}</code> es válido. En JSON no existen los comentarios. <code>NaN</code>, <code>Infinity</code> y <code>undefined</code> no son valores JSON. Los caracteres de control, como saltos de línea y tabulaciones, deben escaparse dentro de las cadenas.</p>'
      },
      {
        h2: '¿Un JSON válido significa que los datos son correctos?',
        html: '<p>No, y confundir ambas cosas provoca incidencias reales. La validación de sintaxis solo demuestra que un parser aceptará los bytes. No dice si existe <code>email</code>, si <code>age</code> es un número y no una cadena ni si <code>status</code> tiene un valor permitido. Eso corresponde a un esquema. Valida primero la sintaxis para descartar problemas de transporte y codificación, y después asegura la estructura con un <a href="/es/tools/json-schema-generator">JSON Schema</a> o un <a href="/es/tools/json-to-zod">esquema Zod</a>.</p>'
      },
      {
        h2: '¿Por qué importa más la posición que el mensaje?',
        html: '<p>Los mensajes de los parsers suelen ser vagos: «Unexpected token } in JSON at position 4471» no ayuda mucho en un archivo de una sola línea. Con la línea y la columna vas directamente al error, lo corriges en el mismo campo y vuelves a validar al momento. Con documentos muy anidados conviene <a href="/es/tools/json-formatter">formatear</a> primero, para que el número de línea indicado coincida con algo que puedas ver.</p>'
      }
    ]
  },

  minifier: {
    architectureSummary:
      'Analiza la entrada y escribe la representación RFC 8259 más pequeña posible, sin espacios separadores. Los espacios, tabulaciones y saltos de línea dentro de las cadenas se conservan exactamente, así que el significado no cambia. El ahorro en bytes antes y después de minificar también se calcula solo en la memoria del navegador.',
    useCases: [
      'Reducir el cuerpo de una petición antes de pegarlo en un comando curl o un script de shell',
      'Aligerar archivos de configuración o de traducciones (i18n) que se envían al navegador',
      'Meter datos en un campo con límite de tamaño, como una variable de entorno o un mensaje de cola',
      'Comparar el tamaño antes y después al optimizar una respuesta de API',
      'Generar una forma canónica en una línea para checksums o claves de caché'
    ],
    sections: [
      {
        h2: '¿Minificar un JSON pierde información?',
        html: '<p>No. Los espacios fuera de las cadenas no tienen significado en JSON, así que eliminarlos no cambia el valor analizado. Los espacios <em>dentro</em> de una cadena son datos y se conservan tal cual, igual que el orden de las claves. Si minificas y después vuelves a <a href="/es/tools/json-formatter">formatear</a>, obtienes un documento con el mismo contenido que el original. Lo único que se pierde es tu indentación original.</p>'
      },
      {
        h2: '¿Cuánto se reduce un JSON?',
        html: '<p>Depende casi por completo de la profundidad de anidación, porque la indentación crece con ella. Un array plano de objetos cortos puede reducirse un 20 %; un archivo de configuración muy anidado con cuatro espacios de indentación suele quedarse en menos de la mitad. Ten en cuenta que con gzip o Brotli la ganancia es mucho menor, porque la compresión ya maneja bien la indentación repetida y el ahorro en la red suele ser de pocos puntos porcentuales. Minifica por límites de tamaño y almacenamiento, no como sustituto de la compresión HTTP.</p>'
      },
      {
        h2: '¿Las APIs en producción deben devolver JSON minificado?',
        html: '<p>En comunicaciones entre sistemas, sí: nadie las lee y cada byte se paga en cada petición. En endpoints que la gente depura a mano, muchos equipos devuelven JSON minificado por defecto y formateado bajo demanda con un parámetro como <code>?pretty=1</code>. En cualquier caso, guarda en el repositorio los archivos formateados para que los diffs se puedan revisar y minifica en el paso de build, en lugar de editar archivos minificados directamente.</p>'
      }
    ]
  },

  diff: {
    architectureSummary:
      'Analiza el documento izquierdo (original) y el derecho (modificado) en dos árboles en memoria, compara las claves de los objetos sin importar su orden y los tipos de forma estricta: 8080 no es "8080", y null no equivale a una clave ausente. Las diferencias se muestran con colores y bloques plegables, sin ningún servidor externo.',
    useCases: [
      'Detectar cambios incompatibles entre dos versiones de una respuesta de API',
      'Averiguar qué clave cambia entre una configuración que funciona y otra que falla',
      'Revisar qué modificó realmente un script de migración en los registros exportados',
      'Comparar un fixture de snapshot con la salida real',
      'Auditar diferencias de configuración entre staging y producción'
    ],
    sections: [
      {
        h2: '¿En qué se diferencia comparar JSON de comparar texto?',
        html: '<p>Un diff de texto como <code>git diff</code> trabaja por líneas. Si reindentas un archivo, ordenas sus claves o mueves un objeto, todas las líneas afectadas aparecen como cambiadas aunque los datos sean idénticos. Una comparación estructural analiza primero ambos lados y compara los valores que están en la misma ruta de claves, así que el formato y el orden de las claves dan igual. El resultado es una lista de cambios con sentido, por ejemplo: <code>user.address.city</code> pasó de <code>"Berlin"</code> a <code>"Munich"</code>, en vez de dos líneas modificadas.</p>'
      },
      {
        h2: '¿Cómo se comparan los arrays?',
        html: '<p>Los arrays de JSON tienen orden, así que se comparan por índice: <code>items[2].price</code> se compara con el <code>items[2].price</code> del otro lado. Es lo que dice la especificación, pero implica que añadir un elemento al principio de un array largo hace que todos los índices siguientes aparezcan como modificados. Si tus arrays son en realidad conjuntos de registros sin orden, ordénalos antes por una clave estable o compara solo los registros que te interesan.</p>'
      },
      {
        h2: '¿Qué cuenta como cambio?',
        html: '<p>Tres casos. Una clave que está en B pero no en A es una adición. Una clave que solo está en A es una eliminación. Una clave presente en ambos con un valor distinto es una modificación, incluido un cambio de tipo como <code>"42"</code> a <code>42</code>. Vigila especialmente los cambios de tipo: son los que más fácilmente rompen un cliente con tipado estricto aunque el valor parezca el mismo. Si quieres imponer la estructura y no solo observarla, genera un <a href="/es/tools/json-schema-generator">JSON Schema</a> a partir de la versión correcta.</p>'
      }
    ]
  },

  'json-to-csv': {
    architectureSummary:
      'Funciona en el navegador en dos pasadas: la primera aplana los objetos anidados en rutas con notación de puntos (por ejemplo user.name) y reúne como columnas la unión de todas las claves, aunque las filas sean distintas. La segunda escribe cada celda según las reglas de comillas de la RFC 4180 y escapa en local las comillas y los saltos de línea.',
    useCases: [
      'Pasar una exportación de una API a compañeros que trabajan con Excel o Google Sheets',
      'Cargar registros JSON en una herramienta de BI o un importador de base de datos que solo acepta CSV',
      'Crear una tabla dinámica con datos que llegaron como respuesta de una API',
      'Preparar un adjunto para un informe de finanzas u operaciones a partir de un extracto JSON',
      'Convertir un log exportado en JSON en algo que puedas filtrar y ordenar a mano'
    ],
    sections: [
      {
        h2: '¿Qué pasa con los objetos anidados?',
        html: '<p>Se aplanan. Un CSV solo tiene filas y columnas, así que un objeto anidado se convierte en columnas adicionales: <code>{"user":{"name":"Ada"}}</code> da lugar a la columna <code>user.name</code>. Gracias a la notación de puntos la ruta original se conserva y la conversión es reversible: con <a href="/es/tools/csv-to-json">CSV a JSON</a> puedes reconstruir el anidamiento. Los arrays dentro de una fila no tienen una representación natural en columnas y se guardan como texto JSON en una sola celda.</p>'
      },
      {
        h2: '¿Y si los objetos tienen claves distintas?',
        html: '<p>La fila de cabecera es la unión de todas las claves, no las claves del primer objeto. Si a un registro le falta una columna, ese campo simplemente queda vacío. Con datos reales de APIs, llenos de campos opcionales, esto es clave: un conversor que solo mira la primera fila pierde columnas sin avisar. Si quieres ver antes qué registros no tienen qué campos, abre primero el documento en el <a href="/es/tools/json-tree-viewer">visor JSON</a>.</p>'
      },
      {
        h2: '¿Se abre bien en Excel, con tildes y eñes?',
        html: '<p>La salida sigue la RFC 4180: los campos con comas, comillas dobles o saltos de línea van entre comillas dobles y las comillas internas se duplican. La codificación es UTF-8. Con Excel conviene saber dos cosas. Algunas versiones solo reconocen UTF-8 si el archivo lleva BOM, así que al abrirlo con doble clic las tildes y la ñ pueden verse mal; en ese caso, impórtalo desde «Datos» → «Desde texto/CSV» y elige UTF-8. Además, Excel en español suele esperar punto y coma como separador y convierte automáticamente valores que parecen fechas o números largos, así que importa identificadores como <code>00123</code> como texto.</p>'
      }
    ]
  },

  'csv-to-json': {
    architectureSummary:
      'Un analizador de estados conforme a la RFC 4180 procesa el archivo y conserva los saltos de línea y las comillas escapadas dentro de las celdas, algo que rompe una división ingenua por líneas. Detecta automáticamente coma, punto y coma, tabulador o barra vertical como separador y convierte números, booleanos y null en local. Las hojas de cálculo con datos de clientes nunca salen del navegador.',
    useCases: [
      'Convertir una hoja de cálculo que te envió otro equipo en un archivo seed o un fixture de pruebas',
      'Preparar datos masivos para una API que espera un array JSON',
      'Cargar datos exportados de analítica o de un CRM en una aplicación JavaScript',
      'Convertir una exportación CSV de una base de datos en documentos para una base NoSQL',
      'Entender rápido un CSV con muchas columnas viendo cada registro como JSON'
    ],
    sections: [
      {
        h2: '¿Cómo funciona la detección de tipos?',
        html: '<p>CSV no tiene tipos: cada campo es texto. Por eso el analizador revisa cada valor: lo que se lee limpiamente como número pasa a ser un número JSON, <code>true</code> y <code>false</code> se convierten en booleanos y un campo vacío pasa a <code>null</code> o a cadena vacía según tu configuración. Todo lo demás queda como cadena. Cuidado con los identificadores formados por dígitos, como códigos postales o números de pedido con ceros a la izquierda: como números pierden esos ceros. Si los ceros importan, mantén esas columnas como texto.</p>'
      },
      {
        h2: '¿Se respetan las comillas y las comas dentro de los campos?',
        html: '<p>Sí. El analizador implementa las reglas de comillas de la RFC 4180 en lugar de cortar sin más por el separador. <code>"García, Ana"</code> sigue siendo un único valor, unas comillas duplicadas (<code>""</code>) dentro de un campo se convierten en una sola y un salto de línea entre comillas no termina la fila. Las exportaciones de Excel y Google Sheets siguen estas reglas, y por eso un split ingenuo descoloca las columnas sin que te des cuenta.</p>'
      },
      {
        h2: '¿Se pueden reconstruir objetos anidados desde un CSV?',
        html: '<p>Si las cabeceras usan notación de puntos, como <code>user.name</code> y <code>user.email</code>, la estructura se puede recuperar. Junto con <a href="/es/tools/json-to-csv">JSON a CSV</a>, el viaje de ida y vuelta no pierde información en los objetos anidados. Las cabeceras planas generan objetos planos, que para un archivo seed suele ser justo lo que necesitas. Cuando tengas el JSON, puedes generar una <a href="/es/tools/typescript-generator">interfaz TypeScript</a> para comprobar en compilación unos datos que empezaron en una hoja de cálculo.</p>'
      }
    ]
  },

  'json-to-yaml': {
    architectureSummary:
      'Genera YAML 1.2 de forma determinista en el navegador y entrecomilla a propósito las palabras reservadas para evitar la trampa de booleanos de YAML 1.1 (el conocido problema de Noruega con "NO" y "yes"). Convierte en ambos sentidos, de JSON a YAML y de YAML a JSON, de modo que tus configuraciones y secretos de Kubernetes no llegan a ningún servidor externo.',
    useCases: [
      'Pasar una configuración JSON a un manifiesto de Kubernetes o a un archivo values de Helm',
      'Trasladar configuraciones de docker-compose o de CI entre JSON y YAML',
      'Añadir comentarios a una configuración JSON larga, algo que YAML permite y JSON no',
      'Hacer legible un documento OpenAPI que una herramienta generó en JSON',
      'Volver a convertir YAML en JSON para un programa que solo entiende JSON'
    ],
    sections: [
      {
        h2: '¿Por qué se prefiere YAML para configuración?',
        html: '<p>Por tres motivos, y todos tienen que ver con personas, no con máquinas. YAML admite comentarios, así que puedes explicar por qué un valor es el que es: la función más pedida de JSON, que nunca llegará. La indentación en lugar de llaves significa menos errores de cierre en archivos largos y diffs de Git más limpios, porque añadir una clave toca una línea y no también la coma de la anterior. Y con <code>|</code> puedes escribir cadenas multilínea tal cual, algo útil para scripts y certificados.</p>'
      },
      {
        h2: '¿Qué puede fallar en la conversión?',
        html: '<p>YAML es más permisivo, así que el riesgo está en el sentido YAML → JSON y en las ediciones manuales posteriores. Los parsers de YAML 1.1 leen <code>yes</code>, <code>no</code>, <code>on</code> y <code>off</code> sin comillas como booleanos: el clásico error en el que el código de país <code>NO</code> se convierte en <code>false</code>. Versiones como <code>1.10</code> pasan a ser el número 1.1 y pierden el cero final. Las tabulaciones no valen como indentación. Pon entre comillas los valores cuyo tipo te importe y la conversión de ida y vuelta será fiable.</p>'
      },
      {
        h2: '¿La conversión pierde información?',
        html: '<p>De JSON a YAML no se pierde nada, porque YAML puede expresar todo lo que expresa JSON. De YAML a JSON se pierde algo importante: los comentarios, ya que JSON no tiene dónde ponerlos. Las anclas y los alias se expanden en valores duplicados, y lo que no tiene equivalente en JSON, como varios documentos en un mismo flujo o las etiquetas de tipo explícitas, desaparece. Mantén el YAML como fuente de verdad y trata el JSON como salida generada.</p>'
      }
    ]
  },

  'json-to-xml': {
    architectureSummary:
      'Convierte objetos JSON en documentos XML 1.0 bien formados, envuelve automáticamente los arrays de nivel superior en un elemento <root> y escapa caracteres como & y < como entidades. La conversión inversa de XML a JSON usa el DOMParser nativo del navegador, sin transmitir datos.',
    useCases: [
      'Llamar a un endpoint SOAP o a un sistema heredado desde un servicio que trabaja con JSON',
      'Generar un fragmento de RSS o de sitemap a partir de datos JSON',
      'Producir XML para formatos de intercambio de banca, sanidad o administración pública',
      'Convertir una respuesta XML de una API en JSON que tu frontend pueda usar directamente',
      'Ver como JSON un archivo de configuración XML porque el anidamiento se lee mejor'
    ],
    sections: [
      {
        h2: '¿Por qué hace falta un elemento raíz?',
        html: '<p>Porque los dos modelos de datos son distintos. Un documento JSON puede ser, en su nivel superior, un array, una cadena o un número; un documento XML bien formado necesita exactamente un elemento raíz que lo contenga todo. Por eso <code>[1,2,3]</code> no puede expresarse en XML sin inventar un envoltorio, y de ahí que el nombre de la raíz sea configurable. A la inversa, la conversión de XML a JSON suele descartar ese envoltorio, así que para ir y volver tendrás que indicar de nuevo el nombre.</p>'
      },
      {
        h2: '¿Cómo se representan los arrays?',
        html: '<p>Como elementos hermanos repetidos: <code>{"item":[1,2]}</code> se convierte en <code>&lt;item&gt;1&lt;/item&gt;&lt;item&gt;2&lt;/item&gt;</code>, porque XML no tiene sintaxis propia para listas. Es la forma habitual, pero ambigua a la vuelta: un único <code>&lt;item&gt;</code> no se distingue de un array con un solo elemento. Si el proceso siguiente necesita un array, normalízalo de forma explícita después de convertir.</p>'
      },
      {
        h2: '¿Qué pasa con los atributos y los tipos?',
        html: '<p>JSON no tiene atributos, así que por defecto las claves pasan a ser elementos hijos; para las claves que elijas se puede usar un atributo. Lo otro que se pierde son los tipos: el texto XML no tiene tipo, de modo que el número <code>42</code>, el booleano <code>true</code> y las cadenas <code>"42"</code> y <code>"true"</code> se escriben igual. Al volver, hay que deducirlos. Si los tipos deben conservarse, acompaña el XML de un XSD o mantén JSON como formato de referencia y usa XML solo para el transporte.</p>'
      }
    ]
  },

  'json-to-toml': {
    architectureSummary:
      'Siguiendo las reglas de ámbito de TOML v1.0.0, escribe primero los pares clave-valor simples y después las cabeceras [section] anidadas, de modo que las subclaves nunca acaban en la tabla exterior. Todo ocurre en la pestaña del navegador: tus Cargo.toml, pyproject.toml o configuraciones de Wrangler no se transmiten.',
    useCases: [
      'Añadir a un Cargo.toml de Rust un bloque de configuración que tienes en JSON',
      'Mover los metadatos de un proyecto Python a pyproject.toml para Poetry, Hatch o Ruff',
      'Crear una configuración de Hugo, Netlify o Zola a partir de un JSON que ya tienes',
      'Migrar una configuración JSON a TOML para poder escribir comentarios',
      'Documentar ajustes en un formato que también puedan editar con seguridad personas no técnicas'
    ],
    sections: [
      {
        h2: '¿Cómo se convierten los objetos anidados en tablas?',
        html: '<p>Cada nivel de anidación se convierte en una cabecera de tabla con puntos: <code>{"tool":{"ruff":{"line-length":100}}}</code> da <code>[tool.ruff]</code> seguido de <code>line-length = 100</code>. Los arrays de objetos usan la forma con doble corchete, así que <code>{"bin":[{"name":"a"},{"name":"b"}]}</code> se convierte en dos bloques <code>[[bin]]</code>. Por eso TOML se lee bien para configuración y mal para datos masivos: está pensado para unas pocas secciones con nombre, no para mil registros iguales.</p>'
      },
      {
        h2: '¿En qué se diferencia TOML de JSON?',
        html: '<p>TOML tiene más tipos escalares (fechas, horas y fechas con desfase horario de serie, y enteros y decimales como tipos distintos) y admite comentarios. En un aspecto es más estricto: una tabla no puede definirse dos veces, así que las claves duplicadas que un parser JSON permisivo sobrescribiría sin avisar provocan un error. Además, el orden no tiene significado, por lo que las herramientas pueden reordenar las secciones al reescribir el archivo.</p>'
      },
      {
        h2: '¿Qué no se convierte limpiamente?',
        html: '<p>Dos cosas. <code>null</code> no existe en TOML; lo habitual es omitir la clave, de modo que un JSON que usa nulos explícitos pierde esa distinción. Y un array JSON de nivel superior no puede ser un documento TOML, porque un documento TOML siempre es una tabla: envuélvelo antes en una clave con nombre. Las estructuras muy anidadas o irregulares se convierten, pero generan una salida llena de cabeceras. En ese caso, <a href="/es/tools/json-to-yaml">YAML</a> suele ser mejor destino.</p>'
      }
    ]
  },

  'json-to-sql': {
    architectureSummary:
      'Revisa todas las filas del array JSON para ampliar los tipos de columna de forma conservadora (INTEGER, NUMERIC, BOOLEAN, TIMESTAMP ISO, TEXT/VARCHAR) y escapa las comillas simples duplicándolas dentro de las sentencias INSERT INTO. Todo se procesa solo en la memoria del navegador.',
    useCases: [
      'Cargar en PostgreSQL una exportación de una API para hacer análisis puntuales',
      'Poblar una base de datos de desarrollo o pruebas a partir de un fixture JSON',
      'Redactar un primer borrador de CREATE TABLE a partir de datos de ejemplo',
      'Migrar documentos de una base NoSQL a una base relacional',
      'Convertir en un script SQL reproducible unos datos que un compañero te pasó en JSON'
    ],
    sections: [
      {
        h2: '¿Cómo se deducen los tipos de columna?',
        html: '<p>Revisando todas las filas, no solo la primera. Los valores siempre enteros pasan a <code>INTEGER</code>, los que tienen decimales a un tipo numérico, los booleanos a <code>BOOLEAN</code> (<code>TINYINT(1)</code> en MySQL) y las cadenas con formato ISO 8601 a <code>TIMESTAMP</code>. El resto queda como <code>TEXT</code> o <code>VARCHAR</code>. Una clave que unas veces tiene un número y otras una cadena se amplía a texto, y es intencionado: es la única opción que no rechaza datos al insertar.</p>'
      },
      {
        h2: '¿Qué ocurre con los objetos y arrays anidados?',
        html: '<p>No tienen un tipo escalar, así que se guardan como texto JSON en una columna. En PostgreSQL conviene cambiar esa columna a <code>jsonb</code>, que permite índices y operadores sobre los datos anidados; MySQL 5.7+ y SQLite tienen funciones JSON similares. Si el array anidado es en realidad una relación, lo correcto es una segunda tabla con clave foránea, y en ese caso la salida de <a href="/es/tools/json-to-prisma">Prisma</a> o <a href="/es/tools/json-to-drizzle">Drizzle</a> lo modela mejor que un DDL plano.</p>'
      },
      {
        h2: '¿Puedo ejecutar el SQL generado tal cual?',
        html: '<p>Los literales de cadena se escapan, así que el script no abre la puerta a una inyección SQL con los datos que pegaste. Aun así, trata el DDL como un borrador. Los tipos deducidos no tienen límites de longitud, restricciones <code>NOT NULL</code> ni índices, y no hay clave primaria más allá de un <code>id</code> evidente. Una columna deducida como <code>INTEGER</code> a partir de mil filas de ejemplo puede necesitar <code>BIGINT</code> en producción. Revísalo y ejecútalo primero contra una base de datos de pruebas.</p>'
      }
    ]
  },

  'json-converter': {
    architectureSummary:
      'Analiza tu JSON una sola vez en un grafo de tipos común y, a partir de él, genera en el navegador siete salidas: TypeScript, Zod, Mongoose, SQL, JSON Schema (Draft-07), OpenAPI 3.0 y datos mock. Al cambiar de formato no se vuelve a enviar ningún dato confidencial.',
    useCases: [
      'Montar un cliente de API tipado a partir de una sola respuesta de ejemplo',
      'Generar a la vez los tipos y la validación en tiempo de ejecución para los mismos datos',
      'Redactar un esquema OpenAPI para un endpoint sin documentación',
      'Comparar cómo se ven los mismos datos como JSON Schema, esquema Zod y DDL de SQL',
      'Crear datos mock para pruebas con la misma forma que la respuesta real'
    ],
    sections: [
      {
        h2: '¿Qué salida uso para qué?',
        html: '<p>Cada una responde a una pregunta distinta. <strong>TypeScript</strong> da seguridad en compilación y autocompletado, pero desaparece en tiempo de ejecución. <strong>Zod</strong> valida los datos en la frontera y deduce el tipo de TypeScript de la misma declaración, así que es la mejor opción para todo lo que llega por la red. <strong>JSON Schema</strong> es el contrato independiente del lenguaje para publicar y compartir, y <strong>OpenAPI</strong> es ese contrato dentro de la documentación de la API. <strong>Mongoose</strong> y <strong>SQL</strong> son modelos de persistencia, y los <strong>datos mock</strong> cierran el ciclo para las pruebas.</p>'
      },
      {
        h2: '¿Cuánto se puede fiar uno de un solo ejemplo?',
        html: '<p>Es un buen primer borrador, no una respuesta definitiva, porque un ejemplo no muestra qué varía. Un campo que es <code>null</code> en el ejemplo tiene un tipo desconocido. Un campo que no aparece tampoco aparecerá en la salida. Un array con un solo elemento parece homogéneo aunque los datos reales sean mixtos. Y una cadena de dígitos parece una cadena aunque la API a veces envíe un número. Pega el registro más desordenado y realista que encuentres y amplía a mano los tipos donde sepas que la API es más flexible.</p>'
      },
      {
        h2: '¿Por qué generar en vez de escribir a mano?',
        html: '<p>Porque los errores aparecen al transcribir. Copiar a mano en una interfaz una respuesta con cuarenta claves produce casi seguro una errata, un opcional mal puesto o un campo que se queda en <code>any</code> sin que nadie lo note, y el compilador no puede detectar un tipo que simplemente no coincide con la realidad. Los tipos generados a partir de los datos reales coinciden con ellos por construcción. Trata la salida como un punto de partida que revisas, no como algo que se sube al repositorio sin leer.</p>'
      }
    ]
  },

  'json-to-ts': {
    architectureSummary:
      'Recorre en profundidad el JSON analizado en la memoria del navegador y extrae los objetos anidados como declaraciones interface o type con nombre en PascalCase, en orden de dependencias. Deduce las claves opcionales (?) a partir de arrays irregulares y mantiene entre comillas las claves con nombres reservados. No usa ningún servidor externo.',
    useCases: [
      'Tipar una API de terceros que no incluye definiciones de TypeScript',
      'Crear tipos para el payload de un webhook del que solo tienes un ejemplo',
      'Sustituir any en un código existente por un tipo deducido de datos reales',
      'Generar tipos de props a partir de un fixture JSON usado en pruebas',
      'Documentar la respuesta de un endpoint interno guardando su tipo en el repositorio'
    ],
    sections: [
      {
        h2: '¿Cómo se tipan los objetos y arrays anidados?',
        html: '<p>Cada objeto anidado se convierte en su propia interfaz con nombre en lugar de un literal en línea, así la salida se lee bien y los subtipos se pueden reutilizar. Los arrays se tipan por sus elementos: un array de números es <code>number[]</code>, un array de objetos es <code>Item[]</code> con <code>Item</code> declarado aparte, y un array con elementos de tipos distintos es una unión. Un array vacío no se puede deducir y queda como <code>unknown[]</code>, que es la respuesta honesta: <code>any[]</code> desactivaría la comprobación sin avisar.</p>'
      },
      {
        h2: '¿Cómo decide si un campo es opcional?',
        html: '<p>Comparando los objetos que están en la misma posición. Si pegas un array de registros y una clave aparece solo en algunos, se marca con <code>?</code>. A partir de un único objeto no se puede deducir nada como opcional, porque toda clave presente está presente. Es la principal razón para pegar una lista y no un solo registro: las diferencias de tu ejemplo son la única pista sobre qué campos garantiza de verdad la API.</p>'
      },
      {
        h2: '¿Qué límites tienen los tipos generados?',
        html: '<p>Los tipos de TypeScript desaparecen al compilar, así que una interfaz generada es una afirmación sobre los datos, no una comprobación. Si la API cambia, tu código sigue compilando y falla en ejecución. El hueco más habitual son los nulos: un campo que es <code>null</code> en el ejemplo se tipa como <code>null</code>, y uno que nunca es nulo en el ejemplo se considera no nulable aunque la API diga otra cosa. Para todo lo que llega por la red, genera además un <a href="/es/tools/json-to-zod">esquema Zod</a> y deduce el tipo de él, para que validación y tipo no se separen.</p>'
      }
    ]
  },

  'json-to-code': {
    architectureSummary:
      'Genera en el navegador, a partir del JSON analizado, estructuras idiomáticas y fuertemente tipadas: structs de Go exportados con etiquetas json, structs de Rust con #[derive(Serialize, Deserialize)] y Option<T>, y clases BaseModel de Pydantic con type hints para Python. Tus datos no salen de tu equipo.',
    useCases: [
      'Hacer unmarshal de la respuesta de una API externa en un servicio Go',
      'Deserializar una configuración o un payload con Serde en un programa Rust',
      'Validar el cuerpo de una petición en una ruta de FastAPI con Pydantic',
      'Llevar los tipos de un cliente TypeScript a un backend en otro lenguaje',
      'Generar tipos de fixtures para pruebas de integración contra una API externa'
    ],
    sections: [
      {
        h2: '¿Cómo se adaptan las claves JSON a cada lenguaje?',
        html: '<p>Los nombres se convierten y la clave original se conserva en un atributo. La clave JSON <code>created_at</code> se convierte en Go en el campo exportado CreatedAt con la etiqueta <code>json:"created_at"</code>, en Rust en <code>created_at</code> con <code>#[serde(rename = "created_at")]</code> si hace falta, y en Python directamente en <code>created_at</code>. Importa porque Go solo serializa campos exportados (con mayúscula inicial): un struct sin etiquetas genera <code>CreatedAt</code> sin avisar y deja de coincidir con la API.</p>'
      },
      {
        h2: '¿Cómo se trata null en cada lenguaje?',
        html: '<p>Cada lenguaje expresa «puede no existir» de forma distinta, y equivocarse aquí es la causa típica de panics en ejecución. Go no tiene tipo opcional, así que un campo nulable necesita un puntero (<code>*string</code>) para distinguir «ausente» de «vacío»; si no, una cadena ausente se convierte en <code>""</code> sin avisar. Rust lo hace explícito con <code>Option&lt;T&gt;</code>, y Serde da error si falta un campo que no es opcional. Pydantic usa <code>str | None = None</code>. El generador marca lo que ve; los campos que la API puede omitir pero que aparecen en tu ejemplo tendrás que ampliarlos a mano.</p>'
      },
      {
        h2: '¿Y los números y las fechas?',
        html: '<p>JSON solo tiene un tipo numérico, así que la inferencia adivina por el ejemplo: un entero pasa a <code>int64</code>/<code>i64</code>/<code>int</code> y un decimal a <code>float64</code>/<code>f64</code>/<code>float</code>. Un campo que es entero en el ejemplo pero a veces decimal en producción fallará al deserializar, así que amplíalo a propósito. Las fechas llegan como cadenas ISO 8601 sin marca de tipo: Go puede decodificarlas en <code>time.Time</code>, Rust necesita <code>chrono</code> con la feature de Serde y Pydantic convierte la cadena en <code>datetime</code> automáticamente.</p>'
      }
    ]
  },

  schema: {
    architectureSummary:
      'Recorre de forma recursiva el JSON de ejemplo en el navegador y genera un esquema con $schema Draft-07: type, arrays required, items para los arrays y anotaciones examples opcionales. Tus datos de ejemplo de la API no salen de tu equipo.',
    useCases: [
      'Publicar un contrato para un endpoint de API que hoy no tiene ninguno',
      'Validar archivos de configuración en CI antes de que los lea un despliegue',
      'Añadir validación del cuerpo de las peticiones en rutas de Express, Fastify o FastAPI',
      'Activar autocompletado y errores en línea para un archivo de configuración en VS Code',
      'Entregar un esquema como documentación a un equipo cliente'
    ],
    sections: [
      {
        h2: '¿Qué se puede deducir y qué no?',
        html: '<p>La inferencia ve estructura, no intención. Sabe que <code>status</code> es una cadena, pero no que solo se permiten <code>active</code> y <code>archived</code>: para eso hace falta un <code>enum</code>. Sabe que <code>age</code> es un entero, pero no que debe estar entre 0 y 130. Sabe que <code>tags</code> es un array de cadenas, pero no que no puede estar vacío ni tener duplicados. Usa el esquema generado como esqueleto y añade tú las reglas de negocio. El añadido manual más valioso suele ser <code>"additionalProperties": false</code>, que convierte en error las erratas en las claves de configuración.</p>'
      },
      {
        h2: '¿Cómo se determina required?',
        html: '<p>Por la presencia en tu ejemplo. Con un solo objeto, todas las claves están presentes y por tanto son obligatorias, algo casi siempre demasiado estricto. Con un array de registros, solo son obligatorias las claves que aparecen en todos, que suele ser lo correcto. Es la razón principal para pegar varios registros: es la única pista que tiene el generador sobre qué es opcional, y un <code>required</code> demasiado estricto rechazará tráfico válido en producción.</p>'
      },
      {
        h2: '¿Qué borrador (draft) conviene usar?',
        html: '<p>Draft-07 si quieres el mayor soporte de librerías y herramientas: la mayoría de validadores, editores y frameworks de API lo manejan sin configuración. 2020-12 es la especificación actual y la opción adecuada para proyectos nuevos, sobre todo si necesitas <code>prefixItems</code> para tuplas o el mecanismo renovado de <code>$dynamicRef</code>. En un esquema de objeto sencillo la diferencia práctica es pequeña; la diferencia en si tu validador lo soporta, no. Comprueba la librería antes de cambiar.</p>'
      }
    ]
  },

  'json-mock-generator': {
    architectureSummary:
      'Genera datos de prueba realistas de usuarios, productos, pedidos y pagos solo con JavaScript en el navegador, usando listas de palabras seleccionadas, generadores de UUID v4 y rangos acotados de números y fechas ISO. No incluye datos reales de clientes ni depende de fuentes externas.',
    useCases: [
      'Construir listados, tablas o dashboards en el frontend antes de que exista el endpoint',
      'Llenar una interfaz con suficientes filas para ver problemas de paginación y maquetación',
      'Poblar una base de datos local de desarrollo',
      'Crear fixtures para pruebas unitarias y de integración sin tocar datos de producción',
      'Preparar un conjunto de datos de demostración para capturas o presentaciones'
    ],
    sections: [
      {
        h2: '¿Por qué no escribir los fixtures a mano?',
        html: '<p>Porque los fixtures escritos a mano son demasiado ordenados, y los datos ordenados esconden errores. Tres registros llamados «Usuario de prueba» nunca revelarán que tu maquetación se rompe con nombres largos, que la ordenación es inestable con valores iguales o que la tabla necesita paginación. Los datos generados varían en longitud, orden y distribución, y sacan esos problemas a la luz mientras todavía estás desarrollando. Además, elimina la tentación de copiar un registro real, y con él los datos de un cliente real, en el repositorio.</p>'
      },
      {
        h2: '¿Es seguro subir al repositorio datos generados?',
        html: '<p>Sí, y en buena parte para eso sirven. Todos los valores son sintéticos, así que no hay datos personales que puedan filtrarse por un repositorio público, un log de CI o un informe de errores. El error típico es justo el contrario: anonimizar a mano una exportación de producción, olvidar un campo y subir una dirección de email real, un problema serio con el RGPD. Empezar con datos generados elimina ese riesgo. Mantén los fixtures lo bastante pequeños para revisarlos y vuelve a generarlos cuando cambie la estructura en vez de editarlos.</p>'
      },
      {
        h2: '¿Cómo genero mocks con una forma que no cubren las plantillas?',
        html: '<p>Trabaja hacia atrás desde el payload real. Genera un <a href="/es/tools/json-schema-generator">JSON Schema</a> o un <a href="/es/tools/json-to-zod">esquema Zod</a> a partir de una respuesta real y úsalo como definición de la forma que necesitas; después genera registros con la plantilla más parecida y adáptalos, o escribe un ejemplo a mano y multiplícalo. Partir de un esquema generado mantiene el mock sincronizado con la API: un mock escrito a mano se desvía en cuanto se añade un campo.</p>'
      }
    ]
  },

  'json-to-zod': {
    architectureSummary:
      'Convierte en el navegador el JSON analizado en árboles estrictos de z.object(), detecta patrones en las cadenas y añade z.string().email(), .url(), .uuid() y .datetime(). Opcionalmente incluye export type T = z.infer<typeof schema>. No se sube ningún dato.',
    useCases: [
      'Validar la respuesta de una API de terceros en la frontera del fetch en lugar de confiar en ella',
      'Comprobar el cuerpo de las peticiones en tRPC, Route Handlers de Next.js o endpoints de Express',
      'Analizar y tipar las variables de entorno al arrancar la aplicación',
      'Validar formularios con React Hook Form o un resolver similar',
      'Sustituir una interfaz escrita a mano por un esquema que también valida en ejecución'
    ],
    sections: [
      {
        h2: '¿Por qué Zod en lugar de una interfaz de TypeScript?',
        html: '<p>Porque una interfaz es solo una afirmación en tiempo de compilación. Si una API cambia un campo de número a cadena, tu código sigue compilando y falla lejos de la causa. Un esquema Zod valida los datos reales en la frontera y falla al momento indicando la ruta del campo problemático. Y lo más importante: <code>z.infer</code> deduce el tipo estático del esquema, así que hay una sola declaración y no puedes actualizar el validador y olvidarte del tipo. Si solo necesitas el tipo, usa el <a href="/es/tools/typescript-generator">generador de TypeScript</a>.</p>'
      },
      {
        h2: '¿parse o safeParse?',
        html: '<p><code>parse</code> lanza un <code>ZodError</code> si falla, lo que encaja en el arranque de la aplicación y en cualquier punto donde un valor inválido deba detenerlo todo, como al validar variables de entorno. <code>safeParse</code> devuelve un resultado discriminado (<code>{ success, data | error }</code>) y nunca lanza, lo que encaja mejor en manejadores de peticiones y wrappers de fetch donde quieres devolver un 400 en vez de caerte. Ambos dan las mismas rutas de error por campo; solo cambia el flujo de control.</p>'
      },
      {
        h2: '¿Qué conviene endurecer después de generar?',
        html: '<p>La inferencia da tipos, no reglas. Convierte <code>z.string()</code> en <code>.email()</code>, <code>.uuid()</code> o <code>.datetime()</code> donde el campo sea eso. Añade <code>.min()</code> y <code>.max()</code> a números y cadenas. Sustituye una cadena simple por <code>z.enum([...])</code> cuando el conjunto de valores sea cerrado. Añade <code>.nullable()</code> donde la API pueda enviar <code>null</code>: no es lo mismo que <code>.optional()</code>, que significa que la clave puede faltar, y confundirlos es el error más común en esquemas ajustados a mano.</p>'
      }
    ]
  },

  'json-to-prisma': {
    architectureSummary:
      'Analiza objetos JSON en el navegador y genera modelos de schema.prisma: claves primarias @id, los tipos escalares Int, Float, DateTime y Boolean, campos opcionales (?) y un bloque datasource de PostgreSQL. El diseño interno de tu base de datos sigue siendo confidencial.',
    useCases: [
      'Empezar un esquema Prisma a partir de una respuesta de API o una exportación JSON existente',
      'Migrar documentos de MongoDB o Firestore a PostgreSQL con Prisma',
      'Redactar el modelo de una nueva funcionalidad a partir de un payload de ejemplo',
      'Convertir un archivo seed JSON en un esquema más un script de seed tipado',
      'Tener un cliente de base de datos tipado para datos que llegaron en JSON'
    ],
    sections: [
      {
        h2: '¿Cómo se deducen los tipos escalares de Prisma?',
        html: '<p>A partir de los valores JSON, con un matiz: JSON solo tiene un tipo numérico, así que los enteros pasan a <code>Int</code> y los decimales a <code>Float</code>. Es una suposición, y es el campo que más a menudo falla: un importe que en el ejemplo es <code>100</code> rechazará más tarde <code>100.5</code>, y de todos modos el dinero debería modelarse como <code>Decimal</code> y no como <code>Float</code>. Las cadenas en formato ISO 8601 pasan a <code>DateTime</code> y el resto a <code>String</code>. Revisa los campos numéricos antes de migrar.</p>'
      },
      {
        h2: '¿Y las relaciones y los objetos anidados?',
        html: '<p>Los modelos de Prisma son relacionales, así que un objeto anidado es en realidad una pista de que hace falta un segundo modelo con una relación. La inferencia no puede decidirlo, porque no sabe si <code>author</code> es un valor embebido o una clave foránea, así que las estructuras anidadas se generan como campos <code>Json</code>, compatibles con PostgreSQL y MySQL. Cuando el anidamiento sea de verdad una relación, sepáralo en un segundo modelo y añade campos <code>@relation</code> en ambos lados; Prisma generará la unión por ti.</p>'
      },
      {
        h2: '¿El esquema generado está listo para migrar?',
        html: '<p>Se puede migrar, pero revísalo antes, porque <code>prisma migrate</code> es lo que lleva el esquema a una base de datos real. La inferencia no genera restricciones <code>@unique</code>, índices en las claves foráneas, longitudes explícitas con <code>@db</code> ni reglas de cascada. Tampoco conoce tu estrategia de clave primaria: si te conviene <code>@default(autoincrement())</code>, <code>@default(cuid())</code> o <code>@default(uuid())</code>. Ejecuta la primera migración contra una base de datos de desarrollo, nunca contra producción.</p>'
      }
    ]
  },

  'json-to-drizzle': {
    architectureSummary:
      'Convierte en el navegador los payloads JSON en módulos de Drizzle ORM específicos de cada dialecto (drizzle-orm/pg-core, mysql-core o sqlite-core). Importa exactamente los helpers de columna necesarios, incluido jsonb/json para metadatos anidados, y añade .primaryKey() a las columnas ID. Tus definiciones de tablas no llegan a ningún servidor externo.',
    useCases: [
      'Montar rápido un esquema Drizzle a partir de una API JSON o una exportación existente',
      'Añadir una tabla para una nueva funcionalidad a partir de un payload de ejemplo',
      'Pasar un proyecto de un query builder sin tipos a Drizzle',
      'Crear una tabla para guardar los eventos de webhook que recibes en JSON',
      'Generar un esquema para entornos edge o serverless, donde Drizzle encaja bien'
    ],
    sections: [
      {
        h2: '¿Por qué importa el dialecto?',
        html: '<p>Porque los helpers de columna de Drizzle son específicos de cada dialecto por diseño, y mezclarlos no compila. PostgreSQL usa <code>pgTable</code> con <code>serial</code>, <code>text</code> y <code>timestamp</code>; MySQL usa <code>mysqlTable</code> con <code>int</code>, <code>varchar</code> (que exige indicar la longitud) y <code>datetime</code>; SQLite usa <code>sqliteTable</code> con <code>integer</code> y <code>text</code>, sin tipos nativos de booleano ni de fecha, que se guardan como enteros. Elige el dialecto desde el principio en vez de convertir la salida después.</p>'
      },
      {
        h2: '¿Cómo se compara con Prisma?',
        html: '<p>Resuelven el mismo problema con filosofías opuestas. <a href="/es/tools/json-to-prisma">Prisma</a> usa su propio lenguaje de esquemas y un cliente generado: un modelo declarativo muy limpio y migraciones excelentes, a cambio de un paso de build y un runtime más pesado. Drizzle es TypeScript puro con un query builder ligero y cercano a SQL: sin generación de código, un bundle pequeño apto para entornos edge y consultas que se parecen al SQL que producen. Elige Drizzle si quieres estar cerca de SQL y Prisma si prefieres la abstracción.</p>'
      },
      {
        h2: '¿Qué hay que añadir a mano?',
        html: '<p>Todo lo relacional y las restricciones. La inferencia genera columnas, pero no claves foráneas con <code>references()</code>, restricciones <code>unique()</code>, índices compuestos ni las declaraciones <code>relations()</code> que hacen funcionar las consultas relacionales de Drizzle. Tampoco puede elegir tu estrategia de ID entre <code>serial</code>, <code>uuid</code> o una clave generada en la aplicación. En MySQL, revisa cada longitud de <code>varchar</code>: el valor por defecto deducido rara vez es el adecuado para producción.</p>'
      }
    ]
  },

  'json-to-graphql': {
    architectureSummary:
      'Convierte en la memoria del navegador las estructuras JSON analizadas en definiciones SDL de GraphQL conformes a la especificación. Los identificadores pasan a ID, los enteros a Int y los decimales a Float, y los objetos anidados se generan como tipos propios, sin que los datos lleguen a ningún backend.',
    useCases: [
      'Redactar un esquema GraphQL que envuelva un endpoint REST existente',
      'Diseñar los tipos de un nuevo resolver a partir de una respuesta de ejemplo',
      'Migrar una API REST a GraphQL poco a poco, payload a payload',
      'Crear SDL como contrato compartido con el equipo de frontend',
      'Esbozar los tipos de un servidor GraphQL mock para pruebas'
    ],
    sections: [
      {
        h2: '¿Cómo se corresponden los valores JSON con los escalares de GraphQL?',
        html: '<p>Las cadenas pasan a <code>String</code>, los booleanos a <code>Boolean</code>, los enteros a <code>Int</code> y los decimales a <code>Float</code>. Un campo llamado <code>id</code> pasa a <code>ID</code>, el escalar que GraphQL reserva para identificadores y serializa como cadena. Hay dos límites que conviene conocer: el <code>Int</code> de GraphQL es un entero de 32 bits con signo, así que los IDs grandes y las marcas de tiempo en milisegundos se desbordan y deberían ser <code>ID</code> o un escalar propio. Y no hay tipo de fecha integrado: las cadenas ISO 8601 se quedan como <code>String</code> salvo que definas un escalar <code>DateTime</code>.</p>'
      },
      {
        h2: '¿Por qué la nulabilidad funciona al revés de lo esperado?',
        html: '<p>En GraphQL todos los campos son nulables por defecto y <code>!</code> los marca como no nulos, justo al contrario que en TypeScript, donde lo opcional se indica de forma explícita. Por eso la inferencia empieza siendo permisiva, que es la dirección segura: un campo nulable siempre se puede endurecer después, mientras que quitar un <code>!</code> de un esquema publicado rompe a todos los clientes que dependían de él. Añade <code>!</code> solo donde el servidor garantice de verdad un valor, y recuerda que un campo no nulo que falla convierte en null a su padre.</p>'
      },
      {
        h2: '¿Qué no aporta la inferencia?',
        html: '<p>Las partes de un esquema que son decisiones de diseño y no estructura: argumentos y paginación de las consultas, interfaces y uniones para datos polimórficos, tipos <code>enum</code> para conjuntos de valores cerrados y tipos <code>input</code> para los argumentos de las mutaciones; GraphQL exige tipos de entrada propios y no acepta ahí tipos de salida. La inferencia tampoco ve las relaciones entre tipos, que es donde está buena parte del valor de un esquema GraphQL.</p>'
      }
    ]
  },

  jsonpath: {
    architectureSummary:
      'Evalúa de forma síncrona en la memoria del navegador los selectores JSONPath ($, comodín *, descenso recursivo .., cortes de array [inicio:fin] y filtros de comparación como [?(@.price < 10)]). Ni tus datos ni tus expresiones de filtro se envían a terceros.',
    useCases: [
      'Encontrar la ruta exacta a un valor enterrado en una respuesta de API',
      'Extraer un solo campo de cada elemento de un array grande',
      'Escribir aserciones para pruebas de contrato o de integración',
      'Configurar una pipeline de logs o una regla de monitorización que seleccione campos JSON',
      'Explorar un payload desconocido más rápido que haciendo scroll'
    ],
    sections: [
      {
        h2: '¿Cuáles son los operadores básicos de JSONPath?',
        html: '<p><code>$</code> es la raíz del documento y toda expresión empieza ahí. <code>.key</code> o <code>[\'key\']</code> selecciona un hijo; usa los corchetes cuando la clave tenga espacios o guiones. <code>*</code> coincide con todos los hijos de un nivel. <code>..</code> es el descenso recursivo, así que <code>$..price</code> encuentra cualquier <code>price</code> a cualquier profundidad. <code>[0]</code> indexa un array, <code>[-1]</code> cuenta desde el final y <code>[1:4]</code> toma un corte. <code>[?(@.stock &gt; 0)]</code> filtra, y <code>@</code> es el elemento que se evalúa.</p>'
      },
      {
        h2: '¿Cómo funcionan los filtros?',
        html: '<p>Un filtro conserva los elementos para los que una condición es verdadera, con <code>@</code> como elemento actual: <code>$.products[?(@.price &lt; 20)]</code> devuelve los productos baratos y <code>$.users[?(@.role == \'admin\')].email</code> solo los emails de los administradores. Las condiciones se combinan con <code>&amp;&amp;</code> y <code>||</code>, y basta con nombrar un campo para comprobar si existe: <code>$.items[?(@.discount)]</code> devuelve los artículos con descuento. La sintaxis de filtros más exótica no se soporta igual en todas las implementaciones, así que mantén las condiciones simples si la expresión tiene que funcionar en otro sitio.</p>'
      },
      {
        h2: '¿JSONPath, jq o JMESPath?',
        html: '<p>Se solapan, pero no son intercambiables. JSONPath es el más extendido (aparece en Kubernetes, Spring, Postman y muchas pipelines de logs) y es el mejor para seleccionar. <a href="https://jqlang.github.io/jq/" rel="nofollow">jq</a> es un lenguaje de transformación completo para la línea de comandos: puede reestructurar, agregar y construir documentos nuevos, algo que JSONPath no hace. JMESPath, el que usa la AWS CLI, está en medio con una especificación más estricta. Usa JSONPath si tu plataforma ya lo habla y jq cuando necesites transformar y no solo extraer.</p>'
      }
    ]
  },

  viewer: {
    architectureSummary:
      'Construye directamente en el DOM del navegador una jerarquía de nodos interactiva y plegable, y marca cada valor y cada rama con una etiqueta de tipo (string, number, boolean, null, array, object) y el número de hijos. La búsqueda mantiene visibles las rutas superiores, atenúa lo que no coincide y funciona por completo en local.',
    useCases: [
      'Entender la estructura de una respuesta de API desconocida antes de escribir código',
      'Encontrar un campo concreto en un archivo de configuración grande y muy anidado',
      'Comprobar cuántos elementos tiene realmente un array',
      'Leer una entrada de log JSON o el cuerpo de un webhook que llegó en una sola línea',
      'Explicar la estructura de un payload en una revisión o una sesión de depuración'
    ],
    sections: [
      {
        h2: '¿Cuándo es mejor un árbol que el texto formateado?',
        html: '<p>Cuando el anidamiento o el tamaño superan el punto en que la indentación ayuda. Un documento formateado de 5000 líneas se puede leer en teoría, pero no en la práctica: nunca ves a la vez una clave de primer nivel y un valor final, y al hacer scroll pierdes el sitio. Plegar ramas mantiene juntas en pantalla las partes que te interesan. El número de hijos responde preguntas que el texto no responde: si un array tiene tres elementos o tres mil se ve de un vistazo.</p>'
      },
      {
        h2: '¿En qué se diferencia la búsqueda de Ctrl+F?',
        html: '<p>La búsqueda del navegador trabaja sobre el texto mostrado, así que solo encuentra coincidencias en ramas desplegadas y no da contexto estructural. La búsqueda del árbol recorre todo el documento analizado, incluidas las ramas plegadas, y mantiene visibles los nodos superiores de cada coincidencia para que veas la ruta hasta ella. En documentos con miles de nodos es una diferencia decisiva: Ctrl+F encuentra un texto; la búsqueda del árbol te dice dónde está.</p>'
      },
      {
        h2: '¿Qué indican las etiquetas de tipo?',
        html: '<p>Hacen visibles justo las diferencias que más errores causan, porque en el texto formateado los tipos de JSON solo se distinguen fijándose en las comillas. Con la etiqueta queda claro que <code>"42"</code> es una cadena y <code>42</code> un número, que <code>null</code> es un valor y no una clave ausente, y que un array vacío no es lo mismo que un objeto vacío. Son exactamente las discrepancias que rompen un cliente con tipado estricto, y detectarlas aquí es más rápido que depurar después una validación fallida de <a href="/es/tools/json-to-zod">Zod</a>.</p>'
      }
    ]
  }
};
