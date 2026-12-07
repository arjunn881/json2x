import type { ToolId, LocalizedToolDeepContent } from './types';

/**
 * Native Korean long-form content for /ko/tools/* pages.
 * Replaces the English "architecture", deep-dive and use-case blocks.
 * Written for Korean search phrasing (JSON 정렬, JSON 변환, 엑셀 한글 깨짐,
 * 타입 자동 생성 등), not translated line by line.
 * architectureSummary, useCases and h2 render as plain text (no HTML).
 */
export const koToolContent: Record<ToolId, LocalizedToolDeepContent> = {
  formatter: {
    architectureSummary:
      '작은 JSON은 브라우저 기본 JSON.parse()로 즉시 정렬하고, 200KB가 넘는 데이터는 파싱과 구문 강조를 전용 Web Worker로 넘겨 화면이 멈추지 않습니다. 키 정렬은 값이나 숫자 정밀도를 바꾸지 않고 결정적으로 수행되며, 입력한 데이터는 네트워크로 전혀 전송되지 않습니다.',
    useCases: [
      'curl, Postman, 브라우저 Network 탭에서 받은 한 줄짜리 API 응답을 읽기 좋게 정리',
      '직접 수정한 설정 파일을 Git에 커밋하기 전에 들여쓰기 통일',
      '린터가 거부한 JSON에서 닫히지 않은 괄호 위치 찾기',
      '파일 간 들여쓰기를 맞춰 diff를 작게 유지',
      '인증 정보가 담긴 Webhook 본문을 외부 사이트에 붙여넣지 않고 확인'
    ],
    sections: [
      {
        h2: 'JSON을 정렬하면 무엇이 바뀌나요?',
        html: '<p>의미 없는 공백만 바뀝니다. 포맷터는 JSON을 메모리상의 값으로 파싱한 뒤 토큰 사이에 줄바꿈과 들여쓰기를 넣어 다시 출력합니다. 키, 값, 순서, 숫자 정밀도는 그대로이므로 어떤 JSON 파서가 봐도 원본과 같은 데이터입니다. 운영 데이터에 실행해도 내용이 바뀔 걱정이 없는 이유입니다.</p>'
      },
      {
        h2: '포맷터가 문법 검사기 역할도 하는 이유',
        html: '<p>정렬하려면 먼저 파싱에 성공해야 하기 때문입니다. 파싱할 수 없는 JSON은 다시 출력할 수 없으므로 모든 포맷터는 사실상 문법 검사기입니다. JSON2X는 파싱에 실패하면 막연한 "invalid JSON" 대신 문제 토큰의 줄 번호와 열 번호를 알려줍니다. 실패 원인의 대부분은 마지막 요소 뒤의 후행 쉼표(trailing comma), 큰따옴표 대신 작은따옴표, 따옴표 없는 키, 문자열 안의 이스케이프되지 않은 줄바꿈 네 가지입니다. 더 자세한 진단은 <a href="/ko/tools/json-validator">JSON 검사기</a>에서 확인하세요.</p>'
      },
      {
        h2: '얼마나 큰 파일까지 처리할 수 있나요?',
        html: '<p>작은 데이터는 메인 스레드에서, 큰 데이터는 Web Worker에서 파싱하고 강조 표시하므로 탭이 멈추지 않습니다. 실제로 수 MB의 JSON도 화면 끊김 없이 정렬됩니다. 업로드가 없으니 속도를 결정하는 것은 회선이 아니라 내 PC의 CPU이고, 20MB 파일도 서버형 포맷터보다 빨리 끝나는 경우가 많습니다.</p>'
      }
    ]
  },

  validator: {
    architectureSummary:
      'RFC 8259 기준의 단일 패스 문법 검사를 브라우저 메모리 안에서만 실행하고, 브라우저 엔진이 돌려주는 바이트 위치 오류를 1부터 시작하는 줄·열 번호로 바꿔 보여줍니다. 입력 중 검증에서도 HTTP 요청이 발생하지 않으므로 API 키나 개인정보가 담긴 운영 데이터도 로컬에서 안전하게 검사할 수 있습니다.',
    useCases: [
      '배포가 읽어 들이기 전에 설정 파일이 정상적으로 파싱되는지 확인',
      'CI 로그의 "Unexpected token"이 몇 번째 줄을 가리키는지 찾기',
      '직접 작성한 테스트 픽스처를 커밋 전에 검사',
      '외부 서비스에서 받은 Webhook 본문이 JSON5가 아닌 올바른 JSON인지 확인',
      '올바른 JSON과 JavaScript 객체 리터럴의 차이 설명'
    ],
    sections: [
      {
        h2: 'JSON이 잘못되는 원인은?',
        html: '<p>RFC 8259 문법은 매우 작고, 실제 오류 대부분은 JavaScript 작성 습관을 그대로 가져온 데서 나옵니다. 배열이나 객체의 마지막 요소 뒤 쉼표는 허용되지 않습니다. 문자열은 반드시 큰따옴표를 써야 하며 <code>\'a\'</code>는 JSON 문자열이 아닙니다. 키에도 따옴표가 필요해서 <code>{name: 1}</code>은 오류, <code>{"name": 1}</code>은 정상입니다. 주석은 쓸 수 없습니다. <code>NaN</code>, <code>Infinity</code>, <code>undefined</code>도 JSON 값이 아닙니다. 문자열 안의 줄바꿈이나 탭 같은 제어 문자는 이스케이프해야 합니다.</p>'
      },
      {
        h2: '문법이 맞으면 데이터도 맞는 걸까요?',
        html: '<p>아닙니다. 이 둘을 혼동하면 실제 장애로 이어집니다. 문법 검사가 알려주는 것은 "파서가 받아들이는가"뿐이고, <code>email</code>이 있는지, <code>age</code>가 문자열이 아닌 숫자인지, <code>status</code>가 허용된 값인지는 알 수 없습니다. 그건 스키마의 역할입니다. 먼저 문법을 검증해 인코딩이나 전송 문제를 배제한 다음, <a href="/ko/tools/json-schema-generator">JSON Schema</a>나 <a href="/ko/tools/json-to-zod">Zod 스키마</a>로 구조를 검사하세요.</p>'
      },
      {
        h2: '오류 메시지보다 위치가 중요한 이유',
        html: '<p>파서 메시지는 모호한 경우가 많아서, 한 줄짜리 JSON에서 "Unexpected token } in JSON at position 4471"이라고 해도 위치를 바로 알기 어렵습니다. 줄과 열 번호가 있으면 문제 지점으로 바로 이동해 입력창에서 고치고 다시 검사할 수 있습니다. 깊게 중첩된 JSON은 먼저 <a href="/ko/tools/json-formatter">정렬</a>해 두면 표시된 줄 번호가 눈으로 보이는 위치와 일치해 편리합니다.</p>'
      }
    ]
  },

  minifier: {
    architectureSummary:
      '입력을 파싱한 뒤 구분 공백이 전혀 없는 최소한의 RFC 8259 표현으로 출력합니다. 문자열 안의 공백, 탭, 줄바꿈은 그대로 유지되므로 의미가 바뀌지 않으며, 압축 전후 바이트 수와 감소율도 브라우저 메모리 안에서만 계산합니다.',
    useCases: [
      'curl 명령이나 셸 스크립트에 붙여넣기 전에 요청 본문을 한 줄로 만들기',
      '브라우저로 배포되는 설정 파일이나 다국어(i18n) 파일 용량 줄이기',
      '환경 변수나 큐 메시지처럼 크기 제한이 있는 곳에 JSON 넣기',
      'API 응답을 튜닝할 때 압축 전후 바이트 수 비교',
      '체크섬이나 캐시 키용으로 한 줄의 정규화된 형태 만들기'
    ],
    sections: [
      {
        h2: 'JSON을 압축해도 데이터가 손실되지 않나요?',
        html: '<p>손실되지 않습니다. 문자열 바깥의 공백은 JSON에서 의미가 없으므로 지워도 파싱 결과는 같습니다. 문자열 <em>안</em>의 공백은 데이터로 그대로 남고, 키 순서도 유지됩니다. 압축한 뒤 다시 <a href="/ko/tools/json-formatter">정렬</a>하면 원본과 같은 내용으로 돌아옵니다. 돌아오지 않는 것은 원래의 들여쓰기 폭뿐입니다.</p>'
      },
      {
        h2: '얼마나 작아지나요?',
        html: '<p>거의 중첩 깊이에 달려 있습니다. 들여쓰기 양이 깊이에 비례해 늘어나기 때문입니다. 짧은 객체가 나열된 평평한 배열은 20% 안팎, 4칸으로 정렬된 깊은 설정 파일은 절반 이하로 줄어드는 경우도 흔합니다. 다만 gzip이나 Brotli로 전송하면 압축이 반복되는 들여쓰기를 잘 처리하므로 실제 전송량 차이는 몇 % 수준입니다. 압축은 크기 제한과 저장을 위해 쓰고, Content-Encoding을 대신하지는 않는 것이 원칙입니다.</p>'
      },
      {
        h2: '운영 API는 압축된 JSON을 반환해야 할까요?',
        html: '<p>시스템 간 통신이라면 그렇습니다. 읽는 사람이 없고, 모든 요청마다 바이트 비용이 들기 때문입니다. 사람이 직접 디버깅하는 엔드포인트는 기본적으로 압축해 반환하고 <code>?pretty=1</code> 같은 쿼리로 정렬본을 주는 팀이 많습니다. 어느 쪽이든 저장소에는 정렬된 파일을 두어 리뷰하기 쉽게 하고, 압축은 빌드 단계에서 하세요. 압축된 파일을 직접 수정하는 것은 피해야 합니다.</p>'
      }
    ]
  },

  diff: {
    architectureSummary:
      '왼쪽(원본)과 오른쪽(변경본) JSON을 각각 메모리 트리로 파싱하고, 객체 키는 순서와 상관없이 비교합니다. 타입도 엄격히 비교해 8080과 "8080", null과 키 없음을 구분하며, 차이는 색으로 구분된 접이식 화면으로 보여줍니다. 외부 서버는 전혀 사용하지 않습니다.',
    useCases: [
      'API 응답의 두 버전 사이에서 하위 호환성을 깨는 변경 찾기',
      '잘 되는 설정과 안 되는 설정에서 어떤 키가 다른지 확인',
      '마이그레이션 스크립트가 내보낸 레코드에서 무엇을 바꿨는지 검토',
      '스냅샷 테스트 픽스처와 실제 출력 비교',
      '스테이징과 운영 환경 설정의 차이 점검'
    ],
    sections: [
      {
        h2: 'JSON 비교와 텍스트 비교의 차이',
        html: '<p><code>git diff</code> 같은 텍스트 비교는 줄 단위로 동작합니다. 들여쓰기를 바꾸거나 키를 재정렬하면 데이터가 같아도 영향을 받은 모든 줄이 "변경"으로 나옵니다. 구조적 비교는 양쪽 JSON을 먼저 파싱하고 같은 키 경로의 값끼리 비교하므로 정렬 방식이나 키 순서 차이는 무시됩니다. 결과는 "2줄 변경"이 아니라 <code>user.address.city</code>가 <code>"Berlin"</code>에서 <code>"Munich"</code>로 바뀌었다는 의미 있는 변경 목록입니다.</p>'
      },
      {
        h2: '배열은 어떻게 비교되나요?',
        html: '<p>JSON 배열은 순서가 있으므로 인덱스로 비교합니다. <code>items[2].price</code>는 상대편의 <code>items[2].price</code>와 비교됩니다. 명세에 맞는 처리지만, 긴 배열 앞에 하나를 추가하면 그 뒤의 모든 인덱스가 변경으로 표시됩니다. 배열이 사실상 순서 없는 레코드 집합이라면 안정적인 키로 먼저 정렬한 뒤 비교하거나 필요한 레코드만 비교하세요.</p>'
      },
      {
        h2: '무엇이 "변경"으로 취급되나요?',
        html: '<p>세 가지입니다. B에는 있고 A에는 없는 키는 "추가", A에는 있고 B에는 없는 키는 "삭제", 양쪽에 있지만 값이 다른 키는 "수정"입니다. <code>"42"</code>가 <code>42</code>가 되는 타입 변화도 수정에 포함됩니다. 타입 변화는 값이 같아 보여도 타입이 있는 클라이언트를 깨뜨리기 쉬우니 특히 주의하세요. 구조를 확인하는 데 그치지 않고 강제하고 싶다면, 올바르다고 보는 버전에서 <a href="/ko/tools/json-schema-generator">JSON Schema</a>를 생성해 두세요.</p>'
      }
    ]
  },

  'json-to-csv': {
    architectureSummary:
      '브라우저 안에서 두 단계로 변환합니다. 1단계에서 중첩 객체를 user.name 같은 점 표기 경로로 펼치고, 행마다 키가 달라도 모든 키의 합집합을 열로 모읍니다. 2단계에서 RFC 4180 따옴표 규칙에 따라 각 셀을 출력하며 셀 안의 큰따옴표와 줄바꿈도 로컬에서 이스케이프합니다.',
    useCases: [
      'API에서 받은 데이터를 엑셀이나 구글 스프레드시트를 쓰는 동료에게 전달',
      'CSV만 받는 BI 도구나 DB 가져오기 기능에 JSON 레코드 넣기',
      'API 응답 데이터로 피벗 테이블 만들기',
      '재무·운영 보고서 첨부용으로 JSON 추출 결과를 CSV로 변환',
      'JSON 형식 로그를 직접 필터링·정렬할 수 있는 형태로 바꾸기'
    ],
    sections: [
      {
        h2: '중첩된 객체는 어떻게 되나요?',
        html: '<p>평탄화(flatten)됩니다. CSV는 행과 열 두 차원뿐이라 중첩 객체는 추가 열이 됩니다. <code>{"user":{"name":"Ada"}}</code>는 <code>user.name</code>이라는 열이 됩니다. 점 표기라서 원래 경로를 복원할 수 있고, <a href="/ko/tools/csv-to-json">CSV → JSON 변환</a>으로 되돌리면 중첩 구조를 다시 만들 수 있습니다. 행 안에 중첩된 배열은 열로 표현하기 어려워 한 셀에 JSON 문자열로 들어갑니다.</p>'
      },
      {
        h2: '객체마다 키가 다르면?',
        html: '<p>헤더 행은 첫 번째 객체의 키가 아니라 모든 객체 키의 합집합입니다. 어떤 열이 없는 레코드는 그 칸이 비어 있을 뿐입니다. 선택 필드가 많은 실제 API 데이터에서 중요한 점으로, 첫 행만 보는 변환기는 열을 조용히 빠뜨립니다. 어떤 레코드에 어떤 필드가 빠졌는지 변환 전에 보고 싶다면 <a href="/ko/tools/json-tree-viewer">JSON 뷰어</a>로 먼저 열어 보세요.</p>'
      },
      {
        h2: '엑셀에서 한글이 깨지지 않게 열 수 있나요?',
        html: '<p>출력은 RFC 4180을 따릅니다. 쉼표, 큰따옴표, 줄바꿈이 들어간 필드는 큰따옴표로 감싸고 내부 따옴표는 두 번 써서 표현합니다. 인코딩은 UTF-8입니다. 엑셀에서는 두 가지를 알아두세요. 일부 엑셀은 UTF-8을 인식하려면 BOM이 필요해서, 더블클릭으로 열면 한글이 깨질 수 있습니다. 이때는 "데이터" → "텍스트/CSV에서"로 가져오면서 UTF-8을 선택하면 정상적으로 보입니다. 또 엑셀은 날짜나 긴 숫자처럼 보이는 값을 자동으로 바꾸므로 <code>00123</code> 같은 ID는 텍스트로 가져오는 것이 안전합니다.</p>'
      }
    ]
  },

  'csv-to-json': {
    architectureSummary:
      'RFC 4180을 따르는 상태 기반 토크나이저로 파싱하므로, 단순한 줄 나누기로는 깨지는 셀 안의 줄바꿈과 이스케이프된 큰따옴표도 정확히 처리합니다. 쉼표, 세미콜론, 탭, 파이프 구분자를 자동 감지하고 숫자·불리언·null도 브라우저에서 변환하며, 고객 데이터가 담긴 스프레드시트도 외부로 전송되지 않습니다.',
    useCases: [
      '담당자가 보낸 스프레드시트를 시드 파일이나 테스트 픽스처로 만들기',
      'JSON 배열을 받는 API에 일괄 등록할 데이터 준비',
      '분석 도구나 CRM에서 내보낸 데이터를 JavaScript 앱에서 불러오기',
      'DB의 CSV 내보내기를 NoSQL용 문서로 변환',
      '열이 많은 CSV를 레코드 하나씩 JSON으로 보며 내용 파악'
    ],
    sections: [
      {
        h2: '타입 자동 판별은 어떻게 동작하나요?',
        html: '<p>CSV에는 타입이 없어 모든 필드가 문자열입니다. 그래서 값을 하나씩 검사해, 숫자로 해석되면 JSON 숫자로, <code>true</code>와 <code>false</code>는 불리언으로, 빈 필드는 설정에 따라 <code>null</code>이나 빈 문자열로 바꿉니다. 나머지는 문자열로 둡니다. 주의할 것은 우편번호나 앞자리 0이 붙은 주문번호처럼 숫자로만 된 ID입니다. 숫자가 되면 앞의 0이 사라지므로, 0이 의미 있는 열은 문자열로 유지하세요.</p>'
      },
      {
        h2: '따옴표와 셀 안의 쉼표도 처리되나요?',
        html: '<p>처리됩니다. 구분자로 단순히 자르지 않고 RFC 4180 따옴표 규칙을 구현했습니다. <code>"Smith, Ada"</code>는 하나의 값으로, 따옴표 안의 <code>""</code>는 큰따옴표 하나로, 따옴표 안의 줄바꿈은 행의 끝으로 처리되지 않습니다. 엑셀과 구글 스프레드시트가 내보내는 CSV도 이 규칙을 따르기 때문에 단순 분할로는 열이 조용히 어긋나는 것입니다.</p>'
      },
      {
        h2: 'CSV에서 중첩 객체를 복원할 수 있나요?',
        html: '<p>헤더가 <code>user.name</code>, <code>user.email</code>처럼 점 표기라면 경로 구조를 복원할 수 있습니다. 그래서 <a href="/ko/tools/json-to-csv">JSON → CSV 변환</a>과 함께 쓰면 중첩 객체도 왕복 변환에서 손실되지 않습니다. 평평한 헤더에서는 평평한 객체가 만들어지며, 시드 파일이라면 보통 그것으로 충분합니다. JSON으로 바꾼 뒤 <a href="/ko/tools/typescript-generator">TypeScript 인터페이스</a>를 생성하면 스프레드시트에서 온 데이터에도 타입 검사를 적용할 수 있습니다.</p>'
      }
    ]
  },

  'json-to-yaml': {
    architectureSummary:
      'YAML 1.2 형식 출력을 브라우저에서 결정적으로 수행하며, "NO"나 "yes"가 불리언으로 바뀌는 YAML 1.1의 함정(이른바 노르웨이 문제)을 피하기 위해 예약어는 명시적으로 따옴표 처리합니다. JSON → YAML과 YAML → JSON 양방향을 지원하고, Kubernetes 매니페스트나 Secret도 외부 서버로 보내지 않습니다.',
    useCases: [
      'JSON 설정을 Kubernetes 매니페스트나 Helm values 파일로 변환',
      'docker-compose나 CI 설정을 JSON과 YAML 사이에서 옮기기',
      '긴 JSON 설정을 YAML로 바꿔 주석으로 설명 남기기',
      '도구가 JSON으로 출력한 OpenAPI 문서를 읽기 쉽게 만들기',
      'JSON만 읽는 프로그램을 위해 YAML 설정을 JSON으로 되돌리기'
    ],
    sections: [
      {
        h2: '설정 파일에 YAML을 선호하는 이유',
        html: '<p>이유는 세 가지이고 모두 기계가 아닌 사람을 위한 것입니다. YAML은 주석을 쓸 수 있어 값의 이유를 남길 수 있습니다. JSON에서 가장 많이 요청되지만 앞으로도 생기지 않을 기능입니다. 괄호 대신 들여쓰기로 구조를 표현해 긴 파일에서도 괄호 짝 실수가 줄고, 키를 추가해도 이전 줄의 쉼표를 고칠 필요가 없어 Git diff도 깔끔합니다. 또 <code>|</code>를 쓰면 여러 줄 문자열을 그대로 적을 수 있어 스크립트나 인증서를 넣을 때 편합니다.</p>'
      },
      {
        h2: '변환에서 문제가 생기기 쉬운 부분',
        html: '<p>YAML 문법이 더 느슨하므로 주의할 곳은 YAML → JSON 방향과 변환 후의 직접 수정입니다. YAML 1.1 파서는 따옴표 없는 <code>yes</code>, <code>no</code>, <code>on</code>, <code>off</code>를 불리언으로 읽습니다. 국가 코드 <code>NO</code>가 <code>false</code>가 되는 유명한 버그입니다. <code>1.10</code> 같은 버전 문자열은 숫자 1.1이 되어 끝의 0이 사라집니다. 들여쓰기에 탭은 쓸 수 없습니다. 타입이 중요한 값에 따옴표를 붙여 두면 왕복 변환에서도 내용이 유지됩니다.</p>'
      },
      {
        h2: '변환하면 정보가 손실되나요?',
        html: '<p>JSON → YAML에서는 손실되지 않습니다. YAML은 JSON이 표현하는 모든 것을 표현할 수 있기 때문입니다. YAML → JSON에서는 주석이 사라집니다. JSON에는 주석을 둘 곳이 없기 때문입니다. 앵커와 별칭은 값의 복제로 펼쳐지고, 한 스트림 안의 여러 문서나 명시적 타입 태그처럼 JSON에 대응하는 것이 없는 기능도 남지 않습니다. YAML을 원본으로 관리하고 JSON은 생성물로 다루는 것이 안전합니다.</p>'
      }
    ]
  },

  'json-to-xml': {
    architectureSummary:
      'JSON 객체를 올바른 형식(well-formed)의 XML 1.0 문서로 변환합니다. 최상위가 배열이면 <root> 루트 요소로 자동 감싸고 &, < 같은 문자는 엔티티로 이스케이프합니다. XML → JSON 역변환도 브라우저 표준 DOMParser로 처리하며 데이터는 외부로 전송되지 않습니다.',
    useCases: [
      'JSON 기반 서비스에서 SOAP이나 레거시 기업 시스템 엔드포인트 호출',
      'JSON 데이터로 RSS나 사이트맵 조각 생성',
      '금융·의료·공공 분야의 XML 연계 파일 만들기',
      'XML API 응답을 프런트엔드에서 바로 쓸 수 있는 JSON으로 변환',
      '중첩 구조를 읽기 쉽게 XML 설정 파일을 JSON으로 확인'
    ],
    sections: [
      {
        h2: '루트 요소가 필요한 이유',
        html: '<p>두 데이터 모델이 다르기 때문입니다. JSON은 최상위가 배열, 문자열, 숫자여도 되지만, 올바른 XML 문서는 모든 것을 감싸는 루트 요소가 정확히 하나 있어야 합니다. 그래서 <code>[1,2,3]</code>은 감싸는 요소 없이는 XML이 될 수 없고, 루트 이름을 설정할 수 있게 했습니다. 반대로 XML → JSON에서는 이 감싸는 요소가 보통 버려지므로, 왕복하려면 루트 이름을 다시 지정해야 합니다.</p>'
      },
      {
        h2: '배열은 어떻게 표현되나요?',
        html: '<p>같은 이름의 형제 요소가 반복됩니다. <code>{"item":[1,2]}</code>는 <code>&lt;item&gt;1&lt;/item&gt;&lt;item&gt;2&lt;/item&gt;</code>가 됩니다. XML에는 배열 문법이 없기 때문입니다. 일반적인 표현이지만 역방향에서는 모호함이 남습니다. <code>&lt;item&gt;</code>이 하나뿐이면 단일 값인지 요소 하나짜리 배열인지 구분할 수 없습니다. 후속 처리에 배열이 필요하다면 변환 후 명시적으로 배열로 맞추세요.</p>'
      },
      {
        h2: '속성과 타입은 어떻게 처리되나요?',
        html: '<p>JSON에는 속성 개념이 없어서 키는 기본적으로 자식 요소가 됩니다. 지정한 키만 속성으로 만들 수도 있습니다. 또 하나 손실되는 것은 타입입니다. XML 텍스트에는 타입이 없어 숫자 <code>42</code>, 불리언 <code>true</code>, 문자열 <code>"42"</code>와 <code>"true"</code>가 모두 똑같이 출력되고, 되돌릴 때는 추론에 의존하게 됩니다. 타입을 유지해야 한다면 XSD를 함께 쓰거나, JSON을 원본으로 두고 XML은 전송용 형식으로 다루세요.</p>'
      }
    ]
  },

  'json-to-toml': {
    architectureSummary:
      'TOML v1.0.0 범위 규칙에 따라 스칼라 키와 값을 먼저 출력한 뒤 중첩된 [section] 헤더를 출력하므로, 하위 속성이 바깥 테이블에 섞이지 않습니다. 모든 처리가 브라우저 탭 안에서 이루어져 Cargo.toml, pyproject.toml, Wrangler 설정도 외부로 전송되지 않습니다.',
    useCases: [
      'JSON으로 가진 설정을 Rust의 Cargo.toml에 추가',
      'Poetry, Hatch, Ruff용으로 Python 프로젝트 정보를 pyproject.toml로 옮기기',
      '기존 JSON으로 Hugo, Netlify, Zola 설정 파일 만들기',
      '주석을 쓸 수 있도록 JSON 설정을 TOML로 이전',
      '개발자가 아닌 사람도 안전하게 고칠 수 있는 형식으로 설정 정리'
    ],
    sections: [
      {
        h2: '중첩 객체는 테이블이 됩니다',
        html: '<p>중첩의 각 단계는 점으로 구분된 테이블 헤더가 됩니다. <code>{"tool":{"ruff":{"line-length":100}}}</code>는 <code>[tool.ruff]</code>와 <code>line-length = 100</code>으로 변환됩니다. 객체 배열은 이중 대괄호 형식이 되어 <code>{"bin":[{"name":"a"},{"name":"b"}]}</code>는 두 개의 <code>[[bin]]</code> 블록이 됩니다. TOML이 설정 파일에는 읽기 좋고 대량 데이터에는 맞지 않는 이유입니다. 이름 붙은 소수의 섹션에 맞게 설계되었습니다.</p>'
      },
      {
        h2: 'TOML과 JSON의 차이',
        html: '<p>TOML은 스칼라 타입이 풍부해서 날짜, 시간, 오프셋이 있는 날짜시간을 기본으로 다루고, 정수와 부동소수점도 별개의 타입입니다. 주석도 쓸 수 있습니다. 반면 엄격한 면도 있어서 같은 테이블을 두 번 정의할 수 없으므로, 느슨한 JSON 파서라면 조용히 덮어쓸 중복 키도 오류가 됩니다. 또 순서에 의미가 없어 도구가 파일을 다시 쓸 때 섹션 순서가 바뀔 수 있습니다.</p>'
      },
      {
        h2: '깔끔하게 변환되지 않는 것',
        html: '<p>두 가지입니다. <code>null</code>은 TOML로 표현할 수 없어 키 자체를 생략하는 것이 관례입니다. 명시적인 null에 의미가 있는 JSON이라면 그 구분이 사라집니다. 또 최상위가 배열인 JSON은 TOML 문서가 될 수 없습니다. TOML 문서는 항상 테이블이므로 먼저 이름 있는 키로 감싸야 합니다. 깊은 중첩이나 형태가 제각각인 구조도 변환은 되지만 헤더투성이 출력이 나옵니다. 그럴 때는 <a href="/ko/tools/json-to-yaml">YAML</a>이 더 적합합니다.</p>'
      }
    ]
  },

  'json-to-sql': {
    architectureSummary:
      'JSON 배열의 모든 행을 검사해 열 타입을 안전한 쪽으로 넓히고(INTEGER, NUMERIC, BOOLEAN, ISO 형식 TIMESTAMP, TEXT/VARCHAR), INSERT INTO 문 안의 문자열은 작은따옴표를 두 번 써서 이스케이프합니다. 처리는 브라우저 메모리 안에서만 이루어집니다.',
    useCases: [
      'API에서 내보낸 데이터를 PostgreSQL에 넣어 분석',
      'JSON 픽스처로 개발·테스트 DB에 초기 데이터 넣기',
      '샘플 데이터로 CREATE TABLE 초안 만들기',
      'NoSQL 문서를 관계형 DB로 이전',
      '동료가 JSON으로 보낸 데이터를 다시 실행할 수 있는 SQL 스크립트로 만들기'
    ],
    sections: [
      {
        h2: '열 타입은 어떻게 추론되나요?',
        html: '<p>첫 행만이 아니라 모든 행을 검사합니다. 항상 정수면 <code>INTEGER</code>, 소수가 있으면 숫자 타입, 불리언은 <code>BOOLEAN</code>(MySQL에서는 <code>TINYINT(1)</code>), ISO 8601 형식 문자열은 <code>TIMESTAMP</code>가 되고 나머지는 <code>TEXT</code>나 <code>VARCHAR</code>입니다. 어떤 행에서는 숫자, 다른 행에서는 문자열인 키는 텍스트 타입으로 넓힙니다. INSERT 시 데이터를 거부하지 않는 유일한 선택이기 때문입니다.</p>'
      },
      {
        h2: '중첩 객체와 배열은 어떻게 되나요?',
        html: '<p>스칼라 열 타입이 없으므로 한 열에 JSON 텍스트로 저장됩니다. PostgreSQL이라면 그 열을 <code>jsonb</code>로 바꾸면 중첩 데이터에 인덱스와 연산자를 쓸 수 있습니다. MySQL 5.7 이상과 SQLite에도 비슷한 JSON 기능이 있습니다. 중첩 배열이 사실은 관계라면 외래 키를 가진 별도 테이블로 만드는 것이 정답이고, 이 경우 <a href="/ko/tools/json-to-prisma">Prisma</a>나 <a href="/ko/tools/json-to-drizzle">Drizzle</a> 출력이 더 잘 표현합니다.</p>'
      },
      {
        h2: '생성된 SQL을 그대로 실행해도 되나요?',
        html: '<p>문자열 리터럴은 이스케이프되므로 붙여넣은 데이터가 SQL 인젝션의 원인이 되지는 않습니다. 하지만 DDL은 초안으로 다루세요. 추론된 타입에는 길이 제한, <code>NOT NULL</code> 제약, 인덱스가 없고, 기본 키도 명백한 <code>id</code> 외에는 붙지 않습니다. 1,000행 샘플에서 <code>INTEGER</code>로 추론된 열이 운영에서는 <code>BIGINT</code>가 필요할 수도 있습니다. 내용을 검토하고 먼저 테스트용 DB에서 실행하세요.</p>'
      }
    ]
  },

  'json-converter': {
    architectureSummary:
      '입력한 JSON을 한 번만 파싱해 공통 타입 그래프를 만들고, 거기서 TypeScript, Zod, Mongoose, SQL, JSON Schema(Draft-07), OpenAPI 3.0, Mock 데이터까지 7가지 출력을 브라우저에서 한 번에 생성합니다. 출력 형식을 바꿔도 민감한 데이터를 다시 전송하지 않습니다.',
    useCases: [
      '샘플 응답 하나로 타입 있는 API 클라이언트 만들기 시작',
      '같은 데이터에 대해 타입 정의와 런타임 검증을 한 번에 준비',
      '문서 없는 엔드포인트에서 OpenAPI 스키마 초안 작성',
      '같은 데이터를 JSON Schema, Zod, SQL DDL로 표현했을 때의 차이 비교',
      '실제 응답과 같은 모양의 Mock 데이터를 테스트용으로 생성'
    ],
    sections: [
      {
        h2: '어떤 출력을 어디에 쓰면 되나요?',
        html: '<p>각각 답하는 질문이 다릅니다. <strong>TypeScript</strong>는 컴파일 타임 안전성과 에디터 자동완성을 주지만 런타임에는 사라집니다. <strong>Zod</strong>는 경계에서 데이터를 검사하고 같은 선언에서 TypeScript 타입도 얻을 수 있어, 네트워크를 거치는 데이터의 기본 선택입니다. <strong>JSON Schema</strong>는 언어에 독립적인 공유용 계약, <strong>OpenAPI</strong>는 그것을 API 문서에 넣은 것, <strong>Mongoose</strong>와 <strong>SQL</strong>은 저장용 모델, <strong>Mock 데이터</strong>는 테스트용입니다.</p>'
      },
      {
        h2: '샘플 하나로 한 추론을 얼마나 믿을 수 있나요?',
        html: '<p>첫 초안으로는 훌륭하지만 최종본은 아닙니다. 샘플 하나로는 무엇이 달라질 수 있는지 알 수 없기 때문입니다. 예시에서 <code>null</code>인 필드는 타입을 알 수 없습니다. 예시에 없는 필드는 출력에도 없습니다. 요소가 하나뿐인 배열은 실제로 여러 타입이 섞여 있어도 같은 타입으로 보입니다. 숫자 문자열은 API가 가끔 숫자를 보내더라도 문자열로 보입니다. 가장 현실적이고 복잡한 레코드를 붙여넣고, API가 느슨한 부분은 생성된 타입을 직접 넓혀 주세요.</p>'
      },
      {
        h2: '직접 작성하지 않고 생성하는 이유',
        html: '<p>옮겨 적는 과정에서 버그가 생기기 때문입니다. 키가 40개인 응답을 손으로 인터페이스에 옮기면 오타, 잘못된 선택(?) 표시, 조용히 <code>any</code>가 된 필드가 거의 반드시 생깁니다. 게다가 타입이 실제 데이터와 달라도 컴파일러는 알아채지 못합니다. 실제 데이터에서 생성하면 타입이 구조적으로 데이터와 일치합니다. 출력은 검토해야 할 출발점으로 다루고, 읽지 않고 커밋하지 마세요.</p>'
      }
    ]
  },

  'json-to-ts': {
    architectureSummary:
      '파싱한 JSON 객체를 브라우저 메모리에서 깊이 우선으로 탐색해 중첩 객체를 PascalCase 이름의 interface 또는 type 선언으로 의존 순서대로 분리합니다. 모양이 제각각인 배열에서 선택 키(?)를 추론하고 예약어 키의 따옴표를 유지하며, 외부 서버는 전혀 사용하지 않습니다.',
    useCases: [
      '타입 정의를 제공하지 않는 외부 API에 타입 붙이기',
      '예시가 하나뿐인 Webhook 페이로드의 타입 정의 준비',
      '기존 코드의 any를 실제 데이터에서 만든 타입으로 교체',
      '테스트용 JSON 픽스처로 props 타입 생성',
      '사내 API 응답 타입을 저장소에 두어 문서처럼 활용'
    ],
    sections: [
      {
        h2: '중첩 객체와 배열의 타입',
        html: '<p>중첩 객체는 인라인 타입 리터럴이 아니라 각각 이름 있는 interface가 되므로 출력이 읽기 쉽고 하위 타입도 재사용할 수 있습니다. 배열은 요소로 타입을 정합니다. 숫자 배열은 <code>number[]</code>, 객체 배열은 별도로 선언한 <code>Item</code>을 써서 <code>Item[]</code>, 요소 타입이 섞인 배열은 유니언 타입이 됩니다. 빈 배열은 추론할 수 없어 <code>unknown[]</code>이 됩니다. <code>any[]</code>로 하면 타입 검사가 조용히 꺼지므로 이것이 정직한 답입니다.</p>'
      },
      {
        h2: '선택 속성(?)은 어떻게 판단하나요?',
        html: '<p>같은 위치에 있는 객체끼리 비교해 판단합니다. 레코드 배열을 붙여넣었을 때 일부 레코드에만 있는 키에는 <code>?</code>가 붙습니다. 객체 하나만으로는 모든 키가 존재하므로 선택으로 판단할 수 없습니다. 한 건이 아니라 여러 건을 붙여넣어야 하는 가장 큰 이유로, 샘플의 차이가 API가 실제로 보장하는 필드를 알 수 있는 유일한 단서입니다.</p>'
      },
      {
        h2: '생성된 타입의 한계',
        html: '<p>TypeScript 타입은 컴파일 시 사라지므로 생성된 interface는 데이터에 대한 "주장"일 뿐 검증이 아닙니다. API가 바뀌어도 코드는 컴파일되고 런타임에 실패합니다. 흔한 빈틈은 null입니다. 샘플에서 <code>null</code>인 필드는 <code>null</code> 타입이 되고, 샘플에서 한 번도 null이 아닌 필드는 API가 null을 보내더라도 null 불가가 됩니다. 네트워크를 거치는 데이터라면 <a href="/ko/tools/json-to-zod">Zod 스키마</a>도 생성해 거기서 타입을 얻으면 검사와 타입이 어긋나지 않습니다.</p>'
      }
    ]
  },

  'json-to-code': {
    architectureSummary:
      '파싱한 JSON으로 각 언어 관례에 맞는 타입 있는 구조체를 브라우저 메모리에서 생성합니다. Go는 json 태그가 붙은 공개 구조체, Rust는 #[derive(Serialize, Deserialize)]와 Option<T>, Python은 타입 힌트가 있는 Pydantic BaseModel을 출력하며 데이터는 외부로 나가지 않습니다.',
    useCases: [
      'Go 서비스에서 외부 API 응답을 Unmarshal',
      'Rust 바이너리에서 Serde로 설정이나 페이로드 역직렬화',
      'FastAPI 라우트에서 들어온 요청 본문을 Pydantic으로 검증',
      'TypeScript 클라이언트 타입을 다른 언어 백엔드로 이식',
      '외부 API 통합 테스트용 픽스처 타입 생성'
    ],
    sections: [
      {
        h2: 'JSON 키와 언어별 명명 규칙',
        html: '<p>이름은 각 언어 규칙으로 변환되고 원래 키는 속성으로 남습니다. JSON 키 <code>created_at</code>은 Go에서는 공개 필드 CreatedAt과 태그 <code>json:"created_at"</code>로, Rust에서는 필요하면 <code>#[serde(rename = "created_at")]</code>가 붙은 <code>created_at</code>으로, Python에서는 그대로 <code>created_at</code>이 됩니다. Go는 공개된(대문자로 시작하는) 필드만 직렬화하므로 태그가 없으면 출력이 <code>CreatedAt</code>이 되어 API와 맞지 않게 됩니다.</p>'
      },
      {
        h2: '언어별 null 처리',
        html: '<p>"값이 없을 수 있음"을 표현하는 방식이 언어마다 달라서, 여기서 실수하면 런타임 panic의 원인이 됩니다. Go에는 선택 타입이 없으므로 null이 될 수 있는 필드는 <code>*string</code> 같은 포인터로 해야 빠진 문자열이 조용히 <code>""</code>가 되지 않습니다. Rust는 <code>Option&lt;T&gt;</code>로 명시하고, Option이 아닌 필드가 빠지면 Serde가 오류를 냅니다. Pydantic은 <code>str | None = None</code>입니다. 생성기는 샘플에서 보이는 것만 표시하므로, API가 생략할 수 있지만 샘플에는 있던 필드는 직접 넓혀야 합니다.</p>'
      },
      {
        h2: '숫자와 날짜 처리',
        html: '<p>JSON의 숫자 타입은 하나뿐이라 샘플로 추측합니다. 정수면 <code>int64</code>/<code>i64</code>/<code>int</code>, 소수면 <code>float64</code>/<code>f64</code>/<code>float</code>입니다. 예시에서는 정수지만 운영에서 가끔 소수가 되는 필드는 역직렬화에 실패하므로 의도적으로 타입을 넓히세요. 날짜는 타입 정보 없는 ISO 8601 문자열로 옵니다. Go는 <code>time.Time</code>으로 디코딩할 수 있고, Rust는 serde 기능이 켜진 <code>chrono</code>가 필요하며, Pydantic은 문자열을 자동으로 <code>datetime</code>으로 변환합니다.</p>'
      }
    ]
  },

  schema: {
    architectureSummary:
      '샘플 JSON을 브라우저에서 재귀적으로 탐색해 Draft-07 $schema를 가진 스키마를 생성합니다. type, required 배열, 배열의 items, 선택적인 examples 주석을 도출하며 샘플 API 데이터가 내 PC 밖으로 나가지 않습니다.',
    useCases: [
      '계약(스키마)이 없는 API 엔드포인트에 명세 만들기',
      '배포가 읽기 전에 CI에서 설정 파일 검증',
      'Express, Fastify, FastAPI 라우트에 요청 본문 검증 추가',
      'VS Code에서 설정 파일 자동완성과 오류 표시 활성화',
      '클라이언트 팀에 문서로 스키마 전달'
    ],
    sections: [
      {
        h2: '추론할 수 있는 것과 없는 것',
        html: '<p>추론으로 알 수 있는 것은 구조이지 의도가 아닙니다. <code>status</code>가 문자열인 건 알아도 허용 값이 <code>active</code>와 <code>archived</code>뿐이라는 건 모르므로 <code>enum</code>이 필요합니다. <code>age</code>가 정수인 건 알아도 0~130 범위라는 건 모릅니다. <code>tags</code>가 문자열 배열인 건 알아도 비어 있지 않고 중복이 없어야 한다는 건 모릅니다. 생성된 스키마를 뼈대로 삼고 업무 규칙은 직접 추가하세요. 가장 효과적인 수작업 추가는 대개 <code>"additionalProperties": false</code>로, 설정 키 오타를 오류로 잡아낼 수 있게 됩니다.</p>'
      },
      {
        h2: 'required는 어떻게 정해지나요?',
        html: '<p>샘플 안에서 나타나는 빈도로 정해집니다. 객체 하나라면 모든 키가 있으므로 전부 필수가 되고, 대개 너무 엄격합니다. 레코드 배열이라면 모든 레코드에 있는 키만 필수가 되며, 보통 이것이 맞습니다. 여러 건을 붙여넣어야 하는 가장 큰 이유가 여기에 있습니다. 선택 여부를 판단할 단서는 그것뿐이고, 지나치게 엄격한 <code>required</code>는 운영의 정상 데이터까지 거부합니다.</p>'
      },
      {
        h2: '어떤 드래프트를 써야 하나요?',
        html: '<p>라이브러리와 도구 지원을 중시한다면 Draft-07입니다. 대부분의 검증기, 에디터, API 프레임워크가 설정 없이 다룹니다. 2020-12는 현행 명세로, 신규 개발, 특히 튜플 검증용 <code>prefixItems</code>나 새로워진 <code>$dynamicRef</code>가 필요할 때 적합합니다. 단순한 객체 스키마라면 실질적 차이는 작지만, 쓰는 검증기가 지원하는지의 차이는 크므로 바꾸기 전에 라이브러리를 확인하세요.</p>'
      }
    ]
  },

  'json-mock-generator': {
    architectureSummary:
      '사용자, 상품, 주문, 결제 같은 현실적인 더미 데이터를 준비된 사전, UUID v4 생성, 범위가 있는 숫자와 ISO 형식 날짜를 이용해 브라우저 JavaScript만으로 생성합니다. 실제 고객 개인정보는 전혀 들어가지 않으며 외부 데이터에도 의존하지 않습니다.',
    useCases: [
      '백엔드 API가 나오기 전에 프런트엔드 목록, 테이블, 대시보드 만들기',
      '페이지네이션과 레이아웃 깨짐이 드러날 만큼 화면 채우기',
      '개발용 로컬 DB에 초기 데이터 넣기',
      '운영 데이터를 건드리지 않고 단위·통합 테스트용 픽스처 만들기',
      '스크린샷이나 데모용 샘플 데이터 준비'
    ],
    sections: [
      {
        h2: '픽스처를 직접 작성하지 않는 이유',
        html: '<p>직접 쓴 픽스처는 비현실적으로 깔끔하고, 그 깔끔함이 버그를 숨기기 때문입니다. "테스트 사용자"라는 이름의 레코드 세 건으로는 긴 이름에서 레이아웃이 깨지는 것도, 같은 값에서 정렬이 불안정한 것도, 테이블에 페이지네이션이 필요한 것도 발견할 수 없습니다. 생성된 데이터는 길이, 순서, 분포가 다양해서 개발 중에 이런 문제가 드러납니다. 실제 레코드, 즉 실제 고객 정보를 저장소에 복사하고 싶은 유혹도 사라집니다.</p>'
      },
      {
        h2: '생성된 데이터는 커밋해도 안전한가요?',
        html: '<p>안전합니다. 그것이 큰 목적이기도 합니다. 모든 값이 가상이라 공개 저장소, CI 로그, 버그 리포트로 개인정보가 새어 나갈 일이 없습니다. 흔한 실수는 그 반대로, 운영 데이터를 손으로 익명화하다 필드 하나를 놓쳐 실제 이메일 주소를 커밋하는 것입니다. 생성 데이터에서 시작하면 이 위험이 없어집니다. 픽스처는 리뷰할 수 있는 크기로 유지하고, 구조가 바뀌면 손으로 고치지 말고 다시 생성하세요.</p>'
      },
      {
        h2: '프리셋에 없는 모양의 Mock 만들기',
        html: '<p>실제 데이터에서 거꾸로 접근합니다. 실제 응답으로 <a href="/ko/tools/json-schema-generator">JSON Schema</a>나 <a href="/ko/tools/json-to-zod">Zod 스키마</a>를 생성해 필요한 모양의 정의로 삼고, 가까운 프리셋으로 생성한 레코드를 그 모양으로 다듬거나 한 건만 직접 써서 복제합니다. 생성된 스키마를 기준으로 삼는 이유는 API와 동기화를 유지할 수 있기 때문입니다. 직접 쓴 Mock은 필드가 추가되는 순간부터 조용히 어긋납니다.</p>'
      }
    ]
  },

  'json-to-zod': {
    architectureSummary:
      '파싱한 JSON을 브라우저에서 엄격한 z.object() 트리로 변환하고, 문자열 값을 패턴으로 판별해 z.string().email(), .url(), .uuid(), .datetime()을 붙입니다. export type T = z.infer<typeof schema>도 출력할 수 있으며 데이터는 업로드되지 않습니다.',
    useCases: [
      '외부 API 응답을 믿지 않고 fetch 경계에서 검증',
      'tRPC, Next.js Route Handler, Express에서 요청 본문 검사',
      '앱 시작 시 환경 변수를 파싱하고 타입 지정',
      'React Hook Form 같은 리졸버로 폼 입력 검증',
      '직접 쓴 interface를 런타임에도 검사하는 스키마로 교체'
    ],
    sections: [
      {
        h2: 'TypeScript interface 대신 Zod를 쓰는 이유',
        html: '<p>interface는 컴파일 타임의 주장에 불과하기 때문입니다. API가 어떤 필드를 숫자에서 문자열로 바꿔도 코드는 컴파일되고, 원인과 멀리 떨어진 곳에서 실패합니다. Zod 스키마는 경계에서 실제 데이터를 검사하고 문제 필드의 경로와 함께 바로 실패합니다. 게다가 <code>z.infer</code>로 스키마에서 정적 타입을 얻을 수 있어 선언은 하나면 되고, 검증기를 고치고 타입을 잊는 일도 없습니다. 타입만 필요하다면 <a href="/ko/tools/typescript-generator">TypeScript 인터페이스 생성기</a>를 쓰세요.</p>'
      },
      {
        h2: 'parse와 safeParse 구분해서 쓰기',
        html: '<p><code>parse</code>는 실패하면 <code>ZodError</code>를 던집니다. 환경 변수 검증처럼 잘못된 값이면 전체를 멈춰야 하는 앱 시작 단계 등에 적합합니다. <code>safeParse</code>는 예외를 던지지 않고 <code>{ success, data | error }</code> 형태의 판별 가능한 결과를 돌려줍니다. 서버를 멈추지 않고 400을 반환하고 싶은 요청 핸들러나 fetch 래퍼에는 이쪽이 맞습니다. 둘 다 필드 단위 오류 경로를 주고, 다른 것은 제어 흐름뿐입니다.</p>'
      },
      {
        h2: '생성 후 엄격하게 다듬을 부분',
        html: '<p>추론으로 얻는 것은 타입이지 규칙이 아닙니다. 이메일, UUID, 날짜시간 필드는 <code>z.string()</code>을 <code>.email()</code>, <code>.uuid()</code>, <code>.datetime()</code>으로 바꿉니다. 숫자와 문자열에는 <code>.min()</code>, <code>.max()</code>를 붙입니다. 가능한 값이 정해진 문자열은 <code>z.enum([...])</code>으로 바꿉니다. API가 <code>null</code>을 보낼 수 있는 필드에는 <code>.nullable()</code>을 붙입니다. 이것은 "키가 없을 수 있음"을 뜻하는 <code>.optional()</code>과 다르며, 둘을 혼동하는 것이 직접 다듬은 스키마에서 가장 흔한 버그입니다.</p>'
      }
    ]
  },

  'json-to-prisma': {
    architectureSummary:
      '브라우저에서 JSON 객체를 분석해 schema.prisma 모델을 생성합니다. @id 기본 키, Int, Float, DateTime, Boolean 스칼라 타입, 선택(?) 필드, PostgreSQL datasource 블록을 자동으로 판별하며 사내 DB 설계를 외부로 내보내지 않습니다.',
    useCases: [
      '기존 API 응답이나 JSON 내보내기로 Prisma 스키마 만들기 시작',
      'MongoDB나 Firestore 문서를 Prisma로 PostgreSQL에 이전',
      '새 기능의 모델을 샘플 데이터로 초안 작성',
      'JSON 시드 파일을 스키마와 타입 있는 시드 스크립트로 변환',
      'JSON으로 받은 데이터에 타입 있는 DB 클라이언트 준비'
    ],
    sections: [
      {
        h2: 'Prisma 스칼라 타입은 어떻게 추론되나요?',
        html: '<p>JSON 값으로 추론하지만 주의할 점이 하나 있습니다. JSON의 숫자 타입은 하나뿐이라 정수는 <code>Int</code>, 소수는 <code>Float</code>가 됩니다. 이것은 추측이고 가장 틀리기 쉬운 부분입니다. 샘플에서 우연히 <code>100</code>이었던 금액은 나중에 <code>100.5</code>를 거부합니다. 애초에 금액은 <code>Float</code>보다 <code>Decimal</code>로 표현해야 합니다. ISO 8601 형식 문자열은 <code>DateTime</code>, 나머지는 <code>String</code>이 됩니다. 마이그레이션 전에 숫자 필드를 확인하세요.</p>'
      },
      {
        h2: '관계와 중첩 객체',
        html: '<p>Prisma 모델은 관계형이므로 중첩 객체는 "별도 모델과 관계가 필요할 수 있다"는 신호입니다. <code>author</code>가 내장된 값인지 외래 키인지는 추론으로 알 수 없어서, 중첩 구조는 PostgreSQL과 MySQL이 모두 지원하는 <code>Json</code> 타입 필드로 출력됩니다. 정말 관계라면 별도 모델로 나누고 양쪽에 대응하는 <code>@relation</code> 필드를 추가하세요. 조인은 Prisma가 만들어 줍니다.</p>'
      },
      {
        h2: '생성된 스키마로 바로 마이그레이션해도 되나요?',
        html: '<p>마이그레이션 자체는 되지만 먼저 검토하세요. <code>prisma migrate</code>는 스키마를 실제 DB에 반영하는 수단이기 때문입니다. 추론으로는 <code>@unique</code> 제약, 외래 키 인덱스, 명시적인 <code>@db</code> 길이 지정, cascade 규칙이 생성되지 않습니다. 기본 키 전략, 즉 <code>@default(autoincrement())</code>, <code>@default(cuid())</code>, <code>@default(uuid())</code> 중 무엇이 맞는지도 알 수 없습니다. 첫 마이그레이션은 운영이 아닌 개발용 DB에서 실행하세요.</p>'
      }
    ]
  },

  'json-to-drizzle': {
    architectureSummary:
      'JSON 데이터를 dialect별 Drizzle ORM 모듈(drizzle-orm/pg-core, mysql-core, sqlite-core)로 브라우저에서 변환합니다. 중첩 메타데이터용 jsonb/json을 포함해 필요한 컬럼 함수를 정확히 import하고 ID 열에는 .primaryKey()를 붙이며, 테이블 설계가 외부 서버로 전송되지 않습니다.',
    useCases: [
      '기존 JSON API나 내보내기로 Drizzle 스키마를 빠르게 준비',
      '새 기능용 테이블을 샘플 데이터로 추가',
      '타입 없는 쿼리 빌더에서 Drizzle로 프로젝트 이전',
      'JSON으로 받는 Webhook 이벤트를 저장할 테이블 만들기',
      'Drizzle이 잘 맞는 엣지·서버리스 환경용 스키마 만들기'
    ],
    sections: [
      {
        h2: 'dialect 선택이 중요한 이유',
        html: '<p>Drizzle의 컬럼 함수는 설계상 dialect마다 다르고, 섞으면 컴파일되지 않기 때문입니다. PostgreSQL은 <code>pgTable</code>과 <code>serial</code>, <code>text</code>, <code>timestamp</code>, MySQL은 <code>mysqlTable</code>과 <code>int</code>, 길이 지정이 필수인 <code>varchar</code>, <code>datetime</code>, SQLite는 <code>sqliteTable</code>과 <code>integer</code>, <code>text</code>를 씁니다. SQLite에는 네이티브 불리언이나 날짜 타입이 없어 정수로 저장됩니다. 출력을 나중에 변환하지 말고 처음부터 dialect를 고르세요.</p>'
      },
      {
        h2: 'Prisma와의 차이',
        html: '<p>같은 문제를 정반대의 철학으로 풉니다. <a href="/ko/tools/json-to-prisma">Prisma</a>는 자체 스키마 언어와 생성된 클라이언트를 써서 깔끔한 선언적 모델과 뛰어난 마이그레이션을 제공하는 대신 빌드 단계와 무거운 런타임이 필요합니다. Drizzle은 SQL에 가까운 얇은 쿼리 빌더를 가진 순수 TypeScript라 코드 생성이 필요 없고, 번들이 작아 엣지 환경에 맞으며, 쿼리가 변환될 SQL과 거의 같은 모양입니다. SQL 가까이에 있고 싶다면 Drizzle, 추상화가 필요하다면 Prisma를 고르세요.</p>'
      },
      {
        h2: '직접 추가해야 하는 것',
        html: '<p>관계에 관한 모든 것과 제약 조건입니다. 추론은 컬럼을 출력하지만 <code>references()</code> 외래 키, <code>unique()</code> 제약, 복합 인덱스, 그리고 Drizzle 관계형 쿼리에 필요한 <code>relations()</code> 선언은 출력하지 않습니다. ID 전략(<code>serial</code>, <code>uuid</code>, 앱에서 생성하는 키)도 고를 수 없습니다. MySQL에서는 모든 <code>varchar</code> 길이를 확인하세요. 추론된 기본값이 운영에 맞는 경우는 드뭅니다.</p>'
      }
    ]
  },

  'json-to-graphql': {
    architectureSummary:
      '파싱한 JSON 구조를 명세에 맞는 GraphQL SDL 정의로 브라우저 메모리에서 변환합니다. 식별자는 ID, 정수는 Int, 소수는 Float로 매핑하고 중첩 객체는 별도 타입으로 출력하며, 백엔드로 데이터가 전송되지 않습니다.',
    useCases: [
      '기존 REST API를 감싸는 GraphQL 스키마 초안 작성',
      '샘플 응답으로 새 리졸버용 타입 설계',
      'REST API를 데이터 단위로 조금씩 GraphQL로 이전',
      '프런트엔드 팀과 공유할 계약으로 SDL 작성',
      '테스트용 Mock GraphQL 서버의 타입 준비'
    ],
    sections: [
      {
        h2: 'JSON 값과 GraphQL 스칼라 타입의 대응',
        html: '<p>문자열은 <code>String</code>, 불리언은 <code>Boolean</code>, 정수는 <code>Int</code>, 소수는 <code>Float</code>가 됩니다. <code>id</code>라는 이름의 필드는 GraphQL이 식별자용으로 예약하고 문자열로 직렬화하는 <code>ID</code>가 됩니다. 알아둘 제한이 두 가지 있습니다. GraphQL의 <code>Int</code>는 부호 있는 32비트 정수라서 큰 ID나 밀리초 타임스탬프는 넘칩니다. 이런 값은 <code>ID</code>나 커스텀 스칼라로 해야 합니다. 또 날짜 타입이 기본으로 없어서 <code>DateTime</code> 커스텀 스칼라를 정의하지 않으면 ISO 8601 문자열은 <code>String</code>이 됩니다.</p>'
      },
      {
        h2: 'null 허용이 직관과 반대인 이유',
        html: '<p>GraphQL에서는 모든 필드가 기본적으로 null 허용이고 <code>!</code>를 붙여야 null 불가가 됩니다. 선택을 명시하는 TypeScript와 반대입니다. 그래서 추론은 느슨한 쪽에서 시작합니다. 이것이 안전한 방향인데, null 허용 필드는 나중에 엄격하게 바꿀 수 있지만 공개된 스키마에서 <code>!</code>를 빼는 것은 그에 의존하는 모든 클라이언트에 하위 호환성을 깨는 변경이기 때문입니다. <code>!</code>는 서버가 정말로 값을 보장하는 곳에만 붙이세요. null 불가 필드에서 오류가 나면 부모까지 null이 된다는 점도 주의하세요.</p>'
      },
      {
        h2: '추론으로 정해지지 않는 것',
        html: '<p>모양이 아니라 설계 판단에 해당하는 부분입니다. 쿼리 인자와 페이지네이션, 다형적 데이터를 위한 인터페이스와 유니언, 가능한 값이 정해진 <code>enum</code> 타입, 그리고 뮤테이션 인자용 <code>input</code> 타입은 API 설계에 맞춰 정해야 합니다. GraphQL은 인자에 출력용 타입을 쓸 수 없고 별도의 입력 타입이 필요합니다. 타입 간 관계도 추론으로는 보이지 않는데, 사실 GraphQL 스키마의 가치 대부분은 거기에 있습니다.</p>'
      }
    ]
  },

  jsonpath: {
    architectureSummary:
      'JSONPath 선택자($, 와일드카드 *, 재귀 하강 .., 배열 슬라이스 [start:end], 비교 필터 [?(@.price < 10)])를 브라우저 메모리 안에서 동기적으로 평가합니다. 사내 데이터도 쿼리 조건식도 외부로 전송되지 않습니다.',
    useCases: [
      'API 응답 깊숙이 있는 값까지의 정확한 경로 찾기',
      '큰 배열의 모든 요소에서 필드 하나만 추출',
      '계약 테스트나 통합 테스트의 assertion 작성',
      'JSON 필드를 고르는 로그 파이프라인이나 모니터링 규칙 설정',
      '스크롤보다 빠르게 낯선 데이터의 구조 탐색'
    ],
    sections: [
      {
        h2: 'JSONPath 기본 연산자',
        html: '<p><code>$</code>는 문서의 루트이며 모든 식은 여기서 시작합니다. <code>.key</code> 또는 <code>[\'key\']</code>로 자식을 선택하고, 키에 공백이나 하이픈이 있으면 대괄호 표기를 씁니다. <code>*</code>는 그 단계의 모든 자식과 일치합니다. <code>..</code>는 재귀 하강이라 <code>$..price</code>는 어느 깊이에 있든 모든 <code>price</code>를 찾습니다. <code>[0]</code>은 배열 인덱스, <code>[-1]</code>은 끝에서부터, <code>[1:4]</code>는 슬라이스입니다. <code>[?(@.stock &gt; 0)]</code>은 필터이며 <code>@</code>는 검사 중인 요소를 가리킵니다.</p>'
      },
      {
        h2: '필터 식 작성법',
        html: '<p>필터는 조건이 참인 요소만 남깁니다. <code>@</code>는 현재 요소입니다. <code>$.products[?(@.price &lt; 20)]</code>은 저렴한 상품을, <code>$.users[?(@.role == \'admin\')].email</code>은 관리자 이메일만 반환합니다. 조건은 <code>&amp;&amp;</code>와 <code>||</code>로 조합할 수 있고, 필드 이름만 쓰면 존재 여부 검사가 됩니다. <code>$.items[?(@.discount)]</code>는 할인이 있는 상품과 일치합니다. 복잡한 필터 문법은 구현마다 지원이 다르므로, 다른 환경에서도 실행할 식은 조건을 단순하게 유지하세요.</p>'
      },
      {
        h2: 'JSONPath, jq, JMESPath 중 무엇을 쓸까',
        html: '<p>겹치는 부분이 있지만 서로 대체할 수는 없습니다. JSONPath는 가장 널리 내장되어 Kubernetes, Spring, Postman, 많은 로그 파이프라인에서 쓰이며 값 선택에 강합니다. <a href="https://jqlang.github.io/jq/" rel="nofollow">jq</a>는 커맨드라인용 본격 변환 언어로, JSONPath가 못 하는 재구성, 집계, 새 문서 생성을 할 수 있습니다. AWS CLI가 쓰는 JMESPath는 더 엄격한 명세를 가진 중간 형태입니다. 쓰는 플랫폼이 JSONPath를 지원하면 JSONPath를, 추출이 아니라 변환이 필요하면 jq를 고르세요.</p>'
      }
    ]
  },

  viewer: {
    architectureSummary:
      '접을 수 있는 노드 계층을 브라우저 DOM에 직접 만들고, 모든 값과 가지에 타입 배지(string, number, boolean, null, array, object)와 자식 개수를 표시합니다. 검색은 상위 경로를 유지한 채 일치하지 않는 노드를 흐리게 표시하며 모두 로컬에서 동작합니다.',
    useCases: [
      '코드를 쓰기 전에 낯선 API 응답의 구조 파악',
      '크고 깊게 중첩된 설정 파일에서 필드 하나 찾기',
      '배열에 실제로 요소가 몇 개 있는지 확인',
      '한 줄로 온 JSON 로그나 Webhook 본문 읽기',
      '리뷰나 디버깅 중에 데이터 구조를 상대에게 설명'
    ],
    sections: [
      {
        h2: '정렬된 텍스트보다 트리가 나은 경우',
        html: '<p>중첩이나 크기가 들여쓰기로 따라가기 어려운 수준을 넘을 때입니다. 5,000줄로 정렬된 JSON은 이론상 읽을 수 있어도 실제로는 읽기 어렵습니다. 최상위 키와 말단 값을 한 화면에 동시에 볼 수 없고, 스크롤하면 위치를 잃습니다. 가지를 접으면 필요한 부분만 나란히 볼 수 있습니다. 자식 개수도 표시되므로 배열이 3개인지 3,000개인지 스크롤 없이 한눈에 알 수 있습니다.</p>'
      },
      {
        h2: 'Ctrl+F와의 차이',
        html: '<p>브라우저 검색은 화면에 보이는 텍스트가 대상이라 펼쳐진 가지 안에서만 찾고, 구조상 위치도 알려주지 않습니다. 트리 검색은 접힌 가지까지 포함해 파싱된 문서 전체를 대상으로 하고, 일치한 노드의 상위 경로를 계속 보여주므로 그곳에 이르는 경로를 알 수 있습니다. 노드가 수천 개인 문서에서는 결정적인 차이입니다. Ctrl+F는 문자열을 찾고, 트리 검색은 그 문자열이 어디에 있는지를 찾습니다.</p>'
      },
      {
        h2: '타입 배지로 알 수 있는 것',
        html: '<p>버그를 가장 많이 만드는 구분을 눈에 보이게 해 줍니다. 정렬된 텍스트에서는 따옴표를 자세히 보지 않는 한 JSON 타입을 알기 어렵습니다. 배지가 있으면 <code>"42"</code>는 문자열이고 <code>42</code>는 숫자라는 것, <code>null</code>은 키가 없는 게 아니라 값이라는 것, 빈 배열과 빈 객체는 다르다는 것을 한눈에 알 수 있습니다. 바로 타입 있는 클라이언트를 깨뜨리는 불일치들이며, 여기서 찾는 편이 나중에 <a href="/ko/tools/json-to-zod">Zod</a> 검증 오류를 디버깅하는 것보다 빠릅니다.</p>'
      }
    ]
  }
};
