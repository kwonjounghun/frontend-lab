import type { Chapter } from "./types";

export const securityChapter: Chapter = {
  "slug": "security",
  "number": 2,
  "title": "브라우저 보안과 인증 경계",
  "description": "쿠키가 언제 전송되는지, 브라우저가 무엇을 막는지, 서버가 무엇을 확인해야 하는지 구분해요.",
  "priority": "핵심 개념",
  "lessons": [
    {
      "slug": "origin-and-site",
      "number": "2.1",
      "title": "출처와 사이트",
      "scenario": "화면은 localhost:3000, API는 localhost:4000에서 실행 중이에요. 같은 컴퓨터인데도 왜 브라우저가 서로 다른 출처로 볼까요?",
      "summary": "출처는 프로토콜·호스트·포트를 모두 비교하고, 사이트는 포트를 구분하지 않아요.",
      "goal": "두 URL이 같은 출처인지, 같은 사이트인지 각각 판단할 수 있어요.",
      "prerequisites": [],
      "duration": 20,
      "objectives": [
        "두 URL의 동일 출처 여부 판단하기",
        "같은 사이트의 다른 출처 구분하기",
        "localhost의 포트별 출처 확인하기"
      ],
      "sections": [
        {
          "title": "출처는 프로토콜·호스트·포트로 비교해요",
          "paragraphs": [
            "http://localhost:3000과 http://localhost:4000은 포트가 달라요. 같은 컴퓨터에서 실행해도 브라우저에는 서로 다른 출처예요.",
            "출처(Origin)는 일반적인 HTTP URL의 프로토콜·호스트·포트 조합이에요. 프로토콜은 http나 https, 호스트는 localhost나 example.com, 포트는 3000 같은 번호를 말해요.",
            "https://app.example.com과 https://api.example.com은 호스트가 달라요. 같은 회사가 운영하거나 같은 IP 주소를 써도 다른 출처예요."
          ],
          "codeLabel": "실행 예제 · 브라우저 Console에서 네 쌍의 출처 비교하기",
          "code": "(() => {\n  const pairs = [\n    ['기본 포트·경로', 'https://app.example.com/a',\n      'https://app.example.com:443/b'],\n    ['서브도메인', 'https://app.example.com',\n      'https://api.example.com'],\n    ['localhost 포트', 'http://localhost:3000',\n      'http://localhost:4000'],\n    ['localhost 호스트', 'http://localhost:3000',\n      'http://127.0.0.1:3000'],\n  ];\n\n  console.table(pairs.map(([pair, left, right]) => ({\n    pair,\n    leftOrigin: new URL(left).origin,\n    rightOrigin: new URL(right).origin,\n    sameOrigin: new URL(left).origin === new URL(right).origin,\n  })));\n})();",
          "codeResult": "sameOrigin은 true, false, false, false 순서예요. 첫 행의 두 origin은 모두 https://app.example.com으로 같아요. URL.origin은 사이트의 동일 여부까지 판정하지 않아요."
        },
        {
          "title": "출처와 사이트는 비교 기준이 달라요",
          "paragraphs": [
            "사이트(Site)는 프로토콜과 등록 가능한 도메인으로 판단해요. 프로토콜을 포함해 비교하는 방식을 schemeful site라고 해요. localhost처럼 등록 가능한 도메인이 없으면 호스트 자체를 사용해요.",
            "등록 가능한 도메인은 example.com처럼 등록 주체가 소유할 수 있는 도메인이에요. example.co.kr도 있으므로 주소의 마지막 두 조각만 떼어 판단하면 안 돼요.",
            "app.example.com과 api.example.com은 프로토콜이 같으면 같은 사이트예요. 하지만 다른 출처이므로 쿠키의 SameSite 규칙과 스크립트의 응답 접근 규칙은 다르게 적용될 수 있어요."
          ],
          "table": {
            "caption": "일반적인 HTTP URL의 출처와 사이트 비교 기준",
            "headers": [
              "주소의 부분",
              "같은 출처(Origin)",
              "같은 사이트(Site)"
            ],
            "rows": [
              [
                "프로토콜",
                "같아야 해요. http와 https는 달라요.",
                "같아야 해요. http와 https는 달라요."
              ],
              [
                "호스트",
                "정확히 같아야 해요.",
                "등록 가능한 도메인을 비교해요. 없으면 호스트 자체를 써요."
              ],
              [
                "포트",
                "같아야 해요. https의 기본 포트 443은 생략할 수 있어요.",
                "비교하지 않아요."
              ],
              [
                "경로·쿼리·해시",
                "비교하지 않아요.",
                "비교하지 않아요."
              ]
            ]
          }
        },
        {
          "title": "localhost와 로컬 파일에도 경계가 있어요",
          "paragraphs": [
            "localhost:3000의 화면에서 localhost:4000의 응답을 읽으려면 교차 출처 접근 조건을 맞춰야 해요. CORS(Cross-Origin Resource Sharing)는 다른 출처에 응답 읽기를 허용하는 규칙이에요. 서버의 CORS 설정이나 요청을 대신 전달하는 개발 프록시를 확인하는 이유예요.",
            "localhost와 127.0.0.1도 다른 호스트예요. 같은 컴퓨터를 가리켜도 같은 출처가 되지는 않아요. 로컬 환경의 일부 보안 예외가 출처 경계까지 없애지는 않아요.",
            "file://로 연 HTML은 다른 파일과 같은 출처인지 비교할 수 없는 불투명 출처로 다뤄질 수 있어요. 로컬 파일을 직접 여는 대신 HTTP 개발 서버에서 비교하면 기준을 확인하기 쉬워요."
          ]
        }
      ],
      "exercise": {
        "title": "네 쌍의 URL 비교하기",
        "prompt": "실행 전에 코드에 있는 네 쌍의 sameOrigin 결과를 예상해 보세요. 출처는 Console 결과로 확인하고, 사이트는 비교표의 기준을 적용해 판단해요.",
        "steps": [
          "기본 포트·경로, 서브도메인, localhost 포트, localhost 호스트의 네 행에 대해 같은 출처인지 적어요.",
          "「출처는 프로토콜·호스트·포트로 비교해요」의 코드 전체를 Console에서 실행해요. 표의 sameOrigin 열을 예상과 비교해요.",
          "같은 네 행에 대해 같은 사이트인지 적어요. 사이트 비교에는 포트를 쓰지 않는다는 점을 적용해요.",
          "해설을 펼쳐 두 판정을 비교해요. 출처와 사이트 결과가 다른 행에서는 그 이유를 한 문장으로 적어요."
        ],
        "answer": [
          "첫 쌍은 출처와 사이트가 모두 같아요. 콘솔의 origin 값도 같게 나와요. 경로가 다르고 기본 포트 443이 표시되어 있어도 출처는 바뀌지 않아요.",
          "두 번째와 세 번째 쌍은 사이트가 같고 출처가 달라요. 네 번째 쌍은 호스트가 달라 출처와 사이트가 모두 달라요.",
          "콘솔의 URL.origin 값으로는 출처만 확인할 수 있어요. 사이트는 프로토콜과 등록 가능한 도메인 기준을 따로 적용해 판단해요."
        ],
        "kind": "console",
        "preparation": [
          "이 학습 페이지를 Chrome 또는 Edge에서 열어요. 예제에 있는 도메인이나 로컬 서버를 실행할 필요는 없어요.",
          "개발자 도구의 Console을 열어요. 본문의 코드는 URL 문자열만 비교하며 네트워크 요청은 보내지 않아요."
        ],
        "expected": "콘솔의 sameOrigin이 위에서부터 true, false, false, false로 나와요. 같은 네 쌍의 사이트 여부도 따로 적고 해설과 비교하면 완료예요."
      },
      "checks": [
        {
          "question": "같은 사이트의 API라면 CORS 없이 응답을 읽을 수 있나요?",
          "answer": "출처도 같은지 확인해야 해요. 서브도메인이나 포트가 다르면 같은 사이트라도 다른 출처예요. 그 응답을 읽으려면 CORS 조건을 맞춰야 할 수 있어요."
        },
        {
          "question": "https://example.com/path와 https://example.com:443/other는 같은 출처인가요?",
          "answer": "같은 출처예요. 프로토콜·호스트·실효 포트가 모두 같아요. 경로는 출처 비교에 포함하지 않아요."
        }
      ],
      "sources": [
        {
          "title": "WHATWG HTML — Origins and sites",
          "url": "https://html.spec.whatwg.org/multipage/browsers.html#origin"
        },
        {
          "title": "MDN — Same-origin policy",
          "url": "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy"
        }
      ]
    },
    {
      "slug": "same-origin-and-cors",
      "number": "2.2",
      "title": "동일 출처 정책과 CORS",
      "scenario": "브라우저에는 CORS 오류가 떴는데 서버에는 처리 성공 로그가 남았어요. 요청이 실패한 걸까요, 응답을 읽지 못한 걸까요?",
      "summary": "CORS 오류가 나도 서버는 요청을 이미 처리했을 수 있어요.",
      "goal": "요청 기록을 보고 전송 실패와 브라우저의 응답 읽기 실패를 구분할 수 있어요.",
      "prerequisites": [
        {
          "id": "security/origin-and-site",
          "reason": "페이지와 API가 교차 출처인지 먼저 판단해야 해요."
        }
      ],
      "duration": 25,
      "objectives": [
        "요청 전송과 응답 읽기 구분하기",
        "서버 CORS 헤더와 fetch의 credentials 설정 연결하기",
        "브라우저와 API 테스트 도구의 결과 차이 설명하기"
      ],
      "sections": [
        {
          "title": "브라우저가 응답 접근을 제한해요",
          "paragraphs": [
            "다른 출처의 API가 응답을 보냈어도 페이지의 JavaScript가 그 내용을 읽을 수 있다고 보장되지는 않아요. 브라우저는 페이지가 다른 출처의 데이터에 접근하는 범위를 제한해요. 이 규칙이 동일 출처 정책이에요.",
            "CORS(Cross-Origin Resource Sharing)는 서버가 특정 출처에 응답 읽기를 허용하는 HTTP 규칙이에요. 교차 출처 fetch에서는 브라우저가 서버의 응답 헤더를 검사해요.",
            "동일 출처 정책이 모든 교차 출처 전송을 막지는 않아요. 링크 이동·폼 전송·이미지 삽입처럼 허용되는 상호작용도 있어요.",
            "서버 간 요청이나 curl 같은 API 테스트 도구는 브라우저 페이지의 동일 출처 정책을 적용하지 않아요. 같은 API라도 도구에서는 성공하고 브라우저에서는 CORS 오류가 날 수 있어요."
          ]
        },
        {
          "title": "요청 전송과 응답 읽기는 달라요",
          "paragraphs": [
            "사전 검사 없이 보낼 수 있는 요청은 서버가 처리한 뒤 응답 읽기만 막힐 수 있어요. 서버 로그에 본 요청이 남았다면 이 경우인지 확인해 보세요.",
            "일부 요청은 브라우저가 OPTIONS 요청으로 먼저 허용 여부를 확인해요. 이 사전 검사를 프리플라이트라고 해요. 프리플라이트가 실패하면 본 요청은 보내지 않아요.",
            "mode: \"no-cors\"로 바꿔도 응답을 읽을 수 있게 되지는 않아요. 요청 형태가 제한되고 응답은 opaque, 즉 JavaScript에 상태·헤더·본문이 공개되지 않는 응답이 돼요.",
            "브라우저 Network 기록과 서버 로그를 함께 보면 전송 실패와 읽기 실패를 구분할 수 있어요. 읽기 실패를 작업 취소로 판단해 바로 재시도하면 중복 작업이 생길 수 있어요."
          ]
        },
        {
          "title": "쿠키 인증 응답을 읽는 조건을 확인해요",
          "paragraphs": [
            "fetch의 credentials는 쿠키 같은 인증 정보를 요청에 포함할지 정하는 설정이에요. 기본값 same-origin은 같은 출처에만 포함해요. 교차 출처 요청에는 include를 지정해야 해요.",
            "include를 지정해도 쿠키가 항상 전송되지는 않아요. 쿠키의 Domain·Path·Secure·SameSite 조건과 브라우저의 쿠키 정책도 맞아야 해요. 각 속성은 2.4절에서 확인해요.",
            "credentials가 include인 요청의 응답을 읽으려면 서버가 정확한 허용 출처와 Access-Control-Allow-Credentials: true를 반환해야 해요. 허용 출처에 *를 쓸 수는 없어요.",
            "서버는 신뢰하는 출처 목록을 확인한 뒤 응답 헤더를 정해요. 출처마다 허용 헤더가 달라진다면 Vary: Origin도 고려해요. 공유 캐시가 다른 출처에 대한 응답을 재사용하는 혼동을 줄일 수 있어요."
          ],
          "codeLabel": "읽는 예제 · 가상 fetch 설정과 서버 응답 헤더",
          "code": "// 설정을 읽는 예시예요. api.example.com 서버는 제공하지 않아요.\n// 페이지 출처: https://app.example.com\nconst response = await fetch('https://api.example.com/profile', {\n  credentials: 'include',\n});\nif (!response.ok) throw new Error('HTTP ' + response.status);\nconst profile = await response.json();\n\n// API 응답 헤더\n// Access-Control-Allow-Origin: https://app.example.com\n// Access-Control-Allow-Credentials: true\n// Vary: Origin",
          "codeResult": "credentials: include와 서버의 정확한 허용 출처·자격 증명 허용 헤더가 한 쌍이에요. 이 예시는 실행하지 않아요. 쿠키의 전송 조건은 별도로 충족해야 해요."
        }
      ],
      "exercise": {
        "title": "두 요청 기록에서 막힌 단계 찾기",
        "prompt": "A: 추가 헤더 없는 GET이 서버에서 처리됐고 200 응답에 Access-Control-Allow-Origin이 없어요. B: JSON POST를 위한 OPTIONS가 403으로 거부됐어요. B의 본 POST는 아직 전송 전이에요.",
        "steps": [
          "A와 B 각각에 대해 본 요청이 전송됐는지, 페이지의 JavaScript가 본 응답을 읽을 수 있는지 적어요.",
          "A와 같은 응답을 curl에서는 읽을 수 있는 이유를 설명해요. curl을 설치하거나 실제로 요청할 필요는 없어요.",
          "읽는 예시의 credentials: include는 유지하고 Access-Control-Allow-Origin만 *로 바꿔요. 브라우저가 응답 읽기를 허용할지 판단해요.",
          "별도의 C를 가정해요. text/plain POST가 서버 상태를 바꾼 뒤 CORS 헤더가 빠졌어요. 클라이언트의 CORS 오류만 보고 같은 작업을 바로 재시도해도 되는지 적어요."
        ],
        "answer": [
          "A는 서버가 본 요청을 처리했지만 브라우저가 응답 읽기를 허용하지 않아요. B는 OPTIONS가 거부돼 본 POST를 보내지 않아요. 이 판단의 근거는 주어진 서버 기록과 실패 단계예요.",
          "curl은 브라우저 페이지의 동일 출처 정책을 적용하지 않아요. 브라우저에서는 credentials: include 응답에 *가 아닌 정확한 허용 출처와 Access-Control-Allow-Credentials: true가 필요해요.",
          "C의 상태 변경은 이미 끝났어요. 클라이언트가 본문을 읽지 못해도 서버 처리가 취소되지는 않아요. 중복 실행을 피하려면 처리 결과나 중복 방지 API 계약을 확인해야 해요."
        ],
        "kind": "reasoning",
        "preparation": [
          "서버·API 테스트 도구는 필요하지 않아요. 문제의 A·B는 실제 서비스가 아닌 주어진 기록이에요.",
          "두 요청은 모두 다른 출처의 API를 호출하고, B는 프리플라이트 캐시가 없다고 가정해요."
        ],
        "expected": "A는 본 요청이 처리된 뒤 응답 읽기가 막혔고, B는 OPTIONS에서 실패해 본 요청을 보내지 않았다고 각각 구분하면 완료예요."
      },
      "checks": [
        {
          "question": "CORS 허용 헤더가 없으면 요청도 서버에 도착하지 않나요?",
          "answer": "사전 검사 없이 보내는 요청은 이미 도착했을 수 있어요. OPTIONS 실패인지, 본 요청을 처리한 뒤 응답 읽기만 막힌 것인지 기록으로 구분해요."
        },
        {
          "question": "credentials: include가 SameSite=Strict 쿠키의 교차 사이트 전송도 허용하나요?",
          "answer": "허용하지 않아요. credentials와 쿠키의 전송 조건을 모두 만족해야 해요. include가 SameSite 규칙을 바꾸지는 않아요."
        }
      ],
      "sources": [
        {
          "title": "MDN — Using Fetch: including credentials",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#including_credentials"
        },
        {
          "title": "WHATWG Fetch — CORS protocol and credentials",
          "url": "https://fetch.spec.whatwg.org/#cors-protocol-and-credentials"
        },
        {
          "title": "MDN — Cross-Origin Resource Sharing",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS"
        }
      ]
    },
    {
      "slug": "preflight",
      "number": "2.3",
      "title": "프리플라이트",
      "scenario": "POST의 Content-Type을 text/plain에서 application/json으로 바꾸자 OPTIONS 요청이 먼저 생겼어요. 브라우저는 무엇을 확인할까요?",
      "summary": "프리플라이트는 출처·메서드·헤더의 허용 여부를 확인하고, 실패하면 본 요청을 보내지 않아요.",
      "goal": "교차 출처 요청의 메서드·헤더·본문 형식을 보고 프리플라이트가 필요한지 판단할 수 있어요.",
      "prerequisites": [
        {
          "id": "security/same-origin-and-cors",
          "reason": "본 요청 전송 전의 검사와 전송 후의 응답 읽기 검사를 구분해야 해요."
        }
      ],
      "duration": 25,
      "objectives": [
        "메서드·헤더·Content-Type으로 프리플라이트 예측하기",
        "OPTIONS 요청과 본 요청 구분하기",
        "프리플라이트 이후의 응답 검사 설명하기"
      ],
      "sections": [
        {
          "title": "메서드·헤더·본문 형식을 함께 확인해요",
          "paragraphs": [
            "교차 출처 fetch에서 Content-Type을 text/plain에서 application/json으로 바꾸면 프리플라이트가 필요해요. 프리플라이트는 브라우저가 본 요청 전에 서버의 허용 범위를 확인하는 사전 검사예요.",
            "단순 요청은 CORS 프리플라이트를 생략할 수 있는 요청을 부르는 말이에요. 메서드는 GET·HEAD·POST 중 하나여야 해요. 개발자가 추가한 헤더도 사전 검사 없이 허용하는 목록인 CORS safelist의 이름·값 제한을 만족해야 해요.",
            "Content-Type을 지정했다면 MIME(Multipurpose Internet Mail Extensions) 유형은 application/x-www-form-urlencoded, multipart/form-data, text/plain 중 하나여야 해요. MIME 유형은 데이터 형식을 나타내는 이름이에요.",
            "application/json, Authorization, X-CSRF-Token은 대표적인 사전 검사 유발 요인이에요. PUT·DELETE 같은 메서드도 해당해요. ReadableStream 본문이나 XMLHttpRequest 업로드 이벤트 리스너처럼 추가 조건도 있어 메서드만으로 판단하지 않아요."
          ]
        },
        {
          "title": "OPTIONS로 허용 범위를 먼저 확인해요",
          "paragraphs": [
            "브라우저는 OPTIONS에 요청 출처를 담은 Origin과 사용할 메서드를 담은 Access-Control-Request-Method를 보내요. 필요한 경우 사용할 헤더 목록인 Access-Control-Request-Headers도 보내요.",
            "서버는 허용 출처·메서드·헤더와 필요한 자격 증명 허용 설정을 응답해요. 204 상태 코드만 반환하고 허용 헤더를 빠뜨리면 검사를 통과하지 못해요.",
            "표준 프리플라이트에는 쿠키 같은 자격 증명을 싣지 않아요. OPTIONS 처리 단계에서 로그인 쿠키를 요구하면 정상적인 본 요청까지 막을 수 있어요. 사용자 인증과 권한은 본 요청에서 별도로 검사해요."
          ],
          "codeLabel": "읽는 예제 · 가상 PATCH 요청의 프리플라이트 기록",
          "code": "OPTIONS /profile HTTP/1.1\nOrigin: https://app.example.com\nAccess-Control-Request-Method: PATCH\nAccess-Control-Request-Headers: content-type,x-csrf-token\n\nHTTP/1.1 204 No Content\nAccess-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Methods: PATCH\nAccess-Control-Allow-Headers: Content-Type, X-CSRF-Token\nAccess-Control-Allow-Credentials: true\nVary: Origin",
          "codeResult": "서버가 이 Origin의 PATCH와 content-type·x-csrf-token 헤더를 허용해요. 브라우저는 이 사전 검사를 통과한 뒤 본 PATCH를 보낼 수 있어요. 본 요청의 인증·권한과 본 응답의 CORS 조건은 다시 확인해요."
        },
        {
          "title": "사전 검사 뒤에도 본 요청을 검사해요",
          "paragraphs": [
            "프리플라이트가 실패하면 브라우저는 본 요청을 보내지 않아요. 성공하면 본 요청을 보낸 뒤, 그 응답에서도 출처와 자격 증명 허용 조건을 검사해요.",
            "프리플라이트 결과는 별도 캐시에 저장될 수 있어요. 같은 요청을 다시 보낼 때 OPTIONS가 매번 나타나지 않는 이유예요.",
            "프리플라이트는 교차 출처 요청의 허용 범위를 확인해요. 사용자에게 작업 권한이 있는지, API 처리가 성공했는지는 본 요청에서 확인해야 해요."
          ]
        }
      ],
      "exercise": {
        "title": "네 요청의 OPTIONS 발생 여부 예측하기",
        "prompt": "1번은 추가 헤더 없는 GET, 2번은 Content-Type: text/plain인 POST, 3번은 Content-Type: application/json인 POST, 4번은 Authorization: Bearer demo가 있는 GET이에요.",
        "steps": [
          "각 요청에 프리플라이트가 필요한지 적어요. 메서드만으로 답하지 않고 추가 헤더와 Content-Type도 확인해요.",
          "3번과 4번에서 사전 검사를 유발한 헤더 이름 또는 값을 적어요.",
          "4번의 서버가 Access-Control-Allow-Headers에 어떤 헤더를 명시해야 하는지 적어요.",
          "OPTIONS가 204여도 필요한 허용 헤더가 없다면 본 요청을 보내는지 판단한 뒤 해설과 비교해요."
        ],
        "answer": [
          "1번과 2번은 제시된 조건에서 프리플라이트를 생략할 수 있어요. 3번과 4번은 프리플라이트가 필요해요.",
          "3번의 원인은 application/json인 Content-Type이고, 4번의 원인은 Authorization 헤더예요. 4번 서버는 Access-Control-Allow-Headers에 Authorization을 명시적으로 허용해야 해요.",
          "204만으로는 충분하지 않아요. 출처·메서드·헤더와 필요한 자격 증명 허용 조건까지 충족해야 본 요청을 보내요. 이 연습의 결과는 조건 판단이며 실제 Network 기록을 생성한 것은 아니에요."
        ],
        "kind": "reasoning",
        "preparation": [
          "브라우저나 서버 설정은 필요하지 않아요. 문제에 제시한 네 요청의 조건만 판단해요.",
          "모두 교차 출처 fetch이고 프리플라이트 캐시는 없어요. 추가한 헤더는 제시한 것뿐이며 POST 본문은 문자열이에요."
        ],
        "expected": "네 요청을 순서대로 불필요·불필요·필요·필요로 분류하고, 뒤의 두 요청에서 원인이 된 헤더를 짚으면 완료예요."
      },
      "checks": [
        {
          "question": "OPTIONS의 응답 코드가 204이면 프리플라이트에 성공한 건가요?",
          "answer": "허용 헤더까지 확인해야 해요. 브라우저는 출처·메서드·헤더와 필요한 자격 증명 허용 조건을 함께 검사해요."
        },
        {
          "question": "프리플라이트를 통과하면 API의 인증 검사는 생략해도 되나요?",
          "answer": "본 요청에서 인증과 권한을 검사해야 해요. 프리플라이트는 교차 출처 요청의 허용 범위만 확인해요."
        }
      ],
      "sources": [
        {
          "title": "MDN — CORS: simple requests and preflighted requests",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS#simple_requests"
        },
        {
          "title": "MDN — Preflight request",
          "url": "https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request"
        },
        {
          "title": "WHATWG Fetch — CORS-preflight fetch",
          "url": "https://fetch.spec.whatwg.org/#cors-preflight-fetch"
        }
      ]
    },
    {
      "slug": "cookie-attributes",
      "number": "2.4",
      "title": "쿠키 속성",
      "scenario": "document.cookie에는 로그인 쿠키가 없는데 API 요청에는 쿠키가 붙어요. 스크립트가 읽을 수 없는 쿠키를 브라우저는 보낼 수 있을까요?",
      "summary": "HttpOnly는 스크립트 접근을 막고, 쿠키 전송은 Secure·SameSite·Domain·Path가 따로 결정해요.",
      "goal": "쿠키 속성과 요청 조건을 비교해 스크립트 접근과 쿠키 전송 여부를 각각 판단할 수 있어요.",
      "prerequisites": [
        {
          "id": "security/origin-and-site",
          "reason": "쿠키의 SameSite와 출처의 차이를 구분해야 해요."
        }
      ],
      "duration": 25,
      "objectives": [
        "HttpOnly·Secure·SameSite 역할 구분하기",
        "Domain·Path로 전송 대상 판단하기",
        "스크립트 접근과 자동 전송 따로 확인하기"
      ],
      "sections": [
        {
          "title": "쿠키 속성마다 제한하는 범위가 달라요",
          "paragraphs": [
            "HttpOnly가 붙은 로그인 쿠키는 document.cookie 같은 스크립트 API에서 읽거나 바꿀 수 없어요. 그래도 브라우저는 조건에 맞는 요청에 그 쿠키를 붙여요. 읽기 제한과 전송 조건을 따로 확인해야 해요.",
            "Secure는 운영 환경에서 HTTPS 전송을 요구해요. localhost에는 예외가 있어요. 속성마다 확인하는 경계가 다르므로 하나로 다른 속성의 역할을 대신할 수는 없어요."
          ],
          "table": {
            "caption": "쿠키 속성이 제한하는 범위와 제한하지 않는 범위",
            "headers": [
              "속성",
              "브라우저가 제한하는 것",
              "이 속성만으로 막지 못하는 것"
            ],
            "rows": [
              [
                "HttpOnly",
                "document.cookie 같은 스크립트 API 접근",
                "조건을 만족한 요청에 쿠키를 자동 전송하는 동작"
              ],
              [
                "Secure",
                "보안 연결 밖의 전송. localhost 예외가 있어요.",
                "스크립트의 쿠키 읽기. 쿠키 값 자체를 암호화하는 속성은 아니에요."
              ],
              [
                "SameSite",
                "요청의 사이트 관계와 탐색 조건에 따른 전송",
                "같은 사이트의 취약한 코드가 만드는 요청"
              ],
              [
                "Domain",
                "쿠키를 보낼 호스트 범위",
                "서버의 사용자 인증·권한 검사를 대신하는 일"
              ],
              [
                "Path",
                "쿠키를 보낼 경로 범위",
                "경로별 기능을 서로 격리하는 보안 경계"
              ]
            ]
          }
        },
        {
          "title": "SameSite의 전송 예외도 확인해요",
          "paragraphs": [
            "외부 사이트에서 링크를 눌러 들어오는 것과 외부 사이트의 fetch가 API를 부르는 것은 달라요. SameSite=Lax는 링크 클릭처럼 최상위 화면으로 이동하는 안전한 메서드 요청에 쿠키를 허용할 수 있어요. 교차 사이트 POST fetch에는 같은 예외가 적용되지 않아요.",
            "안전한 메서드는 GET처럼 본래 서버 상태를 바꾸지 않는 용도의 메서드를 말해요.",
            "SameSite=Strict는 같은 사이트에서 시작한 요청에만 쿠키를 보내도록 제한해요. Lax는 여기에 앞서 본 최상위 탐색 예외를 허용해요.",
            "SameSite=None은 교차 사이트 전송을 허용하는 설정이고 Secure가 필요해요. 그래도 브라우저의 제3자 쿠키 제한이 적용될 수 있어요. 제3자 쿠키는 현재 방문한 사이트와 다른 사이트의 쿠키를 말해요.",
            "속성을 생략했을 때의 기본 동작에 기대기보다 Strict·Lax·None 중 의도한 값을 명시해요."
          ]
        },
        {
          "title": "Domain·Path가 전송할 주소를 정해요",
          "paragraphs": [
            "app.example.com이 Domain을 생략해 쿠키를 설정하면 그 호스트에만 전송해요. 이렇게 호스트에 한정한 쿠키를 host-only 쿠키라고 해요. Domain=example.com을 지정하면 example.com과 그 서브도메인으로 범위가 넓어져요.",
            "쿠키는 포트별로 격리되지 않아요. 출처와 쿠키 전송 범위가 정확히 같지는 않은 이유예요.",
            "Path=/account는 해당 경로 범위에 맞는 요청에 쿠키를 보내게 해요. 서로 다른 기능을 안전하게 격리하는 보안 경계로 쓸 수는 없어요. 서버는 쿠키가 있다는 사실과 별개로 세션 유효성과 자원 접근 권한을 검사해요."
          ],
          "codeLabel": "읽는 예제 · HTTPS 서버가 보내는 Set-Cookie 헤더",
          "code": "Set-Cookie: __Host-session=opaque-random-id; Path=/; Secure; HttpOnly; SameSite=Lax\n\n// __Host- 접두사를 지원하는 브라우저에서는\n// Secure, Path=/, Domain 속성 생략이 필요해요.\n// JavaScript로 session 값을 읽지 못해도\n// 전송 조건이 맞는 요청에는 쿠키가 포함돼요.",
          "codeResult": "이 쿠키의 전송 주소 범위는 설정한 호스트의 모든 경로예요. 지원하는 브라우저에서 __Host- 조건을 충족해요. HttpOnly여도 요청의 나머지 전송 조건이 맞으면 쿠키가 포함돼요."
        }
      ],
      "exercise": {
        "title": "쿠키의 읽기·전송 조건 비교하기",
        "prompt": "준비 조건의 쿠키를 기준으로 네 요청을 판단해요. document.cookie 접근은 app.example.com 페이지에서 시도한다고 가정해요.",
        "steps": [
          "https://app.example.com/profile로 보내는 같은 출처의 GET에 쿠키가 붙는지 적어요. document.cookie에서 그 값을 읽는지도 따로 적어요.",
          "https://api.example.com/profile로 보내는 fetch에서 쿠키의 호스트 조건이 맞는지 확인해요.",
          "외부 사이트의 링크를 눌러 app.example.com으로 이동하는 최상위 GET과 외부 사이트의 POST fetch를 비교해요.",
          "해설과 비교해요. 각 미전송 결과 옆에 Domain 또는 SameSite 중 결정한 조건을 적어요."
        ],
        "answer": [
          "같은 출처의 GET에는 쿠키가 전송돼요. HttpOnly 때문에 페이지의 document.cookie에서는 읽지 못해요. 스크립트 접근 불가와 요청 전송은 함께 성립해요.",
          "api.example.com에는 보내지 않아요. Domain을 생략한 host-only 쿠키의 호스트 조건이 맞지 않아요.",
          "제시된 조건에서 외부 링크의 최상위 GET에는 Lax 예외로 전송하고, 교차 사이트 POST fetch에는 전송하지 않아요. 실제 브라우저에서는 이 조건 외에 제3자 쿠키 정책도 확인해야 해요.",
          "DevTools는 페이지 스크립트와 권한이 다른 개발 도구여서 HttpOnly 쿠키도 관찰할 수 있어요. 이 연습은 쿠키를 실제로 생성하지 않고 전송 조건을 판단한 결과예요."
        ],
        "kind": "reasoning",
        "preparation": [
          "브라우저 쿠키를 만들거나 수정하지 않는 조건 판단 연습이에요.",
          "app.example.com이 Domain을 생략하고 Path=/; Secure; HttpOnly; SameSite=Lax로 쿠키를 설정했어요. 모든 주소는 HTTPS이며 쿠키는 만료되지 않았다고 가정해요.",
          "추가 브라우저 정책으로 쿠키가 차단되는 경우는 없다고 가정해요. 교차 출처 fetch에는 credentials: include를 지정해요."
        ],
        "expected": "동일 출처 GET에는 전송·스크립트 접근 불가, api.example.com에는 미전송, 외부 최상위 GET에는 전송, 외부 POST fetch에는 미전송으로 구분하면 완료예요."
      },
      "checks": [
        {
          "question": "document.cookie에 보이지 않으면 로그인 요청에도 쿠키가 없나요?",
          "answer": "그렇지는 않아요. HttpOnly가 스크립트 접근을 막아도 브라우저는 쿠키를 전송할 수 있어요. 요청의 Cookie와 쿠키 속성을 함께 확인해요."
        },
        {
          "question": "SameSite=None; Secure이면 교차 사이트 요청에 쿠키가 항상 붙나요?",
          "answer": "다른 조건도 확인해야 해요. Domain·Path와 브라우저의 제3자 쿠키 정책이 전송을 제한할 수 있어요."
        }
      ],
      "sources": [
        {
          "title": "MDN — Set-Cookie attributes",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie"
        },
        {
          "title": "MDN — Using HTTP cookies",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies"
        },
        {
          "title": "MDN — Third-party cookies",
          "url": "https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies"
        }
      ]
    },
    {
      "slug": "xss-and-csrf",
      "number": "2.5",
      "title": "XSS와 CSRF",
      "scenario": "쿠키에 HttpOnly를 붙이고 CORS도 차단했어요. 다른 사이트가 유도한 주소 변경 요청이나, 화면에 삽입된 악성 코드도 막을 수 있을까요?",
      "summary": "HttpOnly와 CORS만으로 XSS와 CSRF를 모두 막을 수는 없어요.",
      "goal": "가상의 상태 변경 API에서 XSS와 CSRF에 필요한 방어를 나눠 제안할 수 있어요.",
      "prerequisites": [
        {
          "id": "security/cookie-attributes",
          "reason": "HttpOnly와 SameSite가 제한하는 범위를 알아야 해요."
        },
        {
          "id": "security/same-origin-and-cors",
          "reason": "CORS 오류가 요청 처리를 되돌리지 않는다는 점을 적용해요."
        }
      ],
      "duration": 30,
      "objectives": [
        "XSS와 CSRF의 성립 조건 구분하기",
        "HttpOnly·SameSite·CORS의 방어 범위 설명하기",
        "상태 변경 요청의 CSRF 검증 설계하기"
      ],
      "sections": [
        {
          "title": "XSS는 페이지의 코드 실행 권한을 악용해요",
          "paragraphs": [
            "사용자가 입력한 글을 HTML로 해석해 출력하면 악성 코드가 실행될 수 있어요. 신뢰할 수 없는 입력이 페이지 안의 실행 가능한 코드가 되는 공격을 XSS(Cross-Site Scripting)라고 해요.",
            "같은 출처에서 실행된 공격 코드는 DOM(Document Object Model)을 읽거나 화면을 바꾸고 API를 호출할 수 있어요. DOM은 브라우저가 HTML을 객체로 표현한 구조예요.",
            "텍스트를 표시할 때는 textContent나 프레임워크의 기본 이스케이프를 사용해요. 이스케이프는 입력이 코드로 해석되지 않게 표현하는 처리예요. HTML 표시가 필요하면 입력이 들어가는 위치에 맞는 검증된 정화 도구로 위험한 부분을 제거해요.",
            "HttpOnly는 쿠키 문자열을 읽지 못하게 해요. 공격 코드가 사용자의 쿠키를 동반한 요청을 보내거나 화면을 바꾸는 피해까지 막지는 못해요."
          ],
          "codeLabel": "실행 예제 · 브라우저 Console에서 텍스트와 요소 구분하기",
          "code": "(() => {\n  const message = document.createElement('p');\n  const untrusted = '<strong>사용자가 입력한 문자열</strong>';\n  message.textContent = untrusted;\n\n  console.log(message.textContent);\n  console.log('자식 요소 수:', message.childElementCount);\n})();",
          "codeResult": "첫 출력은 <strong>사용자가 입력한 문자열</strong>이고, 자식 요소 수는 0이에요. textContent가 입력을 텍스트로 취급해 strong 요소를 만들지 않았다는 뜻이에요. 만든 p는 화면에 붙이지 않아요."
        },
        {
          "title": "CSRF는 인증이 붙은 위조 요청을 악용해요",
          "paragraphs": [
            "다른 사이트가 주소 변경 요청을 유도했는데 로그인 쿠키가 함께 전송된 상황을 생각해 보세요. 서버가 사용자의 의도를 확인하지 않고 요청을 수락하면 주소가 바뀔 수 있어요.",
            "이처럼 사용자의 인증 정보를 이용해 위조한 요청을 처리하게 만드는 공격을 CSRF(Cross-Site Request Forgery)라고 해요. 공격 페이지가 응답 본문을 읽을 수 있는지는 필수 조건이 아니에요.",
            "CORS는 모든 교차 출처 전송을 막지 않아요. 폼으로 만들 수 있는 요청도 있으므로 CORS 차단만으로 CSRF를 막았다고 볼 수는 없어요. 상태 변경을 GET으로 처리하면 SameSite=Lax가 허용하는 탐색도 문제가 될 수 있어요."
          ]
        },
        {
          "title": "서버 검증과 화면 입력 처리를 함께 적용해요",
          "paragraphs": [
            "서버는 상태 변경 요청에서 세션에 연결된 예측 불가능한 CSRF 토큰을 검증할 수 있어요. 요청 출처인 Origin이나 필요한 경우 Referer를 신뢰하는 정확한 출처 목록과 비교하는 방법도 있어요.",
            "CSRF 토큰은 URL 대신 요청 본문이나 헤더로 전달해요. 다른 출처에서 토큰을 읽지 못하게 관리해요.",
            "SameSite는 추가 방어에 도움이 되지만 같은 사이트의 취약한 서브도메인이나 XSS까지 해결하지는 못해요. API가 커스텀 헤더를 필수로 요구한다면 엄격한 CORS 허용 목록과 함께 방어에 활용할 수 있어요.",
            "XSS가 있으면 공격 코드가 토큰을 읽거나 정상 요청처럼 API를 호출할 수 있어요. 서버의 CSRF 검사와 화면의 안전한 입력 처리를 함께 적용해요."
          ]
        }
      ],
      "exercise": {
        "title": "주소 변경 API에 필요한 방어 찾기",
        "prompt": "가상 POST /address는 text/plain 본문과 쿠키 인증을 사용해요. 교차 사이트 요청에도 인증 쿠키가 붙는 조건이고, CSRF 검사는 없으며 CORS 응답 읽기는 허용하지 않아요. 별도 화면은 사용자 입력을 정화하지 않고 HTML로 출력해요.",
        "steps": [
          "다른 사이트가 유도한 POST /address를 서버가 처리할 수 있는지 판단해요. 응답을 읽을 수 있는지와 구분해 적어요.",
          "쿠키에 HttpOnly를 추가했을 때 쿠키 값 읽기와 사용자 권한의 API 호출 중 무엇을 막는지 적어요.",
          "주소 변경 요청에 적용할 서버 검증과 사용자 입력을 표시할 화면 처리를 각각 제안해요.",
          "쿠키를 SameSite=Lax로 바꾸더라도 상태 변경을 GET으로 구현하면 안 되는 이유를 설명해요. 해설과 비교하며 각 방어의 주체를 확인해요."
        ],
        "answer": [
          "응답 읽기를 막아도 서버는 이미 주소 변경을 처리했을 수 있어요. 실제 사례라면 CORS 오류만 보지 않고 서버의 처리 기록과 변경된 주소를 확인해야 해요.",
          "HttpOnly는 쿠키 값의 스크립트 접근을 막아요. XSS 코드가 API를 호출하거나 화면을 조작하는 피해는 남아요.",
          "서버에는 CSRF 토큰·정확한 출처 검증 같은 방어를 적용해요. 화면은 입력을 텍스트로 출력하고, HTML이 필요할 때는 적절히 정화해요.",
          "Lax는 외부 사이트에서 시작한 최상위 GET 탐색을 허용할 수 있어요. GET으로 상태를 바꾸면 그 탐색만으로도 변경이 발생할 수 있어요."
        ],
        "kind": "reasoning",
        "preparation": [
          "서버나 공격 페이지를 만들지 않는 설계 검토예요. 문제에 제시한 API 조건만 사용해요.",
          "본문의 textContent 예제는 별도로 브라우저 Console에서 실행할 수 있어요. 화면에 요소를 붙이거나 네트워크 요청을 보내지는 않아요."
        ],
        "expected": "서버에는 CSRF 토큰·정확한 출처 검증을, 화면에는 안전한 텍스트 출력·필요한 HTML 정화를 제안하고 각각의 이유를 설명하면 완료예요."
      },
      "checks": [
        {
          "question": "CSRF 공격이 성공하려면 공격자가 응답 본문을 읽어야 하나요?",
          "answer": "읽을 필요는 없어요. 인증 정보가 붙은 위조 요청을 서버가 수락해 상태를 바꾸면 피해가 발생할 수 있어요."
        },
        {
          "question": "HttpOnly와 CSRF 토큰이 있으면 XSS 피해도 막을 수 있나요?",
          "answer": "XSS는 따로 예방해야 해요. 공격 코드는 DOM과 접근 가능한 토큰을 읽거나 사용자 권한으로 API를 호출할 수 있어요."
        }
      ],
      "sources": [
        {
          "title": "OWASP — Cross Site Scripting Prevention",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"
        },
        {
          "title": "OWASP — Cross-Site Request Forgery Prevention",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"
        },
        {
          "title": "MDN — Secure cookie configuration",
          "url": "https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Cookies"
        }
      ]
    },
    {
      "slug": "authentication-and-invalidation",
      "number": "2.6",
      "title": "인증과 세션 무효화",
      "scenario": "로그아웃하면서 브라우저의 JWT를 지웠어요. 누군가 미리 복사한 같은 토큰으로 요청하면 서버도 바로 거절할까요?",
      "summary": "복사된 토큰을 즉시 막으려면 서버에서 무효화하고 요청마다 확인해야 해요.",
      "goal": "로그아웃·권한 부족·인증 저장소 장애를 구분해 서버 검증과 화면 처리를 정할 수 있어요.",
      "prerequisites": [
        {
          "id": "security/cookie-attributes",
          "reason": "브라우저에서 쿠키를 삭제하는 것과 서버가 인증을 판단하는 것을 구분해요."
        }
      ],
      "duration": 30,
      "objectives": [
        "인증과 인가 구분하기",
        "서버 세션과 자체 검증 토큰의 무효화 비교하기",
        "인증 만료와 저장소 장애를 다른 화면 상태로 처리하기"
      ],
      "sections": [
        {
          "title": "인증과 자원 접근 권한은 달라요",
          "paragraphs": [
            "사용자 A가 로그인했다고 사용자 B의 문서를 수정할 수 있는 것은 아니에요. 인증은 요청한 사용자가 누구인지 확인하는 과정이에요. 인가는 그 사용자가 대상 자원에 해당 작업을 해도 되는지 판단하는 과정이에요.",
            "화면에서 수정 버튼을 숨겨도 API의 권한 검사는 필요해요. 서버는 요청한 사용자와 수정하려는 문서를 함께 확인해요.",
            "일반적으로 인증 정보가 없거나 유효하지 않으면 401을 사용해요. 인증은 됐지만 권한이 부족하면 403을 사용해요. 구체적인 응답 의미와 화면 처리는 API 계약으로 맞춰요."
          ]
        },
        {
          "title": "서명 검증과 서버 무효화는 달라요",
          "paragraphs": [
            "서버 세션 방식은 클라이언트가 보낸 세션 ID로 서버의 유효 상태를 조회해요. 세션 ID는 사용자 정보 자체 대신 저장된 세션을 찾는 식별자예요. 서버에서 세션을 만료하거나 폐기하면 이후 인증을 거부할 수 있어요.",
            "서명된 JWT(JSON Web Token)는 사용자·만료 시간 같은 정보를 담은 토큰이에요. 토큰에 담긴 정보 항목을 클레임이라고 해요. 서버는 별도 상태 조회 없이 서명과 exp(만료)·iss(발급자)·aud(수신 대상) 등 필요한 클레임을 검사할 수 있어요.",
            "서명과 만료 검사를 통과했다는 사실만으로 서버에서 로그아웃했는지는 알 수 없어요. 즉시 무효화가 필요하면 현재 사용을 허용하는 상태를 추가로 관리해야 해요.",
            "예를 들어 jti라는 토큰 식별자로 유효 목록이나 폐기 목록을 조회할 수 있어요. 사용자별 세션 버전을 비교하는 설계도 가능해요. jti를 넣는 것만으로 자동 무효화되지는 않아요."
          ]
        },
        {
          "title": "로그아웃과 인증 저장소 장애를 구분해요",
          "paragraphs": [
            "브라우저의 토큰·쿠키를 삭제해도 이미 복사된 토큰은 남아 있어요. 서버 세션이나 갱신 토큰도 폐기하고 쿠키를 만료시키는 절차가 필요해요. 갱신 토큰은 새 액세스 토큰을 발급받는 데 사용하는 토큰이에요.",
            "API 접근에 쓰는 액세스 토큰의 수명을 짧게 정해도 즉시 차단되지는 않아요. 별도 폐기 조회가 없다면 만료 전까지 사용할 수 있는 시간이 남아요.",
            "세션 저장소의 응답이 끊겼다는 것은 인증을 확인할 수 없다는 뜻이에요. 사용자가 로그아웃했거나 토큰이 만료됐다는 증거는 아니에요.",
            "필요한 유효성 확인이 끝날 때까지 보호 작업은 허용하지 않아요. 이 예시에서는 일시 장애에 503을 반환하고 재시도를 안내해요. 프론트도 모든 실패에서 토큰을 지우지 않고, 명시적인 인증 만료와 일시 장애를 구분해요."
          ],
          "codeLabel": "실행 예제 · 브라우저 Console에서 가상 API 응답 분류하기",
          "code": "(() => {\n  function classifySessionResponse(status) {\n    if (status === 401) return 'sign-in-required';\n    if (status === 403) return 'permission-denied';\n    if (status === 503) return 'temporarily-unavailable';\n    if (status >= 200 && status < 300) return 'authenticated';\n    return 'request-failed';\n  }\n\n  console.table([200, 401, 403, 503].map(status => ({\n    status,\n    screen: classifySessionResponse(status),\n  })));\n})();",
          "codeResult": "screen은 authenticated, sign-in-required, permission-denied, temporarily-unavailable 순서예요. 이 코드는 제시된 API 계약의 화면 상태만 분류해요. 토큰·권한 검증이나 네트워크 요청을 수행하지 않아요."
        }
      ],
      "exercise": {
        "title": "로그아웃과 장애의 처리 흐름 정하기",
        "prompt": "A에서 브라우저는 로그아웃하며 토큰을 지웠지만 공격자는 미리 복사한 토큰을 갖고 있어요. B에서는 로그인한 사용자가 저장을 누른 순간 세션 저장소가 2초 뒤 타임아웃됐어요.",
        "steps": [
          "A의 복사된 토큰을 서버가 즉시 거절할지 판단해요. 서버가 검사하는 항목을 근거로 적어요.",
          "A에서 즉시 차단이 필요하다면 추가로 저장·조회할 유효 상태를 한 가지 제안해요.",
          "B의 저장소 장애에 반환할 상태 코드를 준비 사항의 API 계약에서 골라요. 보호 작업을 허용할지도 적어요.",
          "B의 화면에서 토큰과 작성 중인 내용을 어떻게 처리할지 적어요. 확정된 만료와 일시 장애를 구분한 뒤 해설과 비교해요."
        ],
        "answer": [
          "A는 복사된 토큰이 만료 전까지 통과할 수 있어요. 브라우저의 삭제는 서버의 서명·만료 검사 결과를 바꾸지 않아요.",
          "예를 들어 jti별 폐기 상태를 매 요청에서 조회할 수 있어요. 서버 세션을 유효 목록으로 관리하는 방식도 있어요. 로그아웃한 식별자의 요청을 서버가 거절해야 무효화된 것이에요.",
          "B는 계약에 따라 503을 반환해요. 서버가 세션 유효성을 확인할 수 없으므로 보호 작업은 허용하지 않아요. 만료·폐기가 확인된 401 상황과는 달라요.",
          "B의 화면은 장애만으로 토큰과 작성 중인 내용을 지우지 않아요. 일시적으로 인증을 확인할 수 없다는 안내와 재시도 경로를 제공해요. 이번 답안은 제시한 두 설계에 대한 판단이며 실제 인증 서버를 검증한 결과는 아니에요."
        ],
        "kind": "reasoning",
        "preparation": [
          "실제 JWT나 인증 서버는 필요하지 않아요. 문제의 A·B는 서로 다른 인증 설계예요.",
          "A는 서명·만료만 검사하는 서버이고 JWT 만료까지 10분이 남았어요. B는 매 요청에서 서버 세션 저장소를 조회하는 서버예요.",
          "B의 API 계약은 만료·폐기된 세션에 401, 권한 부족에 403, 저장소 일시 장애에 503을 반환한다고 정했어요."
        ],
        "expected": "A의 복사된 토큰은 만료 전까지 통과할 수 있고, B의 저장소 장애는 503으로 처리해 보호 작업을 막되 편집 내용을 보존한다고 구분하면 완료예요."
      },
      "checks": [
        {
          "question": "JWT 서명 검증에 성공하면 로그아웃하지 않은 사용자라는 뜻인가요?",
          "answer": "서명만으로는 알 수 없어요. 서명은 내용의 무결성과 발급자 확인에 사용해요. 현재 세션이 유효한지는 별도 상태와 정책으로 판단해야 해요."
        },
        {
          "question": "인증 저장소가 응답하지 않으면 일단 인증 성공으로 처리해도 되나요?",
          "answer": "필요한 유효성을 확인할 수 없다면 보호 작업을 허용하지 않아요. 동시에 저장소 장애를 확정적인 인증 만료로 취급하지도 않아요."
        }
      ],
      "sources": [
        {
          "title": "OWASP — Session Management",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"
        },
        {
          "title": "IETF RFC 7519 — JWT registered claims",
          "url": "https://www.rfc-editor.org/rfc/rfc7519.html#section-4.1"
        },
        {
          "title": "IETF RFC 9110 — HTTP status codes",
          "url": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15"
        }
      ]
    }
  ]
};

