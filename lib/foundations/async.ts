import type { Chapter } from "./types";

export const asyncChapter: Chapter = {
  "slug": "async",
  "number": 1,
  "title": "비동기 실행과 동시성",
  "description": "기다리는 동안 실행되는 코드를 추적하고, 최신 요청만 화면에 반영하는 방법을 연습해요.",
  "priority": "최우선",
  "lessons": [
    {
      "slug": "execution-model",
      "number": "1.1",
      "title": "자바스크립트 실행 모델",
      "duration": 20,
      "summary": "await는 함수의 나머지 실행을 미뤄요. 기다리기 전에 시작한 동기 계산은 메인 스레드를 계속 써요.",
      "objectives": [
        "동기·비동기·병렬 실행 구분하기",
        "Promise 생성자와 await 전후의 출력 순서 추적하기",
        "async 함수에서도 입력을 막는 코드 찾기"
      ],
      "sections": [
        {
          "title": "비동기는 결과를 기다리는 방식이에요",
          "paragraphs": [
            "동기·비동기는 작업 완료를 기다리는 방식이고, 병렬은 여러 실행 주체가 일하는 방식이에요. 서로 다른 기준이므로 비동기 코드를 썼다고 병렬로 실행되는 것은 아니에요.",
            "메인 스레드는 브라우저에서 자바스크립트와 화면 갱신 작업을 처리하는 실행 흐름이에요. 함수 호출은 콜 스택에 쌓이고, 끝난 호출부터 빠져나와요. 같은 스레드에서는 실행 중인 동기 코드가 끝나야 다른 이벤트 콜백을 처리할 수 있어요.",
            "브라우저가 네트워크 요청을 진행하는 동안 메인 스레드는 다른 일을 할 수 있어요. 다만 응답을 받은 뒤 실행하는 자바스크립트 콜백은 다시 메인 스레드를 써요."
          ],
          "table": {
            "caption": "동기·비동기·병렬을 구분하는 기준",
            "headers": [
              "구분",
              "판단 기준",
              "예"
            ],
            "rows": [
              [
                "동기",
                "호출한 함수가 끝나야 호출자의 다음 코드가 실행돼요.",
                "배열 정렬 함수가 반환할 때까지 다음 문장이 기다려요."
              ],
              [
                "비동기",
                "작업이 끝나기 전에 제어를 돌려줘요. 결과는 나중에 처리해요.",
                "fetch로 요청을 시작하고, 응답을 기다리는 동안 다른 코드를 실행해요."
              ],
              [
                "병렬",
                "여러 실행 주체가 실제로 같은 시간에 일해요.",
                "실행 자원이 허용하면 메인 스레드와 Web Worker가 동시에 계산해요."
              ]
            ]
          }
        },
        {
          "title": "Promise가 완료돼도 then은 나중에 실행돼요",
          "paragraphs": [
            "Promise의 상태는 대기 중인 pending에서 성공한 fulfilled나 실패한 rejected로 한 번 바뀌어요. resolve에 다른 Promise를 넘기면 그 Promise의 결과를 따라요. 그래서 resolve를 호출했다고 바로 fulfilled가 되는 것은 아니에요.",
            "new Promise에 넘기는 함수인 executor는 즉시 실행돼요. 반면 then에 등록한 콜백은 현재 동기 코드가 끝난 뒤 실행돼요. Promise가 이미 완료됐어도 같아요.",
            "async 함수는 첫 await 전까지 동기적으로 실행되고 Promise를 반환해요. await 뒤의 코드는 기다린 값이 준비되면 마이크로태스크라는 별도 처리 순서로 재개돼요. 이 순서는 다음 차시에서 살펴봐요.",
            "아래 코드는 executor와 async 함수의 실행 시점을 비교해요. 전체를 함수 범위로 감싸 같은 콘솔에 여러 번 붙여넣어도 변수 이름이 충돌하지 않아요."
          ],
          "codeLabel": "콘솔 실행 · await 전후 로그",
          "code": "(() => {\n  console.log('A');\n  const p = new Promise(resolve => {\n    console.log('B');\n    resolve(42);\n  });\n  async function read() {\n    console.log('C');\n    const value = await p;\n    console.log('E', value);\n  }\n  read();\n  console.log('D');\n})();",
          "codeResult": "코드가 남기는 로그는 A → B → C → D → E 42 순서예요. 콘솔이 별도로 표시하는 반환값 undefined는 실습 로그에 포함하지 않아요."
        },
        {
          "title": "async를 붙여도 동기 계산은 그대로예요",
          "paragraphs": [
            "await는 해당 함수의 나머지 실행을 미뤄요. 그동안 메인 스레드는 다른 작업을 처리할 수 있어요. 반대로 while 루프가 2초 동안 메인 스레드를 쓰면 입력 이벤트와 화면 갱신 작업도 기다려요.",
            "await expensiveCalculation()은 먼저 expensiveCalculation()을 호출해요. 이 함수의 동기 계산이 끝난 뒤에야 반환값을 기다려요. async와 await만으로 계산이 워커 같은 별도 실행 환경으로 옮겨지지는 않아요."
          ]
        }
      ],
      "exercise": {
        "title": "await 전후의 출력 순서 비교하기",
        "prompt": "콘솔에 코드를 붙여넣기 전에 예상 순서를 적어요. 첫 실행이 끝나면 await p를 await 42로 바꿔 다시 비교해 봐요.",
        "steps": [
          "예상 순서를 적은 뒤 전체 코드를 콘솔에 붙여넣고 실행해요.",
          "A·B·C·D·E 로그를 순서대로 읽고, 각 로그가 await 전후 중 어디에 있는지 표시해요.",
          "E 42까지 나온 뒤 await p를 await 42로 바꾼 전체 코드를 다시 실행해요. 두 실행에서 D와 E의 순서를 비교해요."
        ],
        "answer": [
          "출력은 A → B → C → D → E 42 순서예요. B는 Promise 생성자의 executor 안에서, C는 첫 await 전에 동기적으로 실행돼요.",
          "await 42도 나머지 실행을 미뤄요. 그래서 D가 E보다 먼저 나와요. 값이 준비된 시점과 그 값을 처리하는 코드의 실행 시점은 다를 수 있어요."
        ],
        "kind": "console",
        "preparation": [
          "브라우저에서 이 차시를 열고 개발자 도구의 Console 탭을 열어요.",
          "‘콘솔 실행 · await 전후 로그’의 코드를 전체 복사해요. 외부 요청이나 앱 함수 없이 실행돼요."
        ],
        "expected": "두 실행 모두 A → B → C → D → E 42 순서로 나와요. executor의 B와 첫 await 전의 C는 동기 실행이고, E는 await 뒤에 재개된 실행이라고 설명하면 돼요."
      },
      "checks": [
        {
          "question": "1초짜리 for 루프를 Promise로 감싸면 화면이 반응할까요?",
          "answer": "executor 안의 루프는 그대로 동기 실행돼요. 그동안 화면이 멈출 수 있어요. 계산을 나누거나 다른 실행 환경으로 옮기는 작업이 필요해요."
        },
        {
          "question": "fetch를 두 번 시작하면 자바스크립트 코드도 병렬로 실행되나요?",
          "answer": "네트워크 작업은 겹쳐 진행될 수 있어요. 같은 메인 스레드의 자바스크립트 콜백은 한 번에 하나씩 실행돼요."
        }
      ],
      "sources": [
        {
          "title": "MDN · JavaScript execution model",
          "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model"
        },
        {
          "title": "MDN · await",
          "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await"
        }
      ],
      "scenario": "큰 배열을 처리하는 함수에 async를 붙였는데도 버튼이 한동안 반응하지 않아요. 계산 앞에 await를 붙이면 달라질까요?",
      "goal": "Promise와 await가 있는 코드에서 동기 구간과 재개 구간을 나눠 출력 순서를 설명할 수 있어요.",
      "prerequisites": []
    },
    {
      "slug": "event-loop",
      "number": "1.2",
      "title": "이벤트 루프",
      "duration": 25,
      "playground": "event-loop",
      "summary": "이 코드에서는 동기 실행 뒤에 마이크로태스크를 처리하고 타이머 콜백을 실행해요. 로그만으로 페인트 시점까지 알 수는 없어요.",
      "objectives": [
        "동기 코드·마이크로태스크·타이머의 출력 순서 추적하기",
        "실행 중 추가된 마이크로태스크의 처리 시점 설명하기",
        "콜백 실행 순서와 화면 갱신 시점 구분하기"
      ],
      "sections": [
        {
          "title": "타이머와 Promise는 다른 순서로 처리해요",
          "paragraphs": [
            "태스크는 타이머 콜백이나 사용자 입력 처리를 실행하는 작업 단위예요. Promise의 then 콜백과 queueMicrotask 콜백은 마이크로태스크로 처리해요. 같은 함수에서 등록해도 어느 종류의 작업인지에 따라 실행 순서가 달라져요.",
            "setTimeout의 0ms는 즉시 실행하라는 뜻이 아니에요. 지연 조건을 만족한 뒤 타이머 태스크를 실행할 수 있다는 뜻이에요. 현재 코드와 다른 작업 때문에 더 늦어질 수 있어요.",
            "브라우저에는 입력·타이머·네트워크 등 여러 태스크 소스와 큐가 있어요. 모든 작업을 하나의 선입선출 큐로 보면 순서를 잘못 예측할 수 있어요. 이 차시에서는 한 동기 구간에서 등록한 마이크로태스크와 타이머를 비교해요."
          ]
        },
        {
          "title": "체크포인트에서는 마이크로태스크 큐를 비워요",
          "paragraphs": [
            "마이크로태스크 체크포인트는 대기 중인 마이크로태스크를 처리하는 시점이에요. 대표적으로 태스크 실행 뒤에 있어요. 마이크로태스크가 새 마이크로태스크를 추가하면 그 작업까지 계속 처리해요.",
            "스크립트 실행을 정리할 때처럼 다른 체크포인트도 있어요. 타이머 직전에 한 번만 검사하는 규칙은 아니에요.",
            "마이크로태스크를 계속 추가하면 입력과 화면 갱신이 늦어질 수 있어요. await Promise.resolve()를 반복해도 다음 태스크에 실행 기회를 넘기지는 못해요."
          ]
        },
        {
          "title": "로그 한 줄마다 화면을 그리지는 않아요",
          "paragraphs": [
            "브라우저는 화면을 갱신할 시점과 문서 상태를 고려해 렌더링 작업을 해요. 태스크와 마이크로태스크를 처리했다고 매번 페인트하는 것은 아니에요. 백그라운드 탭인지, 한 프레임에 쓸 시간이 얼마나 남았는지도 영향을 줘요.",
            "requestAnimationFrame, 줄여서 rAF의 콜백은 렌더링 갱신 과정에 맞춰 실행돼요. 타이머와 rAF 중 무엇이 항상 먼저라고 로그 한 번으로 정할 수는 없어요. 실제 화면 변화는 개발자 도구의 Performance 기록과 프레임을 함께 봐요."
          ]
        }
      ],
      "exercise": {
        "title": "예상한 순서와 실행 로그 비교하기",
        "prompt": "아직 코드 실습으로 이해도를 확인하지 않은 주제예요. 이 실습의 실제 출력과 예상 순서를 비교하고, 각 콜백이 실행된 이유를 설명해 봐요.",
        "steps": [
          "A부터 G까지 동기 구간과 나중에 실행할 콜백으로 나눠 봐요.",
          "예상 순서를 선택하고 ‘코드 실행하기’를 눌러요. 화면의 실행 기록과 예상 순서를 비교해요.",
          "순서가 달랐다면 Promise.then·await 이후·queueMicrotask가 등록된 위치를 다시 찾아봐요. 다시 비교하려면 순서를 선택한 뒤 ‘코드 다시 실행하기’를 눌러요."
        ],
        "answer": [
          "동기 코드가 먼저 끝나고, 체크포인트에서 대기 중인 마이크로태스크를 처리해요. 그 안에서 추가된 마이크로태스크도 다음 타이머 태스크 전에 처리해요.",
          "실습 결과의 해설에서 각 로그의 실행 이유를 비교할 수 있어요. 이 기록은 자바스크립트 실행 순서를 보여 줘요. 화면에 픽셀을 그리는 페인트 시점은 따로 관찰해야 해요."
        ],
        "kind": "browser",
        "preparation": [
          "이 페이지 아래의 ‘출력 순서 예측하기’ 실습으로 이동해요. 코드 실행과 로그 확인은 페이지 안에서 진행해요.",
          "코드의 A부터 G까지 읽고, 실행 전에 출력 순서 하나를 선택해요."
        ],
        "expected": "실행 기록에 A부터 G까지 7개 로그가 나타나요. 예상과 실제 순서를 비교하고, 각 로그를 동기 실행·마이크로태스크·타이머 태스크로 구분해 이유를 설명하면 돼요. 페인트 시점은 이 기록만으로 판단하지 않아요."
      },
      "checks": [
        {
          "question": "setTimeout(fn, 0)은 꼭 0ms 뒤에 실행되나요?",
          "answer": "더 늦어질 수 있어요. 현재 실행 중인 코드와 마이크로태스크, 다른 작업, 브라우저의 타이머 제한이 실행 시점에 영향을 줘요."
        },
        {
          "question": "완료된 Promise를 await하면 화면을 그릴 기회가 생기나요?",
          "answer": "보장되지 않아요. await 뒤의 코드는 마이크로태스크로 재개돼요. 이 큐를 계속 채우면 화면 갱신이 늦어질 수 있어요."
        }
      ],
      "sources": [
        {
          "title": "WHATWG · Event loops",
          "url": "https://html.spec.whatwg.org/multipage/webappapis.html#event-loops"
        },
        {
          "title": "MDN · Using microtasks",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide"
        }
      ],
      "scenario": "같은 함수에서 0ms 타이머와 Promise 콜백을 등록했어요. 타이머를 먼저 등록했는데도 Promise 로그가 먼저 나와요.",
      "goal": "마이크로태스크가 등록된 순서를 근거로 실습 코드의 출력 순서를 설명할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/execution-model",
          "reason": "Promise 콜백과 await 전후에 어느 코드가 동기적으로 실행되는지 먼저 구분해요."
        }
      ]
    },
    {
      "slug": "race-conditions",
      "number": "1.3",
      "title": "경쟁 상태와 결과 반영",
      "duration": 30,
      "playground": "race",
      "summary": "최신 요청만 결과·오류·로딩을 바꾸게 해요. 응답을 가공하는 작업이 끝난 뒤에도 같은 조건을 확인해요.",
      "objectives": [
        "결과·오류·로딩에 같은 요청 검사 적용하기",
        "문서 ID와 편집 버전으로 저장 응답 구분하기",
        "후속 비동기 작업이 끝난 뒤 반영 조건 다시 확인하기"
      ],
      "sections": [
        {
          "title": "마지막 응답보다 최신 요청이 중요해요",
          "paragraphs": [
            "요청을 보낸 순서와 응답이 도착하는 순서는 다를 수 있어요. A가 900ms 걸리고, 곧이어 시작한 B가 200ms 걸리면 B가 먼저 끝날 수 있어요. 도착하는 대로 반영하면 뒤늦은 A가 최신 검색 결과를 덮어써요.",
            "요청마다 번호를 붙이면 지금 화면을 바꿀 요청인지 구분할 수 있어요. 성공 결과뿐 아니라 catch의 오류와 finally의 로딩 종료에도 같은 검사가 필요해요. 이전 요청의 finally가 아직 진행 중인 새 요청의 로딩을 꺼 버릴 수도 있기 때문이에요.",
            "다음 코드는 흐름을 읽는 예제예요. fetchDocument는 문서 요청, transform은 후속 변환, set*는 화면 상태 변경을 맡는 앱 함수라고 가정해요. 이 함수들은 아래 코드에 구현되어 있지 않아요. 실행은 페이지 아래의 모의 검색 실습에서 확인해요."
          ],
          "codeLabel": "읽는 예제 · 최신 요청 검사",
          "code": "let latest = 0;\nasync function load(documentId) {\n  const requestId = ++latest;\n  const ownsState = () => requestId === latest;\n  setLoading(true);\n  setError(null);\n  try {\n    const raw = await fetchDocument(documentId);\n    const result = await transform(raw);\n    if (ownsState()) setResult(result);\n  } catch (error) {\n    if (ownsState()) setError(error);\n  } finally {\n    if (ownsState()) setLoading(false);\n  }\n}\n// 화면을 떠나거나 현재 요청을 무효화할 때도 latest를 증가시킨다.",
          "codeResult": "fetchDocument와 transform이 끝난 뒤에도 requestId가 latest와 같을 때만 결과·오류·로딩을 바꿔요. 실제 앱에서는 화면을 떠날 때 latest를 증가시키는 정리 코드도 연결해요."
        },
        {
          "title": "같은 문서도 편집 버전은 달라요",
          "paragraphs": [
            "문서 ID는 어떤 문서인지, 편집 버전은 그 문서의 어떤 상태인지 나타내요. 문서 D의 버전 7을 저장하는 동안 버전 8로 편집했다고 해 볼게요. 버전 7의 저장 성공을 받았어도 버전 8까지 저장된 것은 아니에요.",
            "저장을 시작할 때 문서 ID·편집 버전·요청 번호와 저장할 내용의 사본을 함께 남겨요. 성공 응답은 해당 버전이 저장됐다는 사실로 기록해요. 현재 버전이 더 높으면 아직 저장할 변경이 남았다고 표시해요.",
            "요청 번호 검사는 화면 반영을 보호해요. 서버가 데이터를 쓰는 순서까지 바꾸지는 않아요. 서버 저장도 보호하려면 예상 버전이 맞을 때만 쓰는 조건 같은 별도 정책이 필요해요."
          ]
        },
        {
          "title": "화면에 반영하기 직전에 다시 확인해요",
          "paragraphs": [
            "응답을 받은 뒤에도 본문 읽기, 이미지 디코딩, 워커 계산이 남아 있을 수 있어요. 첫 응답 때만 최신 요청인지 검사하면 그사이 바뀐 검색어나 문서를 놓쳐요. 추가 await가 끝난 뒤, 상태를 바꾸기 직전에 문서·버전·요청을 다시 확인해요.",
            "더 이상 필요 없는 작업은 가능한 구간에서 취소해요. 취소되지 않은 작업이 나중에 끝나면 그 결과를 무시해요. 컴포넌트가 사라졌을 때도 진행 중인 요청이 화면을 바꾸지 못하도록 처리해요."
          ]
        }
      ],
      "exercise": {
        "title": "결과·오류·로딩을 따로 관찰하기",
        "prompt": "세 가지 응답 상황을 실행하고, A의 완료 시점에 두 화면의 상태가 어떻게 달라지는지 비교해 봐요.",
        "steps": [
          "‘A는 느리게 성공하고 B는 빠르게 성공’을 선택하고 ‘A·B 모의 요청 시작’을 눌러요. 실행이 끝나면 완료 순서와 마지막 결과를 비교해요.",
          "‘A는 느리게 실패하고 B는 빠르게 성공’을 실행해요. A의 오류를 어느 화면이 반영했는지 기록해요.",
          "‘A가 먼저 끝나지만 최신 B는 아직 진행 중’을 실행해요. A가 끝난 직후 두 화면의 로딩 표시를 비교해요. 실행을 마친 뒤 로그의 finally 기록도 확인해요.",
          "응답 뒤의 transform이 늦게 끝나는 경우에도 상태를 바꾸기 직전 검사가 필요한 이유를 한 문장으로 적어요."
        ],
        "answer": [
          "A가 최신 요청이 아니면 성공·실패·finally 어느 쪽에서도 현재 화면을 바꾸지 않아요. 결과뿐 아니라 오류와 로딩도 같은 요청이 관리해야 해요.",
          "응답 이후의 변환 작업도 늦게 끝날 수 있어요. 그래서 실제 상태 갱신 직전까지 검사해요. 서버에 저장되는 순서를 보장하는 일은 별도로 다뤄요."
        ],
        "kind": "browser",
        "preparation": [
          "아래 ‘어떤 응답이 화면을 바꿀까요?’ 실습을 열어요. 응답은 타이머로 모의하며 서버로 요청하지 않아요.",
          "실습 중에는 이 탭을 활성화해 두어요. 타이머의 설정 시간과 실제 실행 시간은 다를 수 있으므로 실행 기록을 기준으로 비교해요."
        ],
        "expected": "최신 요청 검사 화면에는 마지막 요청인 B의 성공 결과가 남아요. A가 최신 요청이 아닌 동안에는 A의 결과·오류·finally가 이 화면을 바꾸지 않아요. 검사 없는 화면의 차이는 이번 실행 기록에서 확인해요."
      },
      "checks": [
        {
          "question": "같은 문서의 저장 응답이면 그대로 반영해도 되나요?",
          "answer": "저장하는 동안 같은 문서를 다시 편집했을 수 있어요. 응답이 확인한 버전과 현재 편집 버전을 비교해요."
        },
        {
          "question": "요청을 취소하면 요청 번호 검사는 빼도 되나요?",
          "answer": "후속 작업이 취소 신호를 무시하거나 이미 끝났을 수 있어요. 실제 상태를 바꾸기 전의 검사는 여전히 필요해요."
        }
      ],
      "sources": [
        {
          "title": "React · Fetching data with Effects",
          "url": "https://react.dev/reference/react/useEffect#fetching-data-with-effects"
        },
        {
          "title": "MDN · Using the Fetch API",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"
        }
      ],
      "scenario": "검색어를 A에서 B로 바꿨는데, B의 결과가 나온 뒤 다시 A의 결과가 보여요. 느리게 끝난 A 요청이 화면을 덮어썼어요.",
      "goal": "최신 요청만 결과·오류·로딩을 바꾸도록 상태 반영 조건을 작성할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/execution-model",
          "reason": "await 뒤에 재개되는 코드와 요청의 완료 시점이 다르다는 점을 알아야 해요."
        },
        {
          "id": "async/event-loop",
          "reason": "타이머와 비동기 콜백의 실제 순서를 로그로 관찰하는 방법을 사용해요."
        }
      ]
    },
    {
      "slug": "cancellation",
      "number": "1.4",
      "title": "요청 취소의 범위",
      "duration": 20,
      "summary": "abort는 취소 신호를 따르는 작업을 멈춰요. 서버가 이미 저장한 변경을 되돌리지는 않아요.",
      "objectives": [
        "fetch에 AbortSignal 전달하고 취소 처리하기",
        "요청·본문 읽기·후속 계산의 취소 범위 구분하기",
        "클라이언트 취소와 서버 작업 취소·롤백 구분하기"
      ],
      "sections": [
        {
          "title": "signal을 받은 API가 취소를 처리해요",
          "paragraphs": [
            "AbortController는 취소 신호인 signal을 만들어요. abort()를 호출하면 이 신호에 연결된 작업에 취소를 알려요. fetch에 signal을 넘기면 진행 중인 요청과 응답 본문 읽기를 중단할 수 있어요.",
            "한 번 취소한 signal은 다시 활성화되지 않아요. 이미 취소된 signal로 새 fetch를 시작해도 취소돼요. 재시도할 때는 새 AbortController를 만들어요.",
            "fetch는 404나 500 응답을 받았다는 이유만으로 실패 상태가 되지는 않아요. response.ok를 확인해 HTTP 오류를 처리해요. 화면에서는 사용자가 취소한 경우와 요청 자체가 실패한 경우를 구분해요.",
            "다음은 앱에 적용할 흐름을 읽는 예제예요. /api/document는 예시 주소이고, parseLater와 commit은 앱에서 구현할 변환·상태 변경 함수예요. 이 코드를 그대로 콘솔에 붙여넣는 실습은 진행하지 않아요."
          ],
          "codeLabel": "읽는 예제 · 취소된 결과 차단",
          "code": "async function load(url, signal) {\n  const response = await fetch(url, { signal });\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  const data = await response.json();\n  signal.throwIfAborted();\n  const result = await parseLater(data);\n  signal.throwIfAborted();\n  return result;\n}\nconst controller = new AbortController();\nload('/api/document', controller.signal)\n  .then(result => {\n    controller.signal.throwIfAborted();\n    commit(result); // 실제 앱에서는 요청·문서·버전도 검사\n  })\n  .catch(error => {\n    if (!controller.signal.aborted) console.error(error);\n  });\n// 취소 동작: controller.abort();",
          "codeResult": "취소되지 않은 요청의 결과만 commit에 전달해요. parseLater가 계속 실행되더라도 계산 뒤의 throwIfAborted 검사에서 취소를 확인하면 commit으로 넘어가지 않아요."
        },
        {
          "title": "후속 계산은 취소 신호를 직접 확인해요",
          "paragraphs": [
            "parseLater가 signal을 확인하지 않으면 abort()를 호출해도 내부 계산은 계속돼요. 위 코드는 계산 전후에 throwIfAborted()를 호출해 취소된 결과가 화면에 반영되는 것을 막아요. 취소된 신호라면 이 메서드가 예외를 일으켜 이후 실행을 멈춰요.",
            "계산 자체를 멈추려면 작업 내부에서도 취소 여부를 확인해야 해요. 긴 동기 루프가 메인 스레드를 쓰는 동안에는 취소 버튼의 이벤트도 처리할 수 없어요. 작업을 나누고 실행 기회를 넘기거나 워커로 옮기면 취소를 확인할 기회를 만들 수 있어요."
          ]
        },
        {
          "title": "서버의 저장 여부는 따로 확인해요",
          "paragraphs": [
            "브라우저가 응답 기다리기를 멈춰도 서버에는 주문이 만들어졌을 수 있어요. 서버가 연결 종료를 알아채고 작업을 멈추는지는 구현에 따라 달라요. 이미 확정한 변경을 연결 종료만으로 되돌리지는 않아요. 확정은 커밋, 되돌리기는 롤백이라고 불러요.",
            "서버에 취소 기능이 필요하면 취소할 수 있는 상태와 이미 완료된 상태를 정해요. 시간 초과 뒤 재시도할 때는 같은 작업을 나타내는 멱등성 키를 재사용해요. 이 키로 기존 결과를 확인하거나 같은 작업을 다시 요청할 수 있어요. 6장에서 이어서 다뤄요."
          ]
        }
      ],
      "exercise": {
        "title": "클라이언트와 서버의 시간선 나누기",
        "prompt": "클라이언트와 서버의 시간선을 두 줄로 그려요. 클라이언트가 기다리기를 멈춰도 주문이 저장되어 있을 수 있는 위치를 표시해 봐요.",
        "steps": [
          "클라이언트 줄에 요청 시작 → 헤더 도착 → 본문 읽기 → 변환 → 화면 반영을 적어요. 서버 줄에 요청 수신 → 처리 → 커밋 → 응답 전송을 적고, 두 줄의 요청·응답을 연결해요.",
          "본문을 읽는 중 abort한 경우와 parseLater가 시작된 뒤 abort한 경우를 나눠 표시해요. 각 경우에서 멈추는 작업과 계속될 수 있는 작업을 적어요.",
          "서버가 커밋했지만 클라이언트가 응답을 받기 전에 취소한 경우를 표시해요. 재시도 전에 어떤 정보로 같은 주문인지 확인할지 적어요."
        ],
        "answer": [
          "fetch와 본문 읽기는 전달받은 signal에 따라 취소할 수 있어요. 임의의 후속 계산은 자동으로 멈추지 않아요. 마지막 화면 반영 전에도 취소 여부와 현재 요청인지 확인해요.",
          "응답이 없다는 사실만으로 서버 저장 실패를 알 수는 없어요. 같은 작업의 멱등성 키로 기존 결과를 확인하거나 재시도해요. 새 작업으로 요청하면 같은 주문이 두 번 만들어질 수 있어요."
        ],
        "kind": "reasoning",
        "preparation": [
          "종이나 이 페이지의 학습 메모를 준비해요.",
          "서버가 주문을 저장한 뒤 응답을 보내는 상황을 가정해요. parseLater는 취소 신호를 확인하지 않는 변환 함수로 두어요."
        ],
        "expected": "본문 읽기는 전달된 signal로 중단할 수 있고, signal을 무시하는 parseLater는 계속될 수 있다고 구분해요. 서버 커밋은 클라이언트 취소만으로 되돌아가지 않으며, 재시도는 같은 멱등성 키로 처리 결과를 확인하거나 요청한다고 설명하면 돼요."
      },
      "checks": [
        {
          "question": "signal.aborted가 true면 서버 데이터도 이전 상태인가요?",
          "answer": "취소 신호가 전달됐다는 뜻이에요. 서버 작업이 멈췄는지, 저장한 변경을 되돌렸는지는 별도로 확인해야 해요."
        },
        {
          "question": "취소한 controller로 다시 요청해도 되나요?",
          "answer": "취소된 signal은 계속 취소 상태예요. 새 시도에는 새 AbortController를 만들어요."
        }
      ],
      "sources": [
        {
          "title": "MDN · AbortController.abort()",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort"
        },
        {
          "title": "MDN · AbortSignal",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal"
        }
      ],
      "scenario": "주문 요청을 보낸 뒤 취소 버튼을 눌렀어요. 브라우저는 응답을 기다리지 않는데 서버에는 주문이 생겼어요.",
      "goal": "취소 시점마다 멈출 수 있는 클라이언트 작업과 서버에서 따로 확인할 작업을 구분할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/execution-model",
          "reason": "await로 기다리는 구간과 메인 스레드를 쓰는 동기 계산을 구분해요."
        },
        {
          "id": "async/race-conditions",
          "reason": "취소 여부와 별개로 최신 요청의 결과인지 검사하는 이유를 사용해요."
        }
      ]
    },
    {
      "slug": "deduplication",
      "number": "1.5",
      "title": "중복 작업과 재시도",
      "duration": 30,
      "playground": "deduplication",
      "summary": "진행 중인 Promise만 공유해요. 성공하거나 실패하면 참조를 지워 다음 호출이 새 작업을 시작하게 해요.",
      "objectives": [
        "작업을 시작하기 전에 중복 요청 막기",
        "공통 자료 로딩과 화면별 후속 동작 분리하기",
        "실패한 Promise를 정리하고 같은 자료 다시 요청하기"
      ],
      "sections": [
        {
          "title": "자료는 같이 기다리고, 화면 동작은 따로 처리해요",
          "paragraphs": [
            "같은 문서가 필요한 두 화면은 진행 중인 Promise를 공유할 수 있어요. 그러면 자료 요청은 한 번만 보내고 두 화면이 같은 결과를 기다려요. 같은 결과를 기다리는 코드를 각각 소비자라고 불러요.",
            "어떤 요청이 같은 작업인지 구분하는 값이 키예요. 문서 ID·검색 조건·사용자 범위처럼 결과를 바꾸는 값을 키에 넣어요. 사용자 권한이 다른 데이터를 같은 키로 공유하지 않도록 해요.",
            "자료를 받은 뒤의 이동이나 모달 열기는 각 호출자가 처리해요. 공통 로딩 함수에 화면 이동까지 넣으면, 자료를 미리 읽기만 한 호출에서도 화면이 바뀔 수 있어요.",
            "다음은 함수 사이의 역할을 읽는 예제예요. fetchData·openPanel·showPreview·showError는 각각 앱의 자료 로딩·화면 열기·오류 처리 함수로 연결해요. 실제 공유와 재시도는 아래 모의 자료 로딩 실습에서 확인해요."
          ],
          "codeLabel": "읽는 예제 · 진행 중 요청 공유",
          "code": "const inFlight = new Map();\nfunction loadShared(key) {\n  if (inFlight.has(key)) return inFlight.get(key);\n  // 실행을 마이크로태스크로 미뤄 참조부터 등록한다.\n  const pending = Promise.resolve().then(() => fetchData(key));\n  const shared = pending.finally(() => {\n    if (inFlight.get(key) === shared) inFlight.delete(key);\n  });\n  inFlight.set(key, shared);\n  return shared;\n}\n// 각 호출자는 실패도 직접 처리한다.\nasync function onOpen(key) {\n  try { openPanel(await loadShared(key)); }\n  catch (error) { showError(error); }\n}\nasync function onPreview(key) {\n  try { showPreview(await loadShared(key)); }\n  catch (error) { showError(error); }\n}",
          "codeResult": "같은 key로 작업이 진행 중이면 같은 shared Promise를 반환해요. 작업이 끝나면 성공·실패에 관계없이 Map에서 참조를 지워 다음 호출이 새 작업을 시작하게 해요."
        },
        {
          "title": "요청을 보내기 전에 공유할 Promise를 등록해요",
          "paragraphs": [
            "fetchData를 먼저 실행하면 나중에 중복을 발견해도 이미 요청을 보냈을 수 있어요. 위 코드는 키를 먼저 확인하고 공유할 Promise를 등록해요. 실제 작업은 그다음 마이크로태스크에서 시작해요. 시작 과정의 동기 예외도 Promise 실패로 받을 수 있어요.",
            "작업이 성공하거나 실패하면 finally에서 진행 중 참조를 지워요. 실패한 Promise가 남아 있으면 다음 호출도 새 작업 없이 같은 실패를 받아요.",
            "finally는 새 Promise를 반환해요. 위 코드에서는 그 Promise를 shared에 담아 호출자에게 돌려줘요. 호출자가 이 체인의 실패까지 처리하면 처리되지 않은 Promise 오류를 피할 수 있어요."
          ]
        },
        {
          "title": "요청 공유와 최신 결과 반영을 함께 쓸 수 있어요",
          "paragraphs": [
            "동일 요청 공유, 최신 결과 반영, 완료 데이터 캐시는 각각 다른 문제를 해결해요. 같은 키의 작업을 공유하면서 화면마다 최신 결과인지 따로 검사할 수도 있어요.",
            "한 화면에서 자료가 필요 없어졌어도 다른 화면은 계속 기다릴 수 있어요. 그 화면의 결과만 무시할지, 공통 요청 전체를 취소할지 구분해요. 공통 요청을 취소하면 함께 기다리던 소비자도 실패할 수 있어요."
          ],
          "table": {
            "caption": "요청 상황에 따라 선택할 정책",
            "headers": [
              "상황",
              "적용할 정책",
              "별도로 확인할 조건"
            ],
            "rows": [
              [
                "두 화면이 같은 자료를 동시에 기다려요.",
                "진행 중 Promise를 키별로 공유해요.",
                "문서·검색 조건·사용자 권한이 같아야 해요."
              ],
              [
                "검색어가 A에서 B로 바뀌어요.",
                "현재 화면에는 최신 요청의 결과만 반영해요.",
                "결과·오류·로딩과 후속 변환 뒤에도 검사해요."
              ],
              [
                "완료한 자료를 다음 호출에서도 재사용해요.",
                "완료 데이터 캐시를 관리해요.",
                "만료·무효화·재요청 시점을 정해요."
              ]
            ]
          }
        }
      ],
      "exercise": {
        "title": "공통 로딩을 실패시킨 뒤 다시 요청하기",
        "prompt": "첫 공통 로딩을 실패시킨 뒤 같은 자료를 다시 요청해요. 요청 합계와 공통 작업 시작 횟수를 비교해 봐요.",
        "steps": [
          "‘첫 공통 로딩을 실패로 끝내기’를 선택하고 ‘메모·미리보기 요청 시작’을 눌러요.",
          "실행이 끝나면 두 화면의 요청 합계가 2, 공통 작업 시작 수가 1인지 확인해요. 두 화면의 실패 상태와 후속 동작이 실행되지 않은 로그도 확인해요.",
          "‘같은 자료 로딩 재시도’를 눌러요. 누적 요청 합계는 4, 공통 작업 시작 수는 2가 되는지 확인해요.",
          "재시도 완료 뒤 두 화면의 완료 기록을 비교해요. 한 번의 공통 로딩과 두 번의 화면별 처리가 어떻게 나뉘는지 설명해요."
        ],
        "answer": [
          "공통 작업은 한 번 시작해요. 기다리는 두 화면은 각각 같은 결과나 오류를 받아요. 실패하면 자료를 사용하는 후속 동작은 실행하지 않아요.",
          "실패한 Promise의 참조를 지웠기 때문에 재시도에서 새 로딩을 시작할 수 있어요. 로딩이 성공하면 두 화면은 자기 후속 동작을 각각 처리해요."
        ],
        "kind": "browser",
        "preparation": [
          "아래 ‘두 화면에서 같은 자료 요청하기’ 실습으로 이동해요. 자료 로딩과 화면별 동작은 타이머·상태·로그로 모의해요.",
          "이전에 실행했다면 ‘실습 기록 초기화’를 눌러요. 첫 공통 로딩 실패 옵션을 바꿔도 기록이 초기화돼요."
        ],
        "expected": "첫 실패 뒤 누적 요청/공통 작업 수는 2/1, 재시도 성공 뒤에는 4/2예요. 매 시도 두 호출의 Promise 참조가 같고, 성공한 시도에서 메모·미리보기 완료 처리가 각각 기록돼요."
      },
      "checks": [
        {
          "question": "완료된 Promise를 계속 보관해도 중복 방지인가요?",
          "answer": "완료된 결과까지 재사용하는 캐시가 돼요. 언제 새 데이터를 요청할지 별도 규칙이 필요해요."
        },
        {
          "question": "한 화면이 닫히면 공유 중인 요청을 취소해도 되나요?",
          "answer": "다른 화면도 같은 Promise를 기다리는지 먼저 확인해요. 닫힌 화면의 결과를 무시하는 것과 공통 요청을 취소하는 것은 다른 동작이에요."
        }
      ],
      "sources": [
        {
          "title": "MDN · Promise.finally()",
          "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally"
        },
        {
          "title": "MDN · Using promises",
          "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises"
        }
      ],
      "scenario": "메모와 미리보기 화면이 같은 문서를 동시에 요청해요. 두 요청을 하나로 합쳤는데, 한 번 실패한 뒤에는 다시 눌러도 같은 오류만 돌아와요.",
      "goal": "동일한 자료 요청이 진행 중일 때 Promise를 공유하고, 실패 뒤에는 새 로딩을 시작하도록 구현할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/execution-model",
          "reason": "Promise의 대기·성공·실패 상태와 콜백 실행 시점을 사용해요."
        },
        {
          "id": "async/race-conditions",
          "reason": "같은 요청을 공유하는 정책과 최신 요청만 반영하는 정책을 비교해요."
        }
      ]
    },
    {
      "slug": "responsiveness",
      "number": "1.6",
      "title": "긴 작업과 응답성",
      "duration": 25,
      "summary": "계산을 나누고 중간에 실행 기회를 넘기면 입력을 처리할 틈이 생겨요. 큰 계산은 데이터 전달 비용까지 따져 워커로 옮겨요.",
      "objectives": [
        "긴 동기 계산과 입력 지연의 관계 관찰하기",
        "태스크 사이에 실행 기회를 넘기는 루프 구현하기",
        "Worker의 DOM 접근 제약과 데이터 전달 비용 설명하기"
      ],
      "sections": [
        {
          "title": "긴 계산이 끝날 때까지 클릭도 기다려요",
          "paragraphs": [
            "긴 동기 계산이 메인 스레드를 쓰면 클릭 콜백과 스타일·레이아웃 작업이 늦어져요. 일부 합성 애니메이션이 계속 움직여도 입력을 바로 처리하고 있다는 뜻은 아니에요. Performance 기록에서 긴 태스크와 입력 처리 시점을 함께 봐요.",
            "먼저 불필요한 계산을 줄이고, 남은 작업을 작은 묶음으로 나눠요. 묶음 사이에 다른 작업이 실행될 기회를 주면 클릭에 더 빨리 반응할 수 있어요. 다만 나누고 예약하는 비용이 들어 전체 완료 시간은 더 길어질 수 있어요.",
            "아래 콘솔 코드는 40개 항목을 동기 방식과 분할 방식으로 차례로 처리해요. processOne은 항목마다 약 2ms 동안 메인 스레드를 쓰는 모의 계산이에요. 먼저 예약한 0ms 타이머가 전체 처리 전후 중 언제 실행됐는지 비교해요. 버튼 클릭이나 페인트 시점을 직접 측정하는 코드는 아니에요."
          ],
          "codeLabel": "콘솔 실행 · 동기와 분할 비교",
          "code": "void (async () => {\n  const items = Array.from({ length: 40 }, (_, index) => index);\n  const controller = new AbortController();\n\n  function processOne() {\n    const end = performance.now() + 2;\n    while (performance.now() < end) { /* 모의 동기 계산 */ }\n  }\n\n  async function processItems(mode) {\n    const events = [];\n    const started = performance.now();\n    const probe = new Promise(resolve => {\n      setTimeout(() => {\n        events.push('타이머');\n        console.log(mode, '타이머 지연(ms)',\n          Math.round(performance.now() - started));\n        resolve();\n      }, 0);\n    });\n\n    let sliceStart = performance.now();\n    for (const item of items) {\n      controller.signal.throwIfAborted();\n      processOne(item);\n      if (mode === '분할' && performance.now() - sliceStart >= 8) {\n        await new Promise(resolve => setTimeout(resolve, 0));\n        controller.signal.throwIfAborted();\n        sliceStart = performance.now();\n      }\n    }\n    events.push('처리 완료');\n    console.log(mode, '전체 처리(ms)',\n      Math.round(performance.now() - started));\n    await probe;\n    console.log(mode + ': ' + events.join(' → '));\n  }\n\n  await processItems('동기');\n  await processItems('분할');\n})().catch(console.error);",
          "codeResult": "동기: 처리 완료 → 타이머 / 분할: 타이머 → 처리 완료가 나와요. 밀리초 값은 장치와 실행 환경에 따라 달라요. 분할 처리의 전체 시간이 짧아져야 성공하는 실습은 아니에요."
        },
        {
          "title": "타이머 태스크로 실행 기회를 넘겨요",
          "paragraphs": [
            "위 코드의 8ms는 한 묶음의 목표 시간이에요. 장치와 작업에 맞게 조절할 수 있어요. 항목 하나가 200ms 걸린다면 그 항목 내부를 더 나누거나 워커로 옮겨야 해요.",
            "setTimeout으로 기다리면 다음 타이머 태스크를 거쳐 재개해요. 그사이 다른 작업이 실행될 수 있지만 페인트를 보장하지는 않아요. await Promise.resolve()는 마이크로태스크로만 이어지므로 같은 목적에 쓸 수 없어요.",
            "scheduler.yield()는 다른 작업에 실행 기회를 넘기기 위한 API예요. 사용할 브라우저의 지원 여부를 확인하고, 지원하지 않을 때 쓸 경로도 마련해요."
          ]
        },
        {
          "title": "Worker에는 계산에 필요한 데이터만 보내요",
          "paragraphs": [
            "Web Worker는 메인 스레드와 별도의 실행 환경에서 계산해요. DOM이나 window의 화면 조작 API에는 직접 접근할 수 없어요. 계산할 데이터를 보내고 결과를 받아 메인 스레드에서 화면을 갱신해요.",
            "워커를 쓴다고 항상 빨라지지는 않아요. 코어 수, 작업량, 데이터 전달 비용에 따라 효과가 달라져요. postMessage의 일반 데이터는 구조화 복제라는 방식으로 복사해 전달해요. 큰 데이터를 자주 복사하면 계산을 옮긴 이득이 줄 수 있어요.",
            "ArrayBuffer를 transfer 목록에 넣으면 복사 대신 소유권을 이전해요. 보낸 쪽의 버퍼는 분리되어 기존 데이터를 사용할 수 없어요. 결과 메시지에는 문서 ID·편집 버전·작업 ID도 넣어 늦게 도착한 결과인지 확인해요.",
            "다음은 두 파일의 메시지 전달 흐름을 읽는 예제예요. 실행하려면 main.js를 불러오는 HTML과 같은 출처에서 제공하는 sum-worker.js가 필요해요. 아래 콘솔 실습에서는 이 Worker 코드를 실행하지 않아요."
          ],
          "codeLabel": "읽는 예제 · Worker로 버퍼 이전",
          "code": "// main.js (브라우저)\nconst worker = new Worker('./sum-worker.js');\nconst values = new Float64Array([1, 2, 3]);\nworker.onmessage = ({ data }) => console.log(data.total);\nworker.postMessage({ values }, [values.buffer]);\n// 여기서 values.buffer는 이전되어 다시 사용할 수 없다.\n\n// sum-worker.js\nself.onmessage = ({ data }) => {\n  const total = data.values.reduce((sum, value) => sum + value, 0);\n  self.postMessage({ total });\n};",
          "codeResult": "버퍼를 받은 워커가 합계 6을 보내고 메인 스레드의 메시지 콜백이 출력해요. postMessage에서 버퍼를 이전한 뒤에는 메인 스레드의 기존 버퍼 데이터에 접근할 수 없어요."
        }
      ],
      "exercise": {
        "title": "동기와 분할 처리의 타이머 순서 비교하기",
        "prompt": "같은 40개 항목을 동기 방식과 분할 방식으로 처리해요. 0ms 타이머가 언제 실행되는지 확인하고, 전체 시간과 타이머 지연을 따로 비교해 봐요.",
        "steps": [
          "전체 코드를 콘솔에서 실행해요. 마지막 ‘분할: …’ 로그가 나올 때까지 기다려요.",
          "‘동기: …’와 ‘분할: …’의 처리 완료·타이머 순서를 비교해요. 동기 처리의 타이머가 전체 처리 뒤로 밀린 이유를 적어요.",
          "분할 기준인 >= 8을 >= 4로 바꿔 전체 코드를 다시 실행해요. 각 실행에서 타이머 지연과 전체 처리 시간을 별도로 비교해요.",
          "분할 기준을 줄여도 단일 실행의 전체 시간이 반드시 줄지는 않는 이유를 적어요. 실제 입력과 화면 갱신 지연은 별도의 Performance 기록으로 확인해야 한다는 점도 구분해요."
        ],
        "answer": [
          "동기 루프가 끝나기 전에는 같은 메인 스레드의 타이머 콜백도 실행되지 못해요. 분할 루프는 setTimeout을 기다리는 구간에서 타이머 태스크가 실행될 기회를 줘요.",
          "분할에는 타이머 예약과 재개 비용이 들어요. 전체 처리 시간이 늘어도 다른 태스크가 중간에 실행될 수 있어요. 워커를 검토할 때는 계산뿐 아니라 데이터 복사·전달과 결과 반영 비용도 비교해요."
        ],
        "kind": "console",
        "preparation": [
          "브라우저 개발자 도구의 Console 탭을 열어요. ‘콘솔 실행 · 동기와 분할 비교’ 코드를 전체 복사해요.",
          "처리가 끝날 때까지 이 탭을 활성화해 두어요. 코드는 브라우저 내장 API만 사용하며 네트워크 요청 없이 모의 계산을 실행해요."
        ],
        "expected": "동기 처리에서는 타이머가 전체 처리 뒤에, 분할 처리에서는 전체 처리 전에 실행돼요. 이 차이를 다음 태스크에 실행 기회를 넘겼는지로 설명할 수 있으면 돼요. 정확한 ms 값이나 클릭·페인트 시점은 이 순서만으로 보장하지 않아요."
      },
      "checks": [
        {
          "question": "긴 계산을 rAF 콜백에 넣으면 화면이 부드러워지나요?",
          "answer": "rAF 콜백도 메인 스레드에서 실행돼요. 그 안의 긴 계산은 해당 화면 갱신을 늦출 수 있어요."
        },
        {
          "question": "Worker에 객체를 보내면 같은 참조를 공유하나요?",
          "answer": "일반 postMessage는 구조화 복제로 복사해요. 이전 가능한 자원의 소유권을 넘기는 방식과 SharedArrayBuffer로 메모리를 공유하는 방식은 별도로 다뤄요."
        }
      ],
      "sources": [
        {
          "title": "MDN · Using Web Workers",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers"
        },
        {
          "title": "MDN · Scheduler.yield()",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield"
        }
      ],
      "scenario": "검색 결과를 정리하는 동안 클릭해도 버튼이 바로 반응하지 않아요. 처리를 작은 묶음으로 나누면 전체 작업 시간과 클릭 반응은 어떻게 달라질까요?",
      "goal": "동기 처리와 분할 처리의 로그를 비교해 메인 스레드가 다른 태스크에 실행 기회를 주는지 판단할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/event-loop",
          "reason": "타이머 태스크로 실행 기회를 넘기는 것과 마이크로태스크로 이어지는 것을 구분해요."
        },
        {
          "id": "async/cancellation",
          "reason": "계산 루프에서 AbortSignal로 취소 여부를 확인하는 코드를 읽어요."
        }
      ]
    }
  ]
};
