import type { ToolId, LocalizedToolDeepContent } from './types';

/**
 * Native Portuguese (Brazilian) long-form content for /pt/tools/* pages.
 * Replaces the English "architecture", deep-dive and use-case blocks.
 * Written for Brazilian search phrasing (formatar JSON, validar JSON,
 * converter JSON para CSV, acentos no Excel, LGPD…), not translated line by line.
 * architectureSummary, useCases and h2 render as plain text (no HTML).
 */
export const ptToolContent: Record<ToolId, LocalizedToolDeepContent> = {
  formatter: {
    architectureSummary:
      'Documentos pequenos são formatados na hora com o JSON.parse() nativo do navegador; a partir de 200 KB, a análise e o realce de sintaxe passam para um Web Worker dedicado, e a interface não trava. A ordenação de chaves é determinística e não altera valores nem a precisão dos números. Seus dados nunca são enviados pela rede.',
    useCases: [
      'Deixar legível uma resposta de API em uma linha só, copiada do curl, do Postman ou da aba Network',
      'Organizar a identação de arquivos de configuração editados à mão antes do commit no Git',
      'Achar o colchete sem fechar em um JSON que o linter rejeitou',
      'Padronizar a identação entre arquivos para manter os diffs pequenos',
      'Inspecionar o corpo de um webhook com credenciais sem colá-lo em um site de terceiros'
    ],
    sections: [
      {
        h2: 'O que muda de verdade ao formatar um JSON?',
        html: '<p>Só os espaços em branco sem significado. O formatador analisa o documento, transforma em um valor na memória e escreve tudo de novo com quebras de linha e identação. Chaves, valores, ordem e precisão numérica continuam iguais, então para qualquer parser JSON o resultado é idêntico ao original. Por isso você pode formatar dados de produção sem medo: o significado do documento não muda.</p>'
      },
      {
        h2: 'Por que o formatador também valida?',
        html: '<p>Porque, para formatar, o documento precisa ser analisado com sucesso. Um JSON que não pode ser analisado também não pode ser reescrito, então todo formatador é, na prática, um validador de sintaxe. O JSON2X aproveita isso: quando a análise falha, a mensagem mostra a linha e a coluna do token com problema, em vez de um genérico “invalid JSON”. As quatro causas mais comuns são vírgula depois do último elemento (vírgula final), aspas simples em vez de duplas, chaves sem aspas e quebra de linha sem escape dentro de uma string. Para um diagnóstico mais detalhado, use o <a href="/pt/tools/json-validator">validador JSON</a>.</p>'
      },
      {
        h2: 'Qual o tamanho máximo de arquivo?',
        html: '<p>Documentos pequenos são processados na thread principal e os grandes em um Web Worker, então a aba continua respondendo. Na prática, documentos de vários megabytes são formatados sem travar a interface. Como tudo roda localmente, quem define a velocidade é a sua CPU, não um upload: um arquivo de 20 MB costuma ficar pronto aqui antes do que em um formatador que processa no servidor.</p>'
      }
    ]
  },

  validator: {
    architectureSummary:
      'Faz em uma única passada uma verificação rígida de sintaxe segundo a RFC 8259, só na memória do navegador, e converte as posições em bytes dos erros do motor em números de linha e coluna (a partir de 1). Mesmo validando enquanto você digita, nenhuma requisição HTTP é feita, então dados de produção com chaves de API ou dados pessoais são verificados localmente.',
    useCases: [
      'Confirmar que um arquivo de configuração pode ser lido antes de um deploy usá-lo',
      'Achar a linha a que se refere um “Unexpected token” nos logs de CI',
      'Revisar uma fixture escrita à mão antes de adicioná-la aos testes',
      'Verificar se o corpo de um webhook é JSON válido e não JSON5',
      'Explicar a diferença entre JSON válido e um objeto literal de JavaScript'
    ],
    sections: [
      {
        h2: 'O que deixa um JSON inválido?',
        html: '<p>A RFC 8259 é propositalmente pequena, e quase todos os erros vêm de hábitos do JavaScript. Não é permitida vírgula depois do último elemento de um array ou objeto. Strings precisam de aspas duplas: <code>\'a\'</code> não é uma string JSON. As chaves também precisam de aspas, então <code>{name: 1}</code> falha e <code>{"name": 1}</code> é válido. Comentários não existem em JSON. <code>NaN</code>, <code>Infinity</code> e <code>undefined</code> não são valores JSON. Caracteres de controle, como quebras de linha e tabs, precisam de escape dentro das strings.</p>'
      },
      {
        h2: 'JSON válido significa dados corretos?',
        html: '<p>Não, e confundir as duas coisas causa incidentes de verdade. A validação de sintaxe só prova que um parser vai aceitar os bytes. Ela não diz se <code>email</code> existe, se <code>age</code> é um número e não uma string, ou se <code>status</code> tem um valor permitido. Isso é papel de um schema. Valide primeiro a sintaxe para descartar problemas de transporte e codificação, e depois garanta a estrutura com um <a href="/pt/tools/json-schema-generator">JSON Schema</a> ou um <a href="/pt/tools/json-to-zod">schema Zod</a>.</p>'
      },
      {
        h2: 'Por que a posição importa mais que a mensagem?',
        html: '<p>As mensagens dos parsers costumam ser vagas: “Unexpected token } in JSON at position 4471” ajuda pouco em um arquivo de uma linha só. Com linha e coluna você vai direto ao erro, corrige no mesmo campo e valida de novo na hora. Em documentos muito aninhados, vale <a href="/pt/tools/json-formatter">formatar</a> primeiro, para que o número da linha indicado corresponda a algo que você consegue ver.</p>'
      }
    ]
  },

  minifier: {
    architectureSummary:
      'Analisa a entrada e escreve a menor representação RFC 8259 possível, sem espaços separadores. Espaços, tabs e quebras de linha dentro das strings são mantidos exatamente como estão, então o significado não muda. A economia de bytes antes e depois de minificar também é calculada só na memória do navegador.',
    useCases: [
      'Encolher o corpo de uma requisição antes de colar em um comando curl ou script de shell',
      'Reduzir arquivos de configuração ou de tradução (i18n) enviados ao navegador',
      'Fazer os dados caberem em um campo com limite de tamanho, como variável de ambiente ou mensagem de fila',
      'Comparar o tamanho antes e depois ao otimizar uma resposta de API',
      'Gerar uma forma canônica em uma linha para checksums ou chaves de cache'
    ],
    sections: [
      {
        h2: 'Minificar um JSON perde informação?',
        html: '<p>Não. Espaços fora das strings não têm significado em JSON, então removê-los não muda o valor analisado. Espaços <em>dentro</em> de uma string são dados e ficam exatamente como estão, assim como a ordem das chaves. Se você minificar e depois <a href="/pt/tools/json-formatter">formatar</a> de novo, terá um documento com o mesmo conteúdo do original. A única coisa perdida é a sua identação original.</p>'
      },
      {
        h2: 'Quanto um JSON diminui?',
        html: '<p>Depende quase só da profundidade de aninhamento, porque a identação cresce com ela. Um array plano de objetos curtos pode encolher uns 20%; um arquivo de configuração bem aninhado com quatro espaços de identação muitas vezes fica com menos da metade. Lembre que, com gzip ou Brotli, o ganho é bem menor: a compressão já lida bem com identação repetida e a economia na rede costuma ser de poucos pontos percentuais. Minifique por limite de tamanho e armazenamento, não como substituto da compressão HTTP.</p>'
      },
      {
        h2: 'APIs em produção devem devolver JSON minificado?',
        html: '<p>Na comunicação entre sistemas, sim: ninguém lê, e cada byte é pago em cada requisição. Em endpoints que as pessoas depuram à mão, muitas equipes devolvem minificado por padrão e formatado sob demanda com um parâmetro como <code>?pretty=1</code>. De qualquer forma, mantenha no repositório os arquivos formatados para que os diffs possam ser revisados e minifique na etapa de build, em vez de editar arquivos minificados diretamente.</p>'
      }
    ]
  },

  diff: {
    architectureSummary:
      'Analisa o documento da esquerda (original) e o da direita (modificado) em duas árvores na memória, compara as chaves dos objetos sem considerar a ordem e os tipos de forma rígida: 8080 não é "8080", e null não é o mesmo que uma chave ausente. As diferenças aparecem coloridas e recolhíveis, sem nenhum servidor externo.',
    useCases: [
      'Detectar mudanças incompatíveis entre duas versões de uma resposta de API',
      'Descobrir qual chave muda entre uma configuração que funciona e outra que falha',
      'Revisar o que um script de migração realmente alterou nos registros exportados',
      'Comparar uma fixture de snapshot com a saída real',
      'Auditar diferenças de configuração entre homologação e produção'
    ],
    sections: [
      {
        h2: 'Qual a diferença entre comparar JSON e comparar texto?',
        html: '<p>Um diff de texto como o <code>git diff</code> trabalha por linhas. Se você reidentar um arquivo, ordenar as chaves ou mover um objeto, todas as linhas afetadas aparecem como alteradas, mesmo com os dados idênticos. Uma comparação estrutural analisa os dois lados primeiro e compara os valores que estão no mesmo caminho de chaves, então formatação e ordem das chaves não importam. O resultado é uma lista de mudanças com sentido, por exemplo: <code>user.address.city</code> passou de <code>"Berlin"</code> para <code>"Munich"</code>, em vez de duas linhas alteradas.</p>'
      },
      {
        h2: 'Como os arrays são comparados?',
        html: '<p>Arrays em JSON têm ordem, então são comparados por índice: <code>items[2].price</code> é comparado com o <code>items[2].price</code> do outro lado. É o que a especificação diz, mas significa que inserir um elemento no começo de um array longo faz todos os índices seguintes aparecerem como modificados. Se os seus arrays são na verdade conjuntos de registros sem ordem, ordene antes por uma chave estável ou compare só os registros que importam.</p>'
      },
      {
        h2: 'O que conta como mudança?',
        html: '<p>Três casos. Uma chave que está em B mas não em A é uma adição. Uma chave que só está em A é uma remoção. Uma chave presente nos dois lados com valor diferente é uma modificação, inclusive uma troca de tipo como <code>"42"</code> para <code>42</code>. Fique de olho nas trocas de tipo: são as que mais quebram um cliente com tipagem forte, mesmo quando o valor parece igual. Se você quer impor a estrutura, e não só observá-la, gere um <a href="/pt/tools/json-schema-generator">JSON Schema</a> a partir da versão correta.</p>'
      }
    ]
  },

  'json-to-csv': {
    architectureSummary:
      'Funciona no navegador em duas passadas: a primeira achata os objetos aninhados em caminhos com notação de ponto (por exemplo user.name) e reúne como colunas a união de todas as chaves, mesmo que as linhas sejam diferentes. A segunda escreve cada célula seguindo as regras de aspas da RFC 4180 e faz o escape de aspas e quebras de linha localmente.',
    useCases: [
      'Passar uma exportação de API para colegas que trabalham no Excel ou no Google Planilhas',
      'Carregar registros JSON em uma ferramenta de BI ou importador de banco que só aceita CSV',
      'Montar uma tabela dinâmica com dados que chegaram como resposta de uma API',
      'Preparar um anexo para um relatório financeiro ou operacional a partir de um extrato JSON',
      'Transformar um log exportado em JSON em algo que dá para filtrar e ordenar à mão'
    ],
    sections: [
      {
        h2: 'O que acontece com objetos aninhados?',
        html: '<p>Eles são achatados. O CSV só tem linhas e colunas, então um objeto aninhado vira colunas extras: <code>{"user":{"name":"Ada"}}</code> gera a coluna <code>user.name</code>. Com a notação de ponto, o caminho original é preservado e a conversão é reversível: com o <a href="/pt/tools/csv-to-json">conversor de CSV para JSON</a> dá para reconstruir o aninhamento. Arrays dentro de uma linha não têm representação natural em colunas e são gravados como texto JSON em uma única célula.</p>'
      },
      {
        h2: 'E se os objetos tiverem chaves diferentes?',
        html: '<p>A linha de cabeçalho é a união de todas as chaves, não as chaves do primeiro objeto. Se falta uma coluna em um registro, esse campo simplesmente fica vazio. Com dados reais de API, cheios de campos opcionais, isso é essencial: um conversor que só olha a primeira linha perde colunas sem avisar. Se quiser ver antes quais registros não têm quais campos, abra o documento primeiro no <a href="/pt/tools/json-tree-viewer">visualizador JSON</a>.</p>'
      },
      {
        h2: 'Abre certinho no Excel, com acentos e ç?',
        html: '<p>A saída segue a RFC 4180: campos com vírgula, aspas duplas ou quebra de linha ficam entre aspas duplas, e as aspas internas são duplicadas. A codificação é UTF-8. No Excel, vale saber duas coisas. Algumas versões só reconhecem UTF-8 se o arquivo tiver BOM, então ao abrir com dois cliques os acentos e o ç podem aparecer quebrados; nesse caso, importe por “Dados” → “De Texto/CSV” e escolha UTF-8. Além disso, o Excel em português costuma esperar ponto e vírgula como separador e converte automaticamente valores que parecem datas ou números longos, então importe identificadores como CPF ou <code>00123</code> como texto.</p>'
      }
    ]
  },

  'csv-to-json': {
    architectureSummary:
      'Um analisador de estados compatível com a RFC 4180 processa o arquivo e preserva quebras de linha e aspas com escape dentro das células, algo que uma divisão ingênua por linhas quebra. Detecta automaticamente vírgula, ponto e vírgula, tab ou barra vertical como separador e converte números, booleanos e null localmente. Planilhas com dados de clientes nunca saem do navegador.',
    useCases: [
      'Transformar uma planilha que outra área mandou em um arquivo de seed ou fixture de teste',
      'Preparar dados em massa para uma API que espera um array JSON',
      'Carregar dados exportados de analytics ou de um CRM em uma aplicação JavaScript',
      'Converter uma exportação CSV de banco de dados em documentos para um banco NoSQL',
      'Entender rápido um CSV com muitas colunas vendo cada registro como JSON'
    ],
    sections: [
      {
        h2: 'Como funciona a detecção de tipos?',
        html: '<p>CSV não tem tipos: todo campo é texto. Por isso o analisador verifica cada valor: o que pode ser lido limpo como número vira número JSON, <code>true</code> e <code>false</code> viram booleanos e um campo vazio vira <code>null</code> ou string vazia, conforme a sua configuração. O resto continua como string. Cuidado com identificadores feitos só de dígitos, como CEP, CPF ou números de pedido com zeros à esquerda: como números, perdem esses zeros. Se os zeros importam, mantenha essas colunas como texto.</p>'
      },
      {
        h2: 'Aspas e vírgulas dentro dos campos são respeitadas?',
        html: '<p>Sim. O analisador implementa as regras de aspas da RFC 4180 em vez de simplesmente cortar no separador. <code>"Silva, Ana"</code> continua sendo um único valor, aspas duplicadas (<code>""</code>) dentro de um campo viram uma só e uma quebra de linha entre aspas não encerra a linha. As exportações do Excel e do Google Planilhas seguem essas regras, e é por isso que um split ingênuo desalinha as colunas sem que você perceba.</p>'
      },
      {
        h2: 'Dá para reconstruir objetos aninhados a partir de um CSV?',
        html: '<p>Se os cabeçalhos usam notação de ponto, como <code>user.name</code> e <code>user.email</code>, a estrutura pode ser recuperada. Junto com o <a href="/pt/tools/json-to-csv">conversor de JSON para CSV</a>, a ida e volta não perde informação nos objetos aninhados. Cabeçalhos planos geram objetos planos, o que para um seed costuma ser exatamente o que você precisa. Com o JSON em mãos, gere uma <a href="/pt/tools/typescript-generator">interface TypeScript</a> e tenha checagem em tempo de compilação para dados que nasceram numa planilha.</p>'
      }
    ]
  },

  'json-to-yaml': {
    architectureSummary:
      'Gera YAML 1.2 de forma determinística no navegador e coloca entre aspas, de propósito, as palavras reservadas para evitar a armadilha de booleanos do YAML 1.1 (o famoso problema da Noruega com "NO" e "yes"). Converte nos dois sentidos, de JSON para YAML e de YAML para JSON, então suas configurações e secrets de Kubernetes não chegam a nenhum servidor externo.',
    useCases: [
      'Transformar uma configuração JSON em um manifesto do Kubernetes ou em um values do Helm',
      'Levar configurações de docker-compose ou de CI entre JSON e YAML',
      'Adicionar comentários a uma configuração JSON longa, coisa que o YAML permite e o JSON não',
      'Deixar legível um documento OpenAPI que uma ferramenta gerou em JSON',
      'Converter YAML de volta para JSON para um programa que só entende JSON'
    ],
    sections: [
      {
        h2: 'Por que preferir YAML para configuração?',
        html: '<p>Por três motivos, e todos têm a ver com pessoas, não com máquinas. YAML aceita comentários, então dá para explicar por que um valor é o que é: o recurso mais pedido do JSON, que nunca vai existir. Identação no lugar de chaves significa menos erros de fechamento em arquivos longos e diffs de Git mais limpos, porque adicionar uma chave mexe em uma linha e não também na vírgula da anterior. E com <code>|</code> você escreve strings de várias linhas como estão, o que ajuda com scripts e certificados.</p>'
      },
      {
        h2: 'O que pode dar errado na conversão?',
        html: '<p>YAML é mais permissivo, então o risco está no sentido YAML → JSON e nas edições manuais depois. Parsers de YAML 1.1 leem <code>yes</code>, <code>no</code>, <code>on</code> e <code>off</code> sem aspas como booleanos: o erro clássico em que o código de país <code>NO</code> vira <code>false</code>. Versões como <code>1.10</code> viram o número 1.1 e perdem o zero final. Tabs não valem como identação. Coloque entre aspas os valores cujo tipo importa e a ida e volta continua confiável.</p>'
      },
      {
        h2: 'A conversão perde informação?',
        html: '<p>De JSON para YAML não se perde nada, porque o YAML expressa tudo o que o JSON expressa. De YAML para JSON perde-se algo importante: os comentários, já que o JSON não tem onde guardá-los. Âncoras e aliases são expandidos em valores duplicados, e o que não tem equivalente em JSON, como vários documentos em um mesmo fluxo ou tags de tipo explícitas, desaparece. Mantenha o YAML como fonte da verdade e trate o JSON como saída gerada.</p>'
      }
    ]
  },

  'json-to-xml': {
    architectureSummary:
      'Converte objetos JSON em documentos XML 1.0 bem formados, envolve automaticamente arrays de nível superior em um elemento <root> e faz o escape de caracteres como & e < como entidades. A conversão inversa de XML para JSON usa o DOMParser nativo do navegador, sem transmitir dados.',
    useCases: [
      'Chamar um endpoint SOAP ou um sistema legado a partir de um serviço que trabalha com JSON',
      'Gerar um trecho de RSS ou de sitemap a partir de dados JSON',
      'Produzir XML para formatos de troca de bancos, saúde ou governo, como a NF-e',
      'Converter uma resposta XML de API em JSON que o seu frontend usa direto',
      'Ver como JSON um arquivo de configuração XML, porque o aninhamento fica mais fácil de ler'
    ],
    sections: [
      {
        h2: 'Por que é preciso um elemento raiz?',
        html: '<p>Porque os dois modelos de dados são diferentes. Um documento JSON pode ter no nível superior um array, uma string ou um número; um documento XML bem formado precisa de exatamente um elemento raiz que contenha todo o resto. Por isso <code>[1,2,3]</code> não pode virar XML sem inventar um elemento envolvente, e daí o nome da raiz ser configurável. No sentido contrário, a conversão de XML para JSON costuma descartar esse envoltório, então para ir e voltar você precisa informar o nome de novo.</p>'
      },
      {
        h2: 'Como os arrays são representados?',
        html: '<p>Como elementos irmãos repetidos: <code>{"item":[1,2]}</code> vira <code>&lt;item&gt;1&lt;/item&gt;&lt;item&gt;2&lt;/item&gt;</code>, porque o XML não tem sintaxe própria para listas. É a forma comum, mas ambígua na volta: um único <code>&lt;item&gt;</code> não se distingue de um array com um só elemento. Se o próximo passo do processo precisa de um array, normalize isso de forma explícita depois de converter.</p>'
      },
      {
        h2: 'E os atributos e os tipos?',
        html: '<p>JSON não tem atributos, então por padrão as chaves viram elementos filhos; para chaves que você escolher, dá para usar atributo. A outra perda são os tipos: texto em XML não tem tipo, então o número <code>42</code>, o booleano <code>true</code> e as strings <code>"42"</code> e <code>"true"</code> são escritos do mesmo jeito. Na volta, é preciso deduzir. Se os tipos precisam sobreviver, acompanhe o XML de um XSD ou mantenha o JSON como formato de referência e use o XML só para transporte.</p>'
      }
    ]
  },

  'json-to-toml': {
    architectureSummary:
      'Seguindo as regras de escopo do TOML v1.0.0, escreve primeiro os pares chave-valor simples e depois os cabeçalhos [section] aninhados, para que as subchaves nunca caiam na tabela de fora. Tudo acontece na aba do navegador: seus Cargo.toml, pyproject.toml ou configurações do Wrangler não são transmitidos.',
    useCases: [
      'Adicionar a um Cargo.toml do Rust um bloco de configuração que você tem em JSON',
      'Levar os metadados de um projeto Python para o pyproject.toml do Poetry, Hatch ou Ruff',
      'Criar uma configuração do Hugo, Netlify ou Zola a partir de um JSON que você já tem',
      'Migrar uma configuração JSON para TOML para poder escrever comentários',
      'Documentar ajustes em um formato que pessoas não técnicas também editam com segurança'
    ],
    sections: [
      {
        h2: 'Como objetos aninhados viram tabelas?',
        html: '<p>Cada nível de aninhamento vira um cabeçalho de tabela com pontos: <code>{"tool":{"ruff":{"line-length":100}}}</code> gera <code>[tool.ruff]</code> seguido de <code>line-length = 100</code>. Arrays de objetos usam a forma com colchete duplo, então <code>{"bin":[{"name":"a"},{"name":"b"}]}</code> vira dois blocos <code>[[bin]]</code>. É por isso que TOML é ótimo para configuração e ruim para dados em massa: foi pensado para poucas seções com nome, não para mil registros iguais.</p>'
      },
      {
        h2: 'Qual a diferença entre TOML e JSON?',
        html: '<p>TOML tem mais tipos escalares (datas, horas e datas com fuso de fábrica, e inteiros e decimais como tipos diferentes) e aceita comentários. Em um ponto ele é mais rígido: uma tabela não pode ser definida duas vezes, então chaves duplicadas que um parser JSON permissivo sobrescreveria sem avisar viram erro. Além disso, a ordem não tem significado, e as ferramentas podem reordenar as seções ao reescrever o arquivo.</p>'
      },
      {
        h2: 'O que não converte direito?',
        html: '<p>Duas coisas. <code>null</code> não existe em TOML; o costume é omitir a chave, então um JSON que usa nulls explícitos perde essa distinção. E um array JSON de nível superior não pode ser um documento TOML, porque um documento TOML é sempre uma tabela: coloque-o antes dentro de uma chave com nome. Estruturas muito aninhadas ou irregulares até convertem, mas geram uma saída cheia de cabeçalhos. Nesse caso, <a href="/pt/tools/json-to-yaml">YAML</a> costuma ser um destino melhor.</p>'
      }
    ]
  },

  'json-to-sql': {
    architectureSummary:
      'Percorre todas as linhas do array JSON para ampliar os tipos de coluna de forma conservadora (INTEGER, NUMERIC, BOOLEAN, TIMESTAMP ISO, TEXT/VARCHAR) e faz o escape das aspas simples duplicando-as dentro dos comandos INSERT INTO. Tudo é processado só na memória do navegador.',
    useCases: [
      'Carregar no PostgreSQL uma exportação de API para análises pontuais',
      'Popular um banco de desenvolvimento ou de testes a partir de uma fixture JSON',
      'Rascunhar um primeiro CREATE TABLE a partir de dados de exemplo',
      'Migrar documentos de um banco NoSQL para um banco relacional',
      'Transformar em um script SQL reproduzível os dados que um colega mandou em JSON'
    ],
    sections: [
      {
        h2: 'Como os tipos das colunas são deduzidos?',
        html: '<p>Olhando todas as linhas, não só a primeira. Valores sempre inteiros viram <code>INTEGER</code>, os com casas decimais viram um tipo numérico, booleanos viram <code>BOOLEAN</code> (<code>TINYINT(1)</code> no MySQL) e strings no formato ISO 8601 viram <code>TIMESTAMP</code>. O resto fica como <code>TEXT</code> ou <code>VARCHAR</code>. Uma chave que às vezes tem número e às vezes string é ampliada para texto, e isso é proposital: é a única opção que não rejeita dados no insert.</p>'
      },
      {
        h2: 'O que acontece com objetos e arrays aninhados?',
        html: '<p>Eles não têm tipo escalar, então são gravados como texto JSON em uma coluna. No PostgreSQL vale trocar essa coluna para <code>jsonb</code>, que permite índices e operadores sobre os dados aninhados; MySQL 5.7+ e SQLite têm recursos JSON parecidos. Se o array aninhado for na verdade um relacionamento, o certo é uma segunda tabela com chave estrangeira, e nesse caso a saída do <a href="/pt/tools/json-to-prisma">Prisma</a> ou do <a href="/pt/tools/json-to-drizzle">Drizzle</a> modela melhor do que um DDL plano.</p>'
      },
      {
        h2: 'Posso rodar o SQL gerado do jeito que está?',
        html: '<p>Os literais de string passam por escape, então o script não abre espaço para SQL injection com os dados que você colou. Mesmo assim, trate o DDL como rascunho. Os tipos deduzidos não têm limite de tamanho, restrições <code>NOT NULL</code> nem índices, e não há chave primária além de um <code>id</code> óbvio. Uma coluna deduzida como <code>INTEGER</code> a partir de mil linhas de exemplo pode precisar de <code>BIGINT</code> em produção. Revise e rode primeiro em um banco de testes.</p>'
      }
    ]
  },

  'json-converter': {
    architectureSummary:
      'Analisa seu JSON uma única vez em um grafo de tipos comum e, a partir dele, gera no navegador sete saídas: TypeScript, Zod, Mongoose, SQL, JSON Schema (Draft-07), OpenAPI 3.0 e dados mock. Ao trocar de formato, nenhum dado confidencial é enviado de novo.',
    useCases: [
      'Montar um cliente de API tipado a partir de uma única resposta de exemplo',
      'Gerar de uma vez os tipos e a validação em tempo de execução para os mesmos dados',
      'Rascunhar um schema OpenAPI para um endpoint sem documentação',
      'Comparar como os mesmos dados ficam em JSON Schema, schema Zod e DDL SQL',
      'Criar dados mock para testes com o mesmo formato da resposta real'
    ],
    sections: [
      {
        h2: 'Qual saída usar para quê?',
        html: '<p>Cada uma responde a uma pergunta diferente. <strong>TypeScript</strong> dá segurança em tempo de compilação e autocompletar, mas some em tempo de execução. <strong>Zod</strong> valida os dados na fronteira e deduz o tipo TypeScript da mesma declaração, então é a melhor escolha para tudo que chega pela rede. <strong>JSON Schema</strong> é o contrato independente de linguagem para publicar e compartilhar, e <strong>OpenAPI</strong> é esse contrato dentro da documentação da API. <strong>Mongoose</strong> e <strong>SQL</strong> são modelos de persistência, e os <strong>dados mock</strong> fecham o ciclo para os testes.</p>'
      },
      {
        h2: 'Dá para confiar em um único exemplo?',
        html: '<p>É um bom primeiro rascunho, não uma resposta final, porque um exemplo não mostra o que varia. Um campo que é <code>null</code> no exemplo tem tipo desconhecido. Um campo que não aparece também não vai aparecer na saída. Um array com um só elemento parece homogêneo mesmo que os dados reais sejam mistos. E uma string de dígitos parece string mesmo que a API às vezes mande número. Cole o registro mais bagunçado e realista que encontrar e amplie os tipos à mão onde você sabe que a API é mais flexível.</p>'
      },
      {
        h2: 'Por que gerar em vez de escrever à mão?',
        html: '<p>Porque os erros nascem na transcrição. Passar à mão para uma interface uma resposta com quarenta chaves quase sempre gera um erro de digitação, um opcional no lugar errado ou um campo que fica como <code>any</code> sem ninguém notar, e o compilador não consegue detectar um tipo que apenas não bate com a realidade. Tipos gerados a partir dos dados reais batem com eles por construção. Trate a saída como um ponto de partida para revisar, não como algo para commitar sem ler.</p>'
      }
    ]
  },

  'json-to-ts': {
    architectureSummary:
      'Percorre em profundidade o JSON analisado na memória do navegador e extrai os objetos aninhados como declarações interface ou type com nome em PascalCase, na ordem das dependências. Deduz as chaves opcionais (?) a partir de arrays irregulares e mantém entre aspas as chaves com nomes reservados. Não usa nenhum servidor externo.',
    useCases: [
      'Tipar uma API de terceiros que não traz definições de TypeScript',
      'Criar tipos para o payload de um webhook do qual você só tem um exemplo',
      'Trocar any em um código existente por um tipo deduzido de dados reais',
      'Gerar tipos de props a partir de uma fixture JSON usada nos testes',
      'Documentar a resposta de um endpoint interno guardando o tipo no repositório'
    ],
    sections: [
      {
        h2: 'Como objetos e arrays aninhados são tipados?',
        html: '<p>Cada objeto aninhado vira uma interface própria com nome, em vez de um literal em linha, para que a saída fique legível e os subtipos possam ser reaproveitados. Arrays são tipados pelos elementos: um array de números vira <code>number[]</code>, um array de objetos vira <code>Item[]</code> com <code>Item</code> declarado à parte, e um array com elementos de tipos diferentes vira uma união. Um array vazio não pode ser deduzido e fica como <code>unknown[]</code>, que é a resposta honesta: <code>any[]</code> desligaria a checagem sem avisar.</p>'
      },
      {
        h2: 'Como ele decide que um campo é opcional?',
        html: '<p>Comparando os objetos que estão na mesma posição. Se você colar um array de registros e uma chave aparecer só em alguns, ela recebe <code>?</code>. A partir de um único objeto nada pode ser deduzido como opcional, porque toda chave presente está presente. É o principal motivo para colar uma lista e não um registro só: as diferenças do seu exemplo são a única pista sobre quais campos a API realmente garante.</p>'
      },
      {
        h2: 'Quais os limites dos tipos gerados?',
        html: '<p>Tipos TypeScript somem na compilação, então uma interface gerada é uma afirmação sobre os dados, não uma checagem. Se a API mudar, seu código continua compilando e falha em execução. A lacuna mais comum são os nulls: um campo que é <code>null</code> no exemplo vira tipo <code>null</code>, e um que nunca é null no exemplo é tratado como não nulo mesmo que a API diga outra coisa. Para tudo que chega pela rede, gere também um <a href="/pt/tools/json-to-zod">schema Zod</a> e deduza o tipo dele, para que validação e tipo não se separem.</p>'
      }
    ]
  },

  'json-to-code': {
    architectureSummary:
      'Gera no navegador, a partir do JSON analisado, estruturas idiomáticas e fortemente tipadas: structs Go exportadas com tags json, structs Rust com #[derive(Serialize, Deserialize)] e Option<T>, e classes BaseModel do Pydantic com type hints para Python. Seus dados não saem da sua máquina.',
    useCases: [
      'Fazer unmarshal da resposta de uma API externa em um serviço Go',
      'Desserializar uma configuração ou payload com Serde em um programa Rust',
      'Validar o corpo de uma requisição em uma rota FastAPI com Pydantic',
      'Levar os tipos de um cliente TypeScript para um backend em outra linguagem',
      'Gerar tipos de fixtures para testes de integração com uma API externa'
    ],
    sections: [
      {
        h2: 'Como as chaves JSON são adaptadas a cada linguagem?',
        html: '<p>Os nomes são convertidos e a chave original fica guardada em um atributo. A chave JSON <code>created_at</code> vira, em Go, o campo exportado CreatedAt com a tag <code>json:"created_at"</code>; em Rust, <code>created_at</code> com <code>#[serde(rename = "created_at")]</code> quando necessário; e em Python, simplesmente <code>created_at</code>. Isso importa porque o Go só serializa campos exportados (com inicial maiúscula): uma struct sem tags gera <code>CreatedAt</code> sem avisar e deixa de bater com a API.</p>'
      },
      {
        h2: 'Como null é tratado em cada linguagem?',
        html: '<p>Cada linguagem expressa “pode não existir” de um jeito, e errar aqui é a causa típica de panics em execução. Go não tem tipo opcional, então um campo que pode ser null precisa de ponteiro (<code>*string</code>) para diferenciar “ausente” de “vazio”; senão, uma string ausente vira <code>""</code> sem avisar. Rust deixa explícito com <code>Option&lt;T&gt;</code>, e o Serde dá erro se faltar um campo que não é opcional. Pydantic usa <code>str | None = None</code>. O gerador marca o que vê; campos que a API pode omitir, mas que estão no seu exemplo, precisam ser ampliados à mão.</p>'
      },
      {
        h2: 'E números e datas?',
        html: '<p>JSON só tem um tipo numérico, então a inferência chuta pelo exemplo: um inteiro vira <code>int64</code>/<code>i64</code>/<code>int</code> e um decimal vira <code>float64</code>/<code>f64</code>/<code>float</code>. Um campo que é inteiro no exemplo mas às vezes decimal em produção vai falhar ao desserializar, então amplie de propósito. Datas chegam como strings ISO 8601 sem marca de tipo: o Go decodifica em <code>time.Time</code>, o Rust precisa do <code>chrono</code> com a feature do Serde e o Pydantic converte a string em <code>datetime</code> automaticamente.</p>'
      }
    ]
  },

  schema: {
    architectureSummary:
      'Percorre recursivamente o JSON de exemplo no navegador e gera um schema com $schema Draft-07: type, arrays required, items para os arrays e anotações examples opcionais. Seus dados de exemplo da API não saem da sua máquina.',
    useCases: [
      'Publicar um contrato para um endpoint de API que hoje não tem nenhum',
      'Validar arquivos de configuração no CI antes de um deploy lê-los',
      'Adicionar validação do corpo das requisições em rotas Express, Fastify ou FastAPI',
      'Ativar autocompletar e erros em linha para um arquivo de configuração no VS Code',
      'Entregar um schema como documentação para um time cliente'
    ],
    sections: [
      {
        h2: 'O que dá e o que não dá para deduzir?',
        html: '<p>A inferência enxerga estrutura, não intenção. Ela sabe que <code>status</code> é string, mas não que só <code>active</code> e <code>archived</code> são permitidos: para isso é preciso um <code>enum</code>. Sabe que <code>age</code> é inteiro, mas não que deve ficar entre 0 e 130. Sabe que <code>tags</code> é um array de strings, mas não que não pode ser vazio nem ter repetidos. Use o schema gerado como esqueleto e adicione você as regras de negócio. O acréscimo manual mais valioso costuma ser <code>"additionalProperties": false</code>, que transforma em erro os erros de digitação nas chaves de configuração.</p>'
      },
      {
        h2: 'Como o required é definido?',
        html: '<p>Pela presença no seu exemplo. Com um único objeto, todas as chaves estão presentes e por isso são obrigatórias, o que quase sempre é rígido demais. Com um array de registros, só são obrigatórias as chaves que aparecem em todos, o que geralmente é o certo. É o principal motivo para colar vários registros: é a única pista que o gerador tem sobre o que é opcional, e um <code>required</code> rígido demais vai rejeitar tráfego válido em produção.</p>'
      },
      {
        h2: 'Qual draft usar?',
        html: '<p>Draft-07 se você quer o maior suporte de bibliotecas e ferramentas: a maioria dos validadores, editores e frameworks de API lida com ele sem configuração. O 2020-12 é a especificação atual e a escolha certa para projetos novos, principalmente se você precisa de <code>prefixItems</code> para tuplas ou do mecanismo renovado de <code>$dynamicRef</code>. Em um schema de objeto simples, a diferença prática é pequena; a diferença em o seu validador suportar ou não, não. Confira a biblioteca antes de mudar.</p>'
      }
    ]
  },

  'json-mock-generator': {
    architectureSummary:
      'Gera dados de teste realistas de usuários, produtos, pedidos e pagamentos só com JavaScript no navegador, usando listas de palavras selecionadas, geradores de UUID v4 e faixas limitadas de números e datas ISO. Não inclui dados reais de clientes nem depende de fontes externas.',
    useCases: [
      'Construir listagens, tabelas ou dashboards no frontend antes de o endpoint existir',
      'Encher uma tela com linhas suficientes para ver problemas de paginação e layout',
      'Popular um banco de dados local de desenvolvimento',
      'Criar fixtures para testes unitários e de integração sem tocar em dados de produção',
      'Preparar uma massa de dados de demonstração para prints ou apresentações'
    ],
    sections: [
      {
        h2: 'Por que não escrever as fixtures à mão?',
        html: '<p>Porque fixtures escritas à mão são certinhas demais, e dados certinhos escondem bugs. Três registros chamados “Usuário Teste” nunca vão mostrar que o seu layout quebra com nomes longos, que a ordenação é instável com valores iguais ou que a tabela precisa de paginação. Dados gerados variam em tamanho, ordem e distribuição e trazem esses problemas à tona enquanto você ainda está desenvolvendo. Além disso, acaba a tentação de copiar um registro real, e com ele os dados de um cliente real, para o repositório.</p>'
      },
      {
        h2: 'É seguro commitar dados gerados?',
        html: '<p>Sim, e boa parte da ideia é essa. Todos os valores são sintéticos, então não há dados pessoais para vazar por um repositório público, um log de CI ou um relato de bug. O erro típico é o contrário: anonimizar à mão uma exportação de produção, esquecer um campo e commitar um e-mail real, um problema sério perante a LGPD. Começar com dados gerados elimina esse risco. Mantenha as fixtures pequenas o bastante para revisar e gere de novo quando a estrutura mudar, em vez de editá-las.</p>'
      },
      {
        h2: 'Como gerar mocks com um formato que os modelos não cobrem?',
        html: '<p>Trabalhe de trás para frente a partir do payload real. Gere um <a href="/pt/tools/json-schema-generator">JSON Schema</a> ou um <a href="/pt/tools/json-to-zod">schema Zod</a> a partir de uma resposta real e use isso como definição do formato que você precisa; depois gere registros com o modelo mais parecido e ajuste, ou escreva um exemplo à mão e multiplique. Partir de um schema gerado mantém o mock sincronizado com a API: um mock escrito à mão se desvia assim que um campo é adicionado.</p>'
      }
    ]
  },

  'json-to-zod': {
    architectureSummary:
      'Converte no navegador o JSON analisado em árvores rígidas de z.object(), detecta padrões nas strings e adiciona z.string().email(), .url(), .uuid() e .datetime(). Opcionalmente inclui export type T = z.infer<typeof schema>. Nenhum dado é enviado.',
    useCases: [
      'Validar a resposta de uma API de terceiros na fronteira do fetch em vez de confiar nela',
      'Verificar o corpo das requisições em tRPC, Route Handlers do Next.js ou endpoints Express',
      'Ler e tipar as variáveis de ambiente na inicialização da aplicação',
      'Validar formulários com React Hook Form ou um resolver parecido',
      'Trocar uma interface escrita à mão por um schema que também valida em execução'
    ],
    sections: [
      {
        h2: 'Por que Zod em vez de uma interface TypeScript?',
        html: '<p>Porque uma interface é só uma afirmação em tempo de compilação. Se uma API muda um campo de número para string, seu código continua compilando e falha longe da causa. Um schema Zod valida os dados reais na fronteira e falha na hora, apontando o caminho do campo com problema. E o principal: <code>z.infer</code> deduz o tipo estático a partir do schema, então existe uma única declaração e não dá para atualizar o validador e esquecer o tipo. Se você só precisa do tipo, use o <a href="/pt/tools/typescript-generator">gerador de TypeScript</a>.</p>'
      },
      {
        h2: 'parse ou safeParse?',
        html: '<p><code>parse</code> lança um <code>ZodError</code> quando falha, o que combina com a inicialização da aplicação e com qualquer ponto em que um valor inválido deve parar tudo, como na validação de variáveis de ambiente. <code>safeParse</code> devolve um resultado discriminado (<code>{ success, data | error }</code>) e nunca lança, o que combina melhor com handlers de requisição e wrappers de fetch em que você quer devolver um 400 em vez de cair. Os dois dão os mesmos caminhos de erro por campo; só muda o fluxo de controle.</p>'
      },
      {
        h2: 'O que vale endurecer depois de gerar?',
        html: '<p>A inferência dá tipos, não regras. Troque <code>z.string()</code> por <code>.email()</code>, <code>.uuid()</code> ou <code>.datetime()</code> onde o campo for isso. Adicione <code>.min()</code> e <code>.max()</code> a números e strings. Substitua uma string simples por <code>z.enum([...])</code> quando o conjunto de valores for fechado. Adicione <code>.nullable()</code> onde a API puder mandar <code>null</code>: não é o mesmo que <code>.optional()</code>, que significa que a chave pode faltar, e confundir os dois é o erro mais comum em schemas ajustados à mão.</p>'
      }
    ]
  },

  'json-to-prisma': {
    architectureSummary:
      'Analisa objetos JSON no navegador e gera modelos do schema.prisma: chaves primárias @id, os tipos escalares Int, Float, DateTime e Boolean, campos opcionais (?) e um bloco datasource do PostgreSQL. O desenho interno do seu banco de dados continua confidencial.',
    useCases: [
      'Começar um schema Prisma a partir de uma resposta de API ou exportação JSON existente',
      'Migrar documentos do MongoDB ou do Firestore para o PostgreSQL com Prisma',
      'Rascunhar o modelo de uma nova funcionalidade a partir de um payload de exemplo',
      'Transformar um arquivo de seed JSON em um schema mais um script de seed tipado',
      'Ter um cliente de banco tipado para dados que chegaram em JSON'
    ],
    sections: [
      {
        h2: 'Como os tipos escalares do Prisma são deduzidos?',
        html: '<p>A partir dos valores JSON, com um detalhe: JSON só tem um tipo numérico, então inteiros viram <code>Int</code> e decimais viram <code>Float</code>. É um palpite, e é o campo que mais erra: um valor que no exemplo é <code>100</code> vai rejeitar <code>100.5</code> depois, e de qualquer forma dinheiro deveria ser <code>Decimal</code>, não <code>Float</code>. Strings no formato ISO 8601 viram <code>DateTime</code> e o resto vira <code>String</code>. Revise os campos numéricos antes de migrar.</p>'
      },
      {
        h2: 'E os relacionamentos e objetos aninhados?',
        html: '<p>Os modelos do Prisma são relacionais, então um objeto aninhado é na verdade uma pista de que falta um segundo modelo com um relacionamento. A inferência não consegue decidir, porque não sabe se <code>author</code> é um valor embutido ou uma chave estrangeira, então estruturas aninhadas são geradas como campos <code>Json</code>, suportados pelo PostgreSQL e pelo MySQL. Quando o aninhamento for de fato um relacionamento, separe em um segundo modelo e adicione campos <code>@relation</code> nos dois lados; o Prisma gera o join para você.</p>'
      },
      {
        h2: 'O schema gerado está pronto para migrar?',
        html: '<p>Dá para migrar, mas revise antes, porque o <code>prisma migrate</code> é o que leva o schema para um banco real. A inferência não gera restrições <code>@unique</code>, índices nas chaves estrangeiras, tamanhos explícitos com <code>@db</code> nem regras de cascata. Ela também não conhece a sua estratégia de chave primária: se o certo é <code>@default(autoincrement())</code>, <code>@default(cuid())</code> ou <code>@default(uuid())</code>. Rode a primeira migração em um banco de desenvolvimento, nunca em produção.</p>'
      }
    ]
  },

  'json-to-drizzle': {
    architectureSummary:
      'Converte no navegador payloads JSON em módulos do Drizzle ORM específicos de cada dialeto (drizzle-orm/pg-core, mysql-core ou sqlite-core). Importa exatamente os helpers de coluna necessários, incluindo jsonb/json para metadados aninhados, e adiciona .primaryKey() às colunas de ID. Suas definições de tabelas não chegam a nenhum servidor externo.',
    useCases: [
      'Montar rápido um schema Drizzle a partir de uma API JSON ou exportação existente',
      'Adicionar uma tabela para uma nova funcionalidade a partir de um payload de exemplo',
      'Migrar um projeto de um query builder sem tipos para o Drizzle',
      'Criar uma tabela para guardar os eventos de webhook que você recebe em JSON',
      'Gerar um schema para ambientes edge ou serverless, onde o Drizzle se encaixa bem'
    ],
    sections: [
      {
        h2: 'Por que o dialeto importa?',
        html: '<p>Porque os helpers de coluna do Drizzle são específicos de cada dialeto por design, e misturá-los não compila. PostgreSQL usa <code>pgTable</code> com <code>serial</code>, <code>text</code> e <code>timestamp</code>; MySQL usa <code>mysqlTable</code> com <code>int</code>, <code>varchar</code> (que exige informar o tamanho) e <code>datetime</code>; SQLite usa <code>sqliteTable</code> com <code>integer</code> e <code>text</code>, sem tipos nativos de booleano ou data, que são guardados como inteiros. Escolha o dialeto desde o início em vez de converter a saída depois.</p>'
      },
      {
        h2: 'Como ele se compara ao Prisma?',
        html: '<p>Os dois resolvem o mesmo problema com filosofias opostas. O <a href="/pt/tools/json-to-prisma">Prisma</a> usa uma linguagem de schema própria e um cliente gerado: um modelo declarativo bem limpo e migrações excelentes, em troca de uma etapa de build e um runtime mais pesado. O Drizzle é TypeScript puro com um query builder leve e próximo do SQL: sem geração de código, bundle pequeno para ambientes edge e consultas parecidas com o SQL que produzem. Escolha Drizzle se quer ficar perto do SQL e Prisma se prefere a abstração.</p>'
      },
      {
        h2: 'O que precisa ser adicionado à mão?',
        html: '<p>Tudo o que é relacional e as restrições. A inferência gera colunas, mas não chaves estrangeiras com <code>references()</code>, restrições <code>unique()</code>, índices compostos nem as declarações <code>relations()</code> que fazem as consultas relacionais do Drizzle funcionarem. Ela também não escolhe a sua estratégia de ID entre <code>serial</code>, <code>uuid</code> ou uma chave gerada na aplicação. No MySQL, revise o tamanho de cada <code>varchar</code>: o padrão deduzido raramente é o certo para produção.</p>'
      }
    ]
  },

  'json-to-graphql': {
    architectureSummary:
      'Converte na memória do navegador as estruturas JSON analisadas em definições SDL de GraphQL conformes à especificação. Identificadores viram ID, inteiros viram Int e decimais viram Float, e os objetos aninhados são gerados como tipos próprios, sem que os dados cheguem a nenhum backend.',
    useCases: [
      'Rascunhar um schema GraphQL que envolva um endpoint REST existente',
      'Desenhar os tipos de um novo resolver a partir de uma resposta de exemplo',
      'Migrar uma API REST para GraphQL aos poucos, payload por payload',
      'Criar SDL como contrato compartilhado com o time de frontend',
      'Esboçar os tipos de um servidor GraphQL mock para testes'
    ],
    sections: [
      {
        h2: 'Como os valores JSON correspondem aos escalares do GraphQL?',
        html: '<p>Strings viram <code>String</code>, booleanos viram <code>Boolean</code>, inteiros viram <code>Int</code> e decimais viram <code>Float</code>. Um campo chamado <code>id</code> vira <code>ID</code>, o escalar que o GraphQL reserva para identificadores e serializa como string. Há dois limites que vale conhecer: o <code>Int</code> do GraphQL é um inteiro de 32 bits com sinal, então IDs grandes e timestamps em milissegundos estouram e deveriam ser <code>ID</code> ou um escalar próprio. E não existe tipo de data nativo: strings ISO 8601 continuam como <code>String</code>, a menos que você defina um escalar <code>DateTime</code>.</p>'
      },
      {
        h2: 'Por que a nulidade funciona ao contrário do esperado?',
        html: '<p>No GraphQL, todo campo é anulável por padrão e <code>!</code> o marca como não nulo, justamente o oposto do TypeScript, em que o opcional é indicado de forma explícita. Por isso a inferência começa permissiva, que é a direção segura: um campo anulável sempre pode ser endurecido depois, enquanto tirar um <code>!</code> de um schema publicado quebra todos os clientes que dependiam dele. Adicione <code>!</code> só onde o servidor realmente garante um valor, e lembre que um campo não nulo que falha torna o pai null.</p>'
      },
      {
        h2: 'O que a inferência não entrega?',
        html: '<p>As partes de um schema que são decisões de design, e não estrutura: argumentos e paginação das consultas, interfaces e uniões para dados polimórficos, tipos <code>enum</code> para conjuntos de valores fechados e tipos <code>input</code> para os argumentos das mutations; o GraphQL exige tipos de entrada próprios e não aceita ali tipos de saída. A inferência também não enxerga os relacionamentos entre tipos, que é onde está boa parte do valor de um schema GraphQL.</p>'
      }
    ]
  },

  jsonpath: {
    architectureSummary:
      'Avalia de forma síncrona, na memória do navegador, os seletores JSONPath ($, curinga *, descida recursiva .., fatias de array [início:fim] e filtros de comparação como [?(@.price < 10)]). Nem seus dados nem suas expressões de filtro são enviados a terceiros.',
    useCases: [
      'Encontrar o caminho exato até um valor escondido numa resposta de API',
      'Extrair um único campo de cada elemento de um array grande',
      'Escrever asserções para testes de contrato ou de integração',
      'Configurar um pipeline de logs ou uma regra de monitoramento que seleciona campos JSON',
      'Explorar um payload desconhecido mais rápido do que rolando a tela'
    ],
    sections: [
      {
        h2: 'Quais são os operadores básicos do JSONPath?',
        html: '<p><code>$</code> é a raiz do documento, e toda expressão começa ali. <code>.key</code> ou <code>[\'key\']</code> seleciona um filho; use colchetes quando a chave tiver espaços ou hífens. <code>*</code> corresponde a todos os filhos de um nível. <code>..</code> é a descida recursiva, então <code>$..price</code> encontra qualquer <code>price</code> em qualquer profundidade. <code>[0]</code> indexa um array, <code>[-1]</code> conta a partir do fim e <code>[1:4]</code> pega uma fatia. <code>[?(@.stock &gt; 0)]</code> filtra, e <code>@</code> é o elemento sendo avaliado.</p>'
      },
      {
        h2: 'Como funcionam os filtros?',
        html: '<p>Um filtro mantém os elementos para os quais uma condição é verdadeira, com <code>@</code> como elemento atual: <code>$.products[?(@.price &lt; 20)]</code> devolve os produtos baratos e <code>$.users[?(@.role == \'admin\')].email</code> só os e-mails dos administradores. As condições se combinam com <code>&amp;&amp;</code> e <code>||</code>, e basta citar um campo para testar se ele existe: <code>$.items[?(@.discount)]</code> devolve os itens com desconto. A sintaxe de filtros mais exótica não é suportada igual em todas as implementações, então mantenha as condições simples se a expressão precisar rodar em outro lugar.</p>'
      },
      {
        h2: 'JSONPath, jq ou JMESPath?',
        html: '<p>Eles se sobrepõem, mas não são intercambiáveis. O JSONPath é o mais difundido (aparece no Kubernetes, no Spring, no Postman e em muitos pipelines de logs) e é o melhor para selecionar. O <a href="https://jqlang.github.io/jq/" rel="nofollow">jq</a> é uma linguagem completa de transformação para a linha de comando: consegue reestruturar, agregar e montar documentos novos, coisa que o JSONPath não faz. O JMESPath, usado pela AWS CLI, fica no meio, com uma especificação mais rígida. Use JSONPath se a sua plataforma já o suporta e jq quando precisar transformar, e não só extrair.</p>'
      }
    ]
  },

  viewer: {
    architectureSummary:
      'Monta direto no DOM do navegador uma hierarquia de nós interativa e recolhível, e marca cada valor e cada ramo com uma etiqueta de tipo (string, number, boolean, null, array, object) e o número de filhos. A busca mantém visíveis os caminhos superiores, esmaece o que não corresponde e funciona totalmente local.',
    useCases: [
      'Entender a estrutura de uma resposta de API desconhecida antes de escrever código',
      'Achar um campo específico em um arquivo de configuração grande e muito aninhado',
      'Conferir quantos elementos um array realmente tem',
      'Ler uma entrada de log JSON ou o corpo de um webhook que chegou em uma linha só',
      'Explicar a estrutura de um payload numa revisão ou sessão de depuração'
    ],
    sections: [
      {
        h2: 'Quando uma árvore é melhor que o texto formatado?',
        html: '<p>Quando o aninhamento ou o tamanho passam do ponto em que a identação ajuda. Um documento formatado de 5.000 linhas é legível na teoria, mas não na prática: você nunca vê ao mesmo tempo uma chave de primeiro nível e um valor final, e ao rolar perde o lugar. Recolher ramos mantém juntas na tela as partes que importam. O número de filhos responde perguntas que o texto não responde: se um array tem três ou três mil elementos aparece num relance.</p>'
      },
      {
        h2: 'Qual a diferença da busca para o Ctrl+F?',
        html: '<p>A busca do navegador trabalha sobre o texto exibido, então só encontra resultados em ramos abertos e não dá contexto estrutural. A busca da árvore percorre o documento analisado inteiro, inclusive os ramos recolhidos, e mantém visíveis os nós superiores de cada resultado para você ver o caminho até ele. Em documentos com milhares de nós, a diferença é decisiva: o Ctrl+F acha um texto; a busca da árvore mostra onde ele está.</p>'
      },
      {
        h2: 'O que as etiquetas de tipo mostram?',
        html: '<p>Elas deixam visíveis justamente as diferenças que mais causam bugs, porque no texto formatado os tipos do JSON só se distinguem prestando atenção nas aspas. Com a etiqueta, fica claro que <code>"42"</code> é string e <code>42</code> é número, que <code>null</code> é um valor e não uma chave ausente, e que um array vazio é diferente de um objeto vazio. São exatamente as divergências que quebram um cliente com tipagem forte, e achá-las aqui é mais rápido do que depurar depois uma validação do <a href="/pt/tools/json-to-zod">Zod</a> que falhou.</p>'
      }
    ]
  }
};