export const networkChapter: Chapter = {
  "slug": "network",
  "number": 3,
  "title": "연결 과정과 네트워크 진단",
  "description": "느린 요청을 대기·연결·응답 구간으로 나누고, 같은 요청의 서버 기록과 비교해요.",
  "priority": "진단 능력",
  "lessons": [
    {
      "slug": "https-connection",
      "number": "3.1",
      "title": "HTTPS 연결의 기본 흐름",
      "scenario": "새로고침한 요청의 Timing에 DNS나 TLS 시간이 보이지 않아요. HTTPS 연결 단계가 빠진 걸까요?",
      "summary": "캐시나 기존 연결을 쓰면 DNS·연결·TLS 작업을 요청마다 반복하지 않아요.",
      "goal": "Network 기록에서 사용한 HTTP 버전과 연결 단계가 표시되지 않은 조건을 설명할 수 있어요.",
      "prerequisites": [],
      "duration": 25,
      "objectives": [
        "HTTPS 연결의 기본 단계 설명하기",
        "TCP의 순서 보장과 TLS의 보호 역할 구분하기",
        "HTTP/3의 QUIC 연결 방식 확인하기"
      ],
      "sections": [
        {
          "title": "DNS 조회와 TCP 연결은 역할이 달라요",
          "paragraphs": [
            "브라우저가 example.com에 처음 접속하려면 호스트 이름에 대응하는 IP(Internet Protocol) 주소 등을 찾아야 해요. 이름에 대응하는 정보를 조회하는 체계가 DNS(Domain Name System)예요.",
            "브라우저·운영체제·DNS 조회 서버에 이전 결과가 남아 있을 수 있어요. 이 캐시를 쓰면 매 요청마다 원격 DNS 조회를 하지 않아도 돼요. DNS 응답을 받았다는 사실만으로 HTTP 서버까지 정상이라고 판단할 수는 없어요.",
            "HTTP(Hypertext Transfer Protocol)는 요청·응답을 주고받는 규칙이고, HTTPS는 HTTP를 TLS로 보호해요. HTTP/1.1·HTTP/2를 사용하는 일반적인 HTTPS 연결은 TCP 연결을 만든 뒤 TLS 협상을 진행해요.",
            "TCP(Transmission Control Protocol)는 전달할 바이트의 순서를 맞추고 손실된 데이터를 다시 보내는 전송 프로토콜이에요.",
            "TCP의 순서 보장은 패킷이 항상 순서대로 도착한다는 뜻이 아니에요. 손실을 복구하고 순서를 맞추는 동안 응답이 늦어질 수 있어요."
          ]
        },
        {
          "title": "TLS가 서버 인증과 전송 보호를 맡아요",
          "paragraphs": [
            "브라우저는 접속한 서버의 인증서를 확인해요. 신뢰하는 인증기관으로 이어지는지, 호스트 이름이 맞는지, 유효 기간 안인지 등을 검사해 서버 신원을 확인해요.",
            "TLS(Transport Layer Security)는 통신을 보호하는 프로토콜이에요. 암호화에 쓸 키를 협상한 뒤, 전송 내용을 다른 사람이 읽거나 바꾸지 못하도록 기밀성과 무결성을 보호해요. HTTP 요청·응답은 이 보호된 연결 위에서 오가요.",
            "TLS가 로그인 권한이나 서버 처리 결과까지 보증하지는 않아요. 콘텐츠를 분산해 전달하는 CDN(Content Delivery Network)이나 중간 서버인 프록시에서 TLS 연결이 끝난다면 그 뒤 구간은 별도로 확인해야 해요.",
            "기존 연결을 재사용하면 DNS·TCP·TLS 작업을 매 요청마다 반복하지 않아요. Timing에서 해당 구간이 보이지 않는 이유 중 하나예요."
          ],
          "codeLabel": "읽는 예제 · 새 연결과 기존 연결의 개념적 흐름",
          "code": "HTTP/1.1 또는 HTTP/2 + HTTPS\n  DNS → TCP 연결 → TLS 협상 → HTTP 요청 → HTTP 응답\n\nHTTP/3\n  DNS → QUIC 연결(TLS 1.3 통합) → HTTP 요청 → HTTP 응답\n           └ UDP 위에서 동작\n\n이미 연결된 경우\n  기존 연결 → HTTP 요청 → HTTP 응답",
          "codeResult": "새 HTTP/1.1·2 연결은 TCP와 TLS 단계를 거쳐요. HTTP/3는 QUIC 연결에 TLS 1.3을 통합해요. 기존 연결을 쓰는 요청에는 새 연결 설정이 표시되지 않을 수 있어요."
        },
        {
          "title": "HTTP/2와 HTTP/3는 연결 방식이 달라요",
          "paragraphs": [
            "HTTP/2는 하나의 TCP 연결에서 여러 HTTP 스트림을 함께 처리해요. 스트림은 요청·응답이 오가는 논리적인 흐름이에요. TCP에서 손실된 바이트를 기다리면 여러 스트림의 진행에도 영향을 줄 수 있어요.",
            "HTTP/3는 UDP(User Datagram Protocol) 위의 QUIC을 사용해요. UDP 자체는 TCP처럼 바이트 순서를 맞추거나 손실 데이터를 다시 보내지 않아요. QUIC은 TLS 1.3을 연결 설정에 통합해요.",
            "QUIC이 신뢰성·스트림별 순서 보장·혼잡 제어를 제공해요. 혼잡 제어는 네트워크 상황에 맞춰 전송량을 조절하는 기능이에요. UDP를 쓴다고 HTTP 응답이 유실되어도 괜찮다는 뜻은 아니에요.",
            "QUIC으로 연결할 수 없으면 클라이언트가 TCP 기반 HTTP로 다시 연결할 수 있어요. 실제 사용한 방식은 Network의 Protocol 열에서 확인해요."
          ]
        }
      ],
      "exercise": {
        "title": "새로고침 전후의 연결 단계 비교하기",
        "prompt": "현재 문서 요청을 두 번 관찰해요. Network에서 문서 요청은 Type이 document이거나 Doc 필터에 나타나는 행이에요. 실제 수치는 연결과 브라우저 상태에 따라 달라요.",
        "steps": [
          "Network가 열린 상태에서 새로고침해요. Doc 필터를 고르고 현재 페이지 URL의 문서 요청을 선택해요.",
          "요청 목록의 열 제목을 마우스 오른쪽 버튼으로 눌러 Protocol을 켜요. 주소의 http/https와 http/1.1·h2·h3 값을 기록해요.",
          "선택한 요청의 Timing을 열어 DNS Lookup·Initial connection·SSL이 있는지, 표시된다면 몇 ms인지 기록해요.",
          "다시 새로고침하고 같은 항목을 기록해요. 없는 구간을 실패로 보지 말고 DNS 캐시·기존 연결·로컬 HTTP 중 적용 가능한 이유를 해설과 비교해요."
        ],
        "answer": [
          "Protocol의 h2는 HTTP/2, h3는 HTTP/3를 뜻해요. 이 값으로 실제 사용한 HTTP 버전을 확인할 수 있어요.",
          "DNS 캐시나 기존 연결을 사용하면 해당 작업을 새로 하지 않아도 돼요. 로컬 HTTP에는 TLS 협상이 없어요. 구간이 없다는 사실만으로 어느 경우인지 확정하기보다 프로토콜과 연결 조건을 함께 봐요.",
          "DevTools에서 HTTP 캐시를 꺼도 DNS 캐시와 연결이 모두 초기화되지는 않아요. 두 번째 요청이 빨라졌다면 서버 코드뿐 아니라 연결 재사용 조건도 비교해요."
        ],
        "kind": "devtools",
        "preparation": [
          "이 학습 페이지를 최신 Chrome 또는 Edge에서 열어요. 별도의 HTTPS 서버를 준비하지 않아도 돼요.",
          "개발자 도구의 Network를 열고 기록 버튼이 켜져 있는지 확인해요. 주소창의 http 또는 https도 기록해요."
        ],
        "expected": "문서 요청 두 번의 URL·Protocol·DNS/연결/TLS 표시 여부를 기록하고, 로컬 HTTP와 연결 재사용이 결과에 미치는 영향을 설명하면 완료예요. h2·h3가 나와야만 성공하는 것은 아니에요."
      },
      "checks": [
        {
          "question": "TCP가 순서를 보장하면 패킷 손실은 응답 시간에 영향을 주지 않나요?",
          "answer": "손실을 감지하고 데이터를 다시 보내는 동안 시간이 더 걸릴 수 있어요. 순서를 보장한다는 것은 지연이 없다는 뜻은 아니에요."
        },
        {
          "question": "HTTP/3도 TCP 연결 뒤에 별도 TLS 협상을 하나요?",
          "answer": "HTTP/3는 UDP 위의 QUIC을 사용해요. TLS 1.3을 QUIC 연결 설정에 통합하므로 TCP 기반 HTTPS와 흐름이 달라요."
        }
      ],
      "sources": [
        {
          "title": "IETF RFC 9293 — TCP",
          "url": "https://www.rfc-editor.org/rfc/rfc9293.html#section-2"
        },
        {
          "title": "IETF RFC 8446 — TLS 1.3",
          "url": "https://www.rfc-editor.org/rfc/rfc8446.html#section-2"
        },
        {
          "title": "IETF RFC 9114 — HTTP/3",
          "url": "https://www.rfc-editor.org/rfc/rfc9114.html#section-2"
        },
        {
          "title": "Chrome DevTools — Network reference",
          "url": "https://developer.chrome.com/docs/devtools/network/reference#timing-explanation"
        }
      ]
    },
    {
      "slug": "request-timing",
      "number": "3.2",
      "title": "브라우저 요청 타이밍",
      "scenario": "DevTools에는 첫 바이트 대기가 800ms인데 서버 함수는 60ms만 걸렸대요. 나머지 시간을 모두 서버 탓이나 네트워크 탓으로 봐도 될까요?",
      "summary": "첫 바이트 대기에는 서버 처리·네트워크·프록시 대기가 함께 들어가요.",
      "goal": "동일한 자원의 요청 시간을 대기·연결·첫 바이트·다운로드 구간으로 나눠 비교할 수 있어요.",
      "prerequisites": [
        {
          "id": "network/https-connection",
          "reason": "DNS·연결·TLS가 무엇을 하는 구간인지 먼저 구분해요."
        }
      ],
      "duration": 30,
      "objectives": [
        "요청 대기·연결·응답 수신 구간 구분하기",
        "TTFB의 측정 시작점 확인하기",
        "Resource Timing의 0 값 해석하기"
      ],
      "sections": [
        {
          "title": "Network의 요청 시간을 구간별로 나눠요",
          "paragraphs": [
            "Network의 막대가 길어도 그 시간 내내 서버가 실행 중인 것은 아니에요. 요청을 보낼 차례나 사용할 연결을 기다리는 시간도 있어요.",
            "HTTP/1.1의 연결 수 제한과 HTTP/2·3의 스트림 동작은 구분해서 봐요. 캐시나 기존 연결을 사용하면 일부 작업이 생략돼 해당 구간이 없거나 0으로 표시될 수 있어요."
          ],
          "table": {
            "caption": "Chrome·Edge Network의 Timing 항목 읽기",
            "headers": [
              "표시 이름",
              "브라우저가 측정하는 구간",
              "해석할 때 확인할 조건"
            ],
            "rows": [
              [
                "Queueing·Stalled",
                "요청 순서·연결 등을 기다리는 시간",
                "요청 우선순위·연결 가용성·브라우저 내부 처리"
              ],
              [
                "DNS Lookup",
                "호스트 이름으로 주소를 조회하는 시간",
                "DNS 캐시를 쓰면 생략될 수 있어요."
              ],
              [
                "Initial connection·SSL",
                "연결 설정과 보안 협상 시간",
                "SSL이 연결 시간에 포함되면 중복 합산하지 않아요."
              ],
              [
                "Request sent",
                "요청을 보내는 시간",
                "큰 요청 본문을 보내면 이 구간이 길어질 수 있어요."
              ],
              [
                "Waiting (TTFB)",
                "전송 후 첫 응답 바이트를 기다리는 시간",
                "네트워크·프록시·서버 시간이 섞여 있어요."
              ],
              [
                "Content Download",
                "응답 본문을 받는 시간",
                "본문 크기·대역폭·서버 스트리밍·클라이언트 처리"
              ]
            ]
          }
        },
        {
          "title": "TTFB의 측정 시작점을 확인해요",
          "paragraphs": [
            "TTFB(Time to First Byte)는 첫 응답 바이트를 받기까지 걸린 시간이에요. 표의 Waiting은 요청 전송 이후를 재지만, 페이지 성능 지표는 탐색 시작부터 DNS·연결·리다이렉트를 포함해 측정할 수 있어요.",
            "Network의 SSL(Secure Sockets Layer)은 보안 협상 구간의 표시 이름이에요. 현대의 HTTPS는 TLS를 사용하므로 이 글에서는 실제 프로토콜과 도구의 표시 이름을 구분해요.",
            "첫 바이트를 빨리 받아도 본문 다운로드는 오래 걸릴 수 있어요. 서버가 내용을 나눠 보내는 스트리밍이나 클라이언트가 데이터를 읽는 속도도 영향을 줘요. Waiting과 Content Download를 별도로 비교해요."
          ]
        },
        {
          "title": "Resource Timing으로 같은 요청을 재요",
          "paragraphs": [
            "Resource Timing은 브라우저가 자원을 가져온 시점을 제공하는 API예요. 시작·종료 시각을 빼면 DNS·연결·본문 수신 시간을 계산할 수 있어요. 아래 코드는 사이트의 이미지를 한 번 요청하고 그 요청의 측정값만 출력해요.",
            "responseStart - requestStart는 요청 시작부터 첫 바이트까지예요. 요청 전송 시간도 포함하므로 전송 이후를 재는 DevTools의 Waiting과 정확히 같지는 않아요.",
            "교차 출처 자원은 Timing-Allow-Origin 응답 헤더가 없으면 상세 시각이 0으로 제한될 수 있어요. 이런 0을 실제 0ms로 해석하면 안 돼요. 예제는 같은 출처의 이미지를 사용해요."
          ],
          "codeLabel": "실행 예제 · 이 학습 페이지의 Console에서 이미지 요청 측정하기",
          "code": "(async () => {\n  const url = new URL('/lcp-sample.png', location.origin);\n  url.searchParams.set('timing', String(performance.now()));\n  let observer;\n  const measured = new Promise(resolve => {\n    observer = new PerformanceObserver(list => {\n      const entry = list.getEntries().find(item => item.name === url.href);\n      if (entry) resolve(entry);\n    });\n    observer.observe({ type: 'resource' });\n  });\n\n  try {\n    const response = await fetch(url.href, { cache: 'no-store' });\n    if (!response.ok) throw new Error('이미지 요청 실패: ' + response.status);\n    await response.arrayBuffer();\n    const entry = await measured;\n    console.log('Network에서 찾을 URL:', url.href);\n    console.table({\n      dns: entry.domainLookupEnd - entry.domainLookupStart,\n      connection: entry.connectEnd - entry.connectStart,\n      requestToFirstByte: entry.responseStart - entry.requestStart,\n      download: entry.responseEnd - entry.responseStart,\n      total: entry.duration,\n    });\n  } finally {\n    observer.disconnect();\n  }\n})();",
          "codeResult": "요청 URL 한 줄과 dns·connection·requestToFirstByte·download·total의 밀리초(ms) 값이 나와요. dns와 connection은 연결 재사용으로 0일 수 있어요. 이 URL로 Network 행을 찾으면 같은 요청을 비교할 수 있어요."
        }
      ],
      "exercise": {
        "title": "같은 자원을 다른 네트워크 조건에서 비교하기",
        "prompt": "「Resource Timing으로 같은 요청을 재요」의 실행 코드를 두 번 사용해요. 한 번은 제한 없이, 한 번은 네트워크 제한을 적용해요. 코드가 출력한 URL로 두 기록을 구분해요.",
        "steps": [
          "Network를 연 상태에서 실행 코드를 Console에 붙여 넣어요. 이미지 본문 수신이 끝나고 URL과 시간 표가 출력될 때까지 기다려요.",
          "Network의 검색 필터에 lcp-sample.png를 입력하고, 출력된 timing 쿼리와 같은 요청을 선택해요. Timing의 Waiting·Content Download와 Console의 시간 표를 기록해요.",
          "Network의 제한 목록에서 Fast 3G 등 사용 가능한 제한 프로필 하나를 선택해요. 같은 코드를 다시 실행하고 새 URL의 요청과 시간 표를 기록해요.",
          "제한을 No throttling으로 되돌려요. 두 기록에서 바뀐 구간을 적고, requestToFirstByte와 Waiting의 시작점이 같은지 설명해요."
        ],
        "answer": [
          "두 요청은 timing 쿼리가 다르므로 각 URL로 Network 행과 Console 표를 연결할 수 있어요. URL을 연결하지 않고 가장 마지막 요청끼리 비교하면 다른 요청을 섞을 수 있어요.",
          "네트워크 지연은 첫 바이트 대기를, 대역폭 제한은 본문 수신 시간을 늘릴 수 있어요. 실제 수치는 캐시·연결 재사용·브라우저 상태의 영향을 받으므로 특정 증가 폭을 정답으로 삼지 않아요.",
          "requestToFirstByte에는 요청 전송 시간이 포함돼요. DevTools Waiting은 전송 이후 구간이어서 값이 같을 필요는 없어요. DNS·연결이 0이면 연결 재사용 등 생략 조건을 함께 확인해요.",
          "브라우저 Waiting이 800ms이고 서버 핸들러가 60ms였다는 기록만으로 나머지 740ms를 전부 네트워크 지연이라고 단정할 수는 없어요. 같은 요청인지와 서버 측 측정 범위·프록시 대기도 확인해야 해요."
        ],
        "kind": "devtools",
        "preparation": [
          "이 학습 페이지를 Chrome 또는 Edge에서 열고 개발자 도구의 Network와 Console을 준비해요.",
          "학습 사이트가 제공하는 /lcp-sample.png를 사용해요. 별도의 API·이미지 파일을 만들 필요는 없어요.",
          "처음에는 Network의 제한을 No throttling으로 두고, 비교 뒤에도 이 설정으로 되돌려요. 코드는 읽기용 GET만 보내요."
        ],
        "expected": "이름이 timing 쿼리로 구분되는 두 이미지 요청과 각각의 시간 표가 생겨요. 같은 URL의 Network 기록과 표를 짝지어 비교하고 측정 시작점 차이를 설명하면 완료예요. 특정 시간이나 증가 폭은 정답이 아니에요."
      },
      "checks": [
        {
          "question": "TTFB가 1초면 서버 함수도 1초 동안 실행된 건가요?",
          "answer": "서버 실행 시간만으로 해석할 수는 없어요. 네트워크·프록시 대기가 섞일 수 있고, 지표 정의에 따라 연결 시간도 포함해요. 측정 시작점과 끝을 먼저 확인해요."
        },
        {
          "question": "Resource Timing에서 DNS가 0ms면 조회가 아주 빨랐다는 뜻인가요?",
          "answer": "캐시나 연결 재사용으로 조회가 생략됐을 수 있어요. 교차 출처 상세 시각이 공개되지 않은 경우도 있어요. 0이 나온 조건을 함께 확인해요."
        }
      ],
      "sources": [
        {
          "title": "Chrome DevTools — Timing breakdown phases",
          "url": "https://developer.chrome.com/docs/devtools/network/reference#timing-explanation"
        },
        {
          "title": "W3C — Resource Timing",
          "url": "https://www.w3.org/TR/resource-timing/"
        },
        {
          "title": "web.dev — Time to First Byte",
          "url": "https://web.dev/articles/ttfb"
        },
        {
          "title": "MDN — Timing-Allow-Origin",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Timing-Allow-Origin"
        }
      ]
    },
    {
      "slug": "server-observability",
      "number": "3.3",
      "title": "서버 측 관측과 연결하기",
      "scenario": "브라우저 요청은 620ms 걸렸는데 서버 로그에는 85ms라고 나와요. 두 기록이 같은 요청인지, 그 사이 어디에서 기다렸는지 어떻게 확인할까요?",
      "summary": "요청 ID로 기록을 연결하고, 각 시간이 포함하는 구간을 확인하면 지연 위치를 좁힐 수 있어요.",
      "goal": "같은 요청의 브라우저·게이트웨이·앱 기록을 연결해 다음 조사 구간을 고를 수 있어요.",
      "prerequisites": [
        {
          "id": "network/request-timing",
          "reason": "브라우저의 Waiting이 서버 함수 실행 시간과 다르다는 점을 적용해요."
        }
      ],
      "duration": 30,
      "objectives": [
        "요청 ID로 브라우저와 서버 기록 연결하기",
        "서버·프록시 시간의 포함 관계 확인하기",
        "Server-Timing과 분산 추적의 역할 구분하기"
      ],
      "sections": [
        {
          "title": "요청 ID와 추적 정보로 기록을 연결해요",
          "paragraphs": [
            "같은 URL이라도 재시도·주기적 조회·다른 사용자의 요청일 수 있어요. URL과 비슷한 시각만으로는 같은 요청이라고 확정하기 어려워요.",
            "서버가 응답 헤더에 요청 ID를 주고 로그에도 같은 ID를 남기면 기록을 연결할 수 있어요. Network에서 확인한 ID로 서버 로그를 찾아보는 방식이에요.",
            "여러 서비스의 호출 관계까지 보려면 분산 추적을 사용할 수 있어요. 전체 처리 흐름인 trace 안에 개별 작업을 나타내는 span을 기록해 연결해요. 요청 ID 하나만으로 부모·자식 관계가 자동 생성되지는 않아요.",
            "W3C(World Wide Web Consortium)의 Trace Context는 서비스 사이에 추적 정보를 전달하는 표준이에요. traceparent 헤더가 trace ID와 부모 정보를 전달해요. 각 서비스가 이 정보를 읽고 전파하며 span을 기록해야 전체 호출 관계를 볼 수 있어요."
          ]
        },
        {
          "title": "측정 구간의 시작·끝과 포함 관계를 확인해요",
          "paragraphs": [
            "서버의 50ms가 핸들러 실행 시간이라면, 요청을 받기 전 프록시 대기나 응답을 모아 두는 버퍼링은 빠졌을 수 있어요. 핸들러는 해당 요청을 처리하는 서버 함수예요. 브라우저는 이 함수 바깥의 시간도 기다려요.",
            "요청을 받아 뒤쪽 서버로 전달하는 게이트웨이도 확인해요. 전체 처리 시간과 뒤쪽 서버(upstream)에 연결하고 첫 응답·본문을 받는 시간을 비교하면 지연 위치를 좁힐 수 있어요.",
            "브라우저 900ms에서 서버 50ms를 빼고 나머지를 전부 네트워크 지연이라고 부르기는 어려워요. 같은 요청인지, 두 측정 구간이 어디서 시작하고 끝나는지 먼저 확인해요.",
            "서로 다른 컴퓨터의 시계가 정확히 같다고 가정하지 않아요. 절대 시각끼리 바로 빼기보다 각 구간의 지속 시간과 호출 관계를 비교해요."
          ]
        },
        {
          "title": "Server-Timing으로 서버 구간을 읽어요",
          "paragraphs": [
            "Server-Timing은 서버의 측정값을 응답 헤더로 전달하는 방법이에요. db·app 같은 이름과 밀리초 단위 지속 시간을 보내면 개발 도구나 Performance API에서 확인할 수 있어요.",
            "지표 이름과 포함 관계는 애플리케이션이 정해요. app 85ms 안에 db 24ms가 포함됐다면 둘을 더하지 않아요.",
            "교차 출처의 상세 타이밍 접근에는 Timing-Allow-Origin을 검토해요. fetch 코드에서 X-Request-ID 같은 응답 헤더를 읽으려면 Access-Control-Expose-Headers 설정이 필요할 수 있어요.",
            "측정값과 요청 ID에는 세션 토큰이나 개인정보를 넣지 않아요. 브라우저에 공개할 관측 정보의 범위를 정해요."
          ],
          "codeLabel": "읽는 예제 · 동일한 가상 요청의 응답 헤더와 측정 기록",
          "code": "HTTP/1.1 200 OK\nX-Request-ID: demo-request-42\nServer-Timing: app;dur=85, db;dur=24\nTiming-Allow-Origin: https://app.example.com\nAccess-Control-Expose-Headers: X-Request-ID\n\n// 관측 관련 헤더만 표시했어요. CORS 허용 설정은 별도로 필요해요.\n// 브라우저 Waiting: 620ms, 요청 ID: demo-request-42\n// 게이트웨이 동일 요청: total 570ms, queue 450ms\n// 애플리케이션 동일 요청: app 85ms (db 24ms 포함)\n// → 게이트웨이 큐에서 450ms 기다린 이유부터 조사해요.",
          "codeResult": "db 24ms는 app 85ms에 포함돼요. queue 450ms는 제시된 가장 큰 관측 구간이므로, 게이트웨이의 대기 원인을 다음 조사 대상으로 고를 근거가 돼요. 실제 서버를 호출한 기록은 아니에요."
        }
      ],
      "exercise": {
        "title": "다음에 조사할 구간 정하기",
        "prompt": "「Server-Timing으로 서버 구간을 읽어요」의 기록을 사용해요. 브라우저 Waiting 620ms, 게이트웨이 total 570ms·queue 450ms, 앱 app 85ms·db 24ms예요.",
        "steps": [
          "각 기록의 요청 ID가 같은지 확인하고, app과 db를 더해야 하는지 측정 계약으로 판단해요.",
          "Waiting 620ms만으로 데이터베이스가 지연 원인이라고 확정할 수 있는지 적어요.",
          "다음에 조사할 구간 하나와 근거 수치를 적어요. 실제 조사를 실행하는 대신 대기 요청 수·동시 처리 한도·연결 가용성 중 확인할 지표 두 개를 골라요.",
          "요청 ID가 없었다면 어떤 결론을 확정할 수 없는지 적고 해설과 비교해요."
        ],
        "answer": [
          "db가 app에 포함되므로 더하면 같은 시간을 두 번 세게 돼요. 이 기록의 앱 처리 시간은 85ms예요.",
          "Waiting에는 여러 구간이 섞여 있어 데이터베이스가 원인이라고 단정할 수 없어요. 제시된 기록에서는 게이트웨이 큐 대기 450ms가 가장 큰 관측 구간이에요.",
          "게이트웨이의 대기 요청 수·동시 처리 한도를 확인할 수 있어요. 뒤쪽 서버로 연결할 자리가 부족한지, 서버가 요청을 받아들일 여유가 있는지, 같은 시간대 트래픽이 늘었는지도 비교해요.",
          "요청 ID가 없으면 URL과 시각이 비슷해도 같은 요청이라고 확정하기 어려워요. 브라우저의 지연을 그 서버 기록으로 설명할 수 있다는 결론은 가설로 남겨요."
        ],
        "kind": "reasoning",
        "preparation": [
          "서버 접근 권한이나 추적 도구는 필요하지 않아요. 본문 코드 블록의 가상 기록만 사용해요.",
          "모든 요청 ID는 demo-request-42이고, 시간 단위는 ms예요. app 85ms 안에 db 24ms가 포함됐다는 측정 계약이에요."
        ],
        "expected": "db를 중복 합산하지 않고 앱 처리 시간을 85ms로 읽어요. 가장 큰 관측 구간인 queue 450ms를 다음 조사 대상으로 고르고 확인할 지표 두 개를 적으면 완료예요."
      },
      "checks": [
        {
          "question": "Server-Timing의 db와 app은 더하면 전체 시간이 되나요?",
          "answer": "각 지표의 포함 관계를 확인해야 해요. app이 db를 포함하거나 구간이 서로 겹칠 수 있어요. 시작·끝을 어떻게 측정했는지 서버 계측 정의와 비교해요."
        },
        {
          "question": "traceparent를 보내면 모든 서비스 로그가 자동으로 연결되나요?",
          "answer": "각 서비스가 추적 정보를 읽고 전달하며 span을 기록하도록 설정해야 해요. 기록을 수집하고 조회하는 시스템도 필요해요."
        }
      ],
      "sources": [
        {
          "title": "W3C — Server Timing",
          "url": "https://www.w3.org/TR/server-timing/"
        },
        {
          "title": "W3C — Trace Context",
          "url": "https://www.w3.org/TR/trace-context/"
        },
        {
          "title": "MDN — Access-Control-Expose-Headers",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers"
        }
      ]
    }
  ]
};
