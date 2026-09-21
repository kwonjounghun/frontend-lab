import type { Chapter } from "./types";

export const renderingChapter: Chapter = {
  "slug": "rendering",
  "number": 4,
  "title": "렌더링과 하이드레이션",
  "description": "스타일을 바꿀 때 필요한 작업을 찾아보고, 서버 HTML과 React의 첫 화면을 맞춰봐요.",
  "priority": "작은 예제로 확인",
  "lessons": [
    {
      "slug": "rendering-pipeline",
      "number": "4.1",
      "title": "브라우저 렌더링 파이프라인",
      "summary": "크기·위치가 바뀌면 레이아웃을 다시 계산해요. 색만 바뀌면 이 계산을 건너뛸 수 있어요.",
      "duration": 25,
      "objectives": [
        "DOM·CSSOM·스타일 계산의 역할 설명하기",
        "레이아웃·페인트·합성 구분하기",
        "크기를 반복해서 읽을 때 생기는 계산 비용 찾기"
      ],
      "sections": [
        {
          "title": "HTML과 CSS를 화면 구조로 바꿔요",
          "paragraphs": [
            "브라우저는 HTML을 해석해 요소의 관계를 담은 DOM(Document Object Model) 트리를 만들어요. CSS 규칙은 CSSOM(CSS Object Model)이라는 구조로 정리해요.",
            "스타일 계산은 각 요소에 적용할 스타일을 정하는 단계예요. 선택자가 어떤 요소와 맞는지, 부모에게 무엇을 물려받는지, 겹친 규칙 중 무엇이 우선하는지 확인해요.",
            "문서와 자원이 도착하거나 내용이 바뀌면 이 과정을 반복할 수 있어요. 화면 표시를 막는 스타일시트는 준비될 때까지 렌더링을 늦출 수 있어요. 다만 CSS를 받는 동안 HTML 해석이 항상 멈추는 것은 아니에요."
          ]
        },
        {
          "title": "크기 계산과 그리기를 나눠서 봐요",
          "paragraphs": [
            "레이아웃은 요소의 크기와 위치를 계산하는 단계예요. 페인트는 글자·배경·테두리를 그릴 정보를 만들고, 래스터화는 이를 픽셀로 바꿔요.",
            "합성은 준비된 화면 조각인 레이어를 배치해 최종 화면을 만드는 단계예요. 어떤 요소를 별도 레이어로 만들지는 브라우저가 결정해요.",
            "width를 바꾸면 주변 요소의 크기·위치도 다시 계산할 수 있어요. background-color를 바꾸면 보통 레이아웃 없이 다시 그리기만 하면 돼요.",
            "transform·opacity는 조건이 맞으면 합성만으로 바꿀 수 있어요. 항상 별도 레이어가 생기거나 비용이 사라지는 것은 아니에요. 개발자 도구인 DevTools의 Performance 기록으로 확인해요."
          ],
          "bullets": [
            "display: none인 요소는 일반적인 레이아웃 박스를 만들지 않아요.",
            "visibility: hidden인 요소는 보이지 않아도 공간을 차지해요.",
            "브라우저는 변경의 영향 범위에 따라 필요한 작업을 다시 해요."
          ]
        },
        {
          "title": "크기를 읽기 전에 생긴 변경을 살펴봐요",
          "paragraphs": [
            "스타일을 바꾼 직후 offsetWidth로 너비를 읽으면 계산이 즉시 필요할 수 있어요. 브라우저가 나중에 하려던 레이아웃 계산을 지금 수행하는 것을 강제 레이아웃이라고 해요.",
            "반복문에서 스타일 변경과 크기 읽기를 번갈아 하면 같은 프레임 안에서 계산이 반복될 수 있어요. 공통 값은 한 번 읽고, 변경은 묶어서 적용하면 중복 계산을 줄일 수 있어요.",
            "아래 HTML에는 스타일을 바꾸는 버튼과 읽기·쓰기 순서를 비교하는 버튼이 있어요. 쓰기 묶기는 목록 너비를 한 번 읽은 뒤 카드에 적용해요. 이 방법은 중복 계산을 줄이지만 요소가 많은 화면 자체의 비용까지 없애지는 않아요."
          ],
          "codeLabel": "실행 예제 · render-lab.html 전체 · 외부 파일 없음",
          "code": "<!doctype html>\n<html lang=\"ko\">\n<meta charset=\"utf-8\">\n<title>렌더링 기록 실습</title>\n<style>\n  .list { width: 480px; max-width: 100%; }\n  .card { display: inline-block; width: 100px; height: 12px;\n          margin: 2px; background: steelblue; }\n</style>\n<button id=\"width\">너비 바꾸기</button>\n<button id=\"color\">색 바꾸기</button>\n<button id=\"move\">이동하기</button>\n<button id=\"repeat\">읽기·쓰기 반복</button>\n<button id=\"batch\">쓰기 묶기</button>\n<div class=\"list\"></div>\n<script>\n  const list = document.querySelector('.list');\n  const cards = Array.from({ length: 100 }, () => {\n    const card = document.createElement('div');\n    card.className = 'card';\n    list.append(card);\n    return card;\n  });\n  let wide = false, red = false, moved = false, repeated = false;\n  document.querySelector('#width').onclick = () => {\n    wide = !wide;\n    cards.forEach(card => { card.style.width = wide ? '160px' : '100px'; });\n  };\n  document.querySelector('#color').onclick = () => {\n    red = !red;\n    cards.forEach(card => { card.style.background = red ? 'tomato' : 'steelblue'; });\n  };\n  document.querySelector('#move').onclick = () => {\n    moved = !moved;\n    cards.forEach(card => { card.style.transform = moved ? 'translateX(8px)' : 'none'; });\n  };\n  document.querySelector('#repeat').onclick = () => {\n    repeated = !repeated;\n    for (const card of cards) {\n      card.style.width = repeated ? '111px' : '109px';\n      void card.offsetWidth; // 방금 바꾼 너비를 카드마다 읽기\n    }\n  };\n  document.querySelector('#batch').onclick = () => {\n    const width = list.clientWidth / 4;\n    cards.forEach(card => { card.style.width = width + 'px'; });\n  };\n</script>\n</html>",
          "codeResult": "카드 100개와 버튼 5개가 보여요. 너비 버튼은 카드 폭, 색 버튼은 배경색, 이동 버튼은 표시 위치를 바꿔요. 마지막 두 버튼의 차이는 Performance 기록에서 확인해요."
        }
      ],
      "exercise": {
        "title": "스타일 변경과 강제 레이아웃 기록하기",
        "prompt": "예제의 다섯 버튼을 하나씩 누르며 Performance 기록을 비교해요. 마지막 두 버튼은 같은 카드 너비를 바꾸되 읽기·쓰기 순서가 달라요.",
        "steps": [
          "기록을 시작한 뒤 너비 바꾸기를 눌러요. 기록을 멈추고 Layout 항목을 찾아요.",
          "색 바꾸기와 이동하기도 각각 새 기록에서 눌러요. Layout과 Paint가 생기는지 비교해요.",
          "읽기·쓰기 반복을 기록해요. 이 버튼은 카드마다 너비를 바꾼 직후 offsetWidth를 읽어요.",
          "쓰기 묶기를 기록해요. 목록 너비를 한 번 읽고 모든 카드 너비를 바꾸는 경로와 Layout의 반복 횟수를 비교해요."
        ],
        "answer": [
          "width 변경은 레이아웃과 후속 그리기를 일으킬 가능성이 커요. 색 변경은 대체로 크기·위치 계산 없이 그리기만 필요해요.",
          "transform은 합성만으로 처리될 수 있어요. 레이어 상태와 환경에 따라 결과가 달라지므로 기록에서 확인해요.",
          "읽기·쓰기를 나눈 뒤 강제 레이아웃의 반복이 줄었는지 봐요. 실행 시간만으로는 어떤 작업이 줄었는지 알기 어려워요."
        ],
        "kind": "devtools",
        "preparation": [
          "Chrome과 텍스트 편집기를 준비해요.",
          "본문의 HTML 전체를 render-lab.html로 저장한 뒤 Chrome으로 열어요. 설치할 라이브러리나 서버는 없어요.",
          "Chrome DevTools의 Performance 패널을 열어요. 이 예제는 현재 학습 화면이 아니라 저장한 HTML에서 실행해요."
        ],
        "expected": "세 스타일 변경을 Layout·Paint·합성 단계로 구분하고, 읽기·쓰기 반복에서 왜 즉시 레이아웃 계산이 반복되는지 기록과 함께 설명하면 완료예요. 합성 여부는 브라우저의 실제 기록을 기준으로 판단해요."
      },
      "checks": [
        {
          "question": "배경색을 바꾸면 전체 페이지의 크기와 위치도 다시 계산하나요?",
          "answer": "크기·위치에 영향이 없다면 레이아웃을 건너뛸 수 있어요. 바뀐 부분에 필요한 페인트·합성 작업은 수행해요."
        },
        {
          "question": "DOM을 바꾸는 순간 화면에도 바로 반영되나요?",
          "answer": "DOM 변경과 화면 표시 시점은 달라요. 브라우저는 보통 변경을 모아 화면을 갱신할 기회에 처리해요. 긴 JavaScript 실행은 그 기회를 늦출 수 있어요."
        }
      ],
      "sources": [
        {
          "title": "MDN · Critical rendering path",
          "url": "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path"
        },
        {
          "title": "web.dev · Rendering performance",
          "url": "https://web.dev/articles/rendering-performance"
        }
      ],
      "scenario": "카드의 배경색만 바꿨을 때는 부드러운데, 너비를 바꾸면 화면이 버벅여요. 브라우저가 어떤 작업을 다시 하는지 알아볼까요?",
      "goal": "스타일 변경 기록에서 레이아웃이 반복되는 원인을 찾을 수 있어요.",
      "prerequisites": [
        {
          "id": "async/event-loop",
          "reason": "JavaScript 실행과 화면 갱신이 서로 다른 시점에 일어난다는 배경을 확인해요."
        }
      ]
    },
    {
      "slug": "script-loading",
      "number": "4.2",
      "title": "스크립트 로딩과 실행",
      "summary": "서로 의존하는 외부 classic 스크립트는 defer와 문서 순서로 실행 순서를 맞출 수 있어요.",
      "duration": 20,
      "objectives": [
        "일반 외부 스크립트와 async·defer 비교하기",
        "파일 의존성에 맞는 실행 순서 정하기",
        "classic과 module의 로딩 규칙 구분하기"
      ],
      "sections": [
        {
          "title": "기본 스크립트는 HTML 해석을 멈춰요",
          "paragraphs": [
            "classic은 type=\"module\"을 쓰지 않는 일반 JavaScript 스크립트예요. HTML을 읽다가 만난 외부 classic 스크립트에 async·defer가 없으면, 브라우저는 다운로드와 실행을 기다린 뒤 HTML을 계속 해석해요.",
            "브라우저의 선행 탐색기가 뒤쪽 파일을 미리 발견할 수는 있어요. 그래도 중단된 HTML 해석이 계속된다는 뜻은 아니에요.",
            "다운로드가 끝나도 곧바로 실행되지는 않을 수 있어요. 메인 스레드의 다른 작업이나 앞서 발견한 스타일시트를 기다릴 수 있기 때문이에요. 파일을 다 받은 시점과 실제 실행 시점을 나눠서 봐요."
          ]
        },
        {
          "title": "순서가 필요하면 defer를 검토해요",
          "paragraphs": [
            "async는 HTML을 해석하는 동안 파일을 가져오고, 준비되면 실행해요. 여러 async 파일은 문서에 적힌 순서대로 실행된다는 보장이 없어요.",
            "async 스크립트도 실행할 때는 메인 스레드를 써요. 다른 파일이나 아직 만들어지지 않은 DOM에 의존하지 않는 코드에 적합해요.",
            "defer가 있는 외부 classic 스크립트도 HTML 해석과 병행해 다운로드해요. 실행은 HTML 해석이 끝난 뒤 문서 순서를 따라요.",
            "DOMContentLoaded는 HTML 해석과 defer 스크립트 실행이 끝난 뒤 발생하는 이벤트예요. app.js를 먼저 받았어도 문서 앞쪽의 vendor.js가 먼저 실행되게 할 수 있어요."
          ],
          "codeLabel": "읽는 예제 · 실행 파일을 생략한 script 태그 구성",
          "code": "<!-- 다운로드 완료 순서는 달라도 실행은 vendor → app -->\n<script defer src=\"/vendor.js\"></script>\n<script defer src=\"/app.js\"></script>\n\n<!-- 독립적인 통계 스크립트: 위 두 파일과의 순서 보장 없음 -->\n<script async src=\"/analytics.js\"></script>",
          "table": {
            "caption": "HTML 파서가 만나는 스크립트의 로딩과 실행",
            "headers": [
              "형태",
              "가져오는 동안 HTML 해석",
              "실행 시점·순서"
            ],
            "rows": [
              [
                "외부 classic, 속성 없음",
                "기다림",
                "가져오기·실행을 마친 뒤 이후 HTML 해석"
              ],
              [
                "외부 classic + async",
                "계속함",
                "준비되면 실행, 태그 순서 보장 없음"
              ],
              [
                "외부 classic + defer",
                "계속함",
                "HTML 해석 후 태그 순서대로 실행"
              ],
              [
                "type=\"module\", async 없음",
                "계속함",
                "HTML 해석 후 처리, import 의존성도 준비 필요"
              ]
            ]
          },
          "codeResult": "vendor.js와 app.js의 다운로드 완료 순서가 달라도 defer 실행은 vendor → app이에요. async인 analytics.js와의 상대 실행 순서는 보장하지 않아요."
        },
        {
          "title": "module은 import한 파일도 기다려요",
          "paragraphs": [
            "type=\"module\" 스크립트는 기본적으로 HTML 해석 후 처리해요. defer를 붙여도 추가 효과는 없어요. import한 파일도 가져와야 실행을 준비할 수 있어요.",
            "module에 async를 붙이면 필요한 파일이 준비된 후 가능한 시점에 실행해요. 다른 스크립트와의 문서 순서는 보장하지 않아요.",
            "외부 classic의 defer 규칙은 HTML 안에 직접 쓴 classic 코드나 JavaScript로 추가한 스크립트에 그대로 적용되지 않아요. async와 defer를 함께 붙이면 async가 우선해요.",
            "모듈 최상위에서 쓰는 await는 실행을 비동기로 이어갈 수 있어요. 파일 사이의 의존성은 태그 위치에만 기대기보다 import와 Promise로 표현해요."
          ],
          "bullets": [
            "DOM이 필요하고 classic 파일 사이에 순서가 있다면 defer와 문서 순서를 검토해요.",
            "모듈이 다른 모듈의 값을 쓴다면 import로 관계를 드러내요.",
            "preload는 파일을 미리 받는 힌트예요. 스크립트를 실행하지는 않아요."
          ]
        }
      ],
      "exercise": {
        "title": "다운로드 시각으로 실행 순서 판단하기",
        "prompt": "준비가 빠른 app.js가 vendor.js보다 먼저 실행하는지 두 속성을 비교해요.",
        "steps": [
          "두 태그가 async일 때 100ms에 app.js가 읽을 window.library 값을 적어요.",
          "두 태그가 defer이고 vendor.js가 앞에 있을 때 각 파일의 실행 순서를 적어요.",
          "app.js를 먼저 다운로드했다는 사실이 defer 실행 순서도 바꾸는지 설명해요.",
          "같은 의존 관계를 module로 옮긴다면 app.js에서 어떤 파일을 import해야 하는지 적어요."
        ],
        "answer": [
          "async인 app.js는 100ms에 아직 없는 window.library에 접근해 오류가 나요. vendor.js가 나중에 준비돼도 이미 실패한 접근이 저절로 다시 실행되지는 않아요.",
          "defer인 두 파일은 HTML 해석과 vendor.js 준비를 기다려요. 가정한 조건에서 약 1,000ms에 vendor.js, 이어 app.js가 실행돼 true를 출력해요.",
          "module이라면 app.js에서 필요한 값을 vendor.js로부터 import해요. async 태그의 우연한 다운로드 순서를 의존 관계로 사용하지 않아요."
        ],
        "kind": "reasoning",
        "preparation": [
          "본문의 script 태그와 async·defer 비교표를 읽어요. 별도 파일이나 서버는 필요 없어요.",
          "vendor.js는 window.library = { ready: true }를 실행하고 app.js는 console.log(window.library.ready)를 실행한다고 가정해요.",
          "HTML 해석은 200ms에 끝나요. app.js는 100ms, vendor.js는 1,000ms에 준비되며 다른 실행 지연은 없다고 가정해요."
        ],
        "expected": "async에서는 app.js의 접근 오류를, defer에서는 vendor → app 실행과 true 출력을 예측하면 완료예요. 다운로드 완료와 실제 실행을 나눠 설명해요."
      },
      "checks": [
        {
          "question": "async를 붙이면 JavaScript가 메인 스레드 밖에서 실행되나요?",
          "answer": "아니요. async는 파일을 가져오고 실행하는 시점을 정하는 속성이에요. 실행 중에는 메인 스레드 응답성에 영향을 줄 수 있어요."
        },
        {
          "question": "module에 defer를 붙이면 실행이 더 늦어지나요?",
          "answer": "defer는 module에 효과가 없어요. module은 기본적으로 HTML 해석 후 처리하고, import한 파일도 준비돼야 해요."
        }
      ],
      "sources": [
        {
          "title": "MDN · script 요소",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script"
        },
        {
          "title": "WHATWG · The script element",
          "url": "https://html.spec.whatwg.org/multipage/scripting.html#the-script-element"
        }
      ],
      "scenario": "app.js가 vendor.js의 함수를 써요. 둘 다 async를 붙였더니 빠른 환경에서는 되지만 느린 환경에서는 오류가 나요.",
      "goal": "파일 의존성에 맞춰 async와 defer 중 실행 순서를 보장하는 방식을 고를 수 있어요.",
      "prerequisites": [
        {
          "id": "rendering/rendering-pipeline",
          "reason": "스크립트 실행이 DOM 생성과 화면 갱신을 언제 지연하는지 연결해요."
        }
      ]
    },
    {
      "slug": "react-hydration",
      "number": "4.3",
      "title": "리액트 하이드레이션",
      "summary": "서버 HTML을 보여주는 단계와 React가 상호작용을 연결하는 하이드레이션은 별도예요.",
      "duration": 25,
      "objectives": [
        "서버 렌더링과 하이드레이션의 역할 나누기",
        "서버와 클라이언트 첫 렌더의 입력 맞추기",
        "컨테이너 부재와 출력 불일치 구분하기"
      ],
      "sections": [
        {
          "title": "보이는 HTML에 상호작용을 연결해요",
          "paragraphs": [
            "서버 렌더링(SSR, Server-Side Rendering)은 React 컴포넌트로 HTML을 만들어 보내는 과정이에요. 브라우저는 JavaScript가 준비되기 전에도 그 HTML을 보여줄 수 있어요.",
            "하이드레이션은 기존 HTML에 React 트리를 연결하는 과정이에요. 이후 클릭 같은 상호작용과 화면 갱신을 React가 관리해요.",
            "버튼 HTML이 보인다고 onClick 함수도 준비된 것은 아니에요. HTML은 표시 내용, 초기 데이터는 첫 렌더의 입력, 이벤트 핸들러는 브라우저에서 실행할 코드예요."
          ]
        },
        {
          "title": "서버와 클라이언트에 같은 첫 입력을 줘요",
          "paragraphs": [
            "서버가 수량 3을 표시했다면 클라이언트 첫 렌더도 3을 표시해야 해요. 같은 컴포넌트를 써도 시간·난수·사용자 정보가 다르면 출력이 달라질 수 있어요.",
            "초기 데이터는 프레임워크의 안전한 직렬화 기능으로 전달해요. 직렬화는 값을 전송 가능한 형태로 바꾸는 일이에요. 임의 문자열을 HTML에 이어 붙이면 보안 문제가 생길 수 있어요.",
            "아래는 파일 구성을 생략하고 같은 initialCount를 전달하는 관계만 보여줘요. 서버는 renderToString으로 HTML을 만들어 root 안에 넣고, 클라이언트는 hydrateRoot로 그 root에 연결해요. 데이터 전달과 각 실행 파일의 설정은 이 읽기 예제에 포함하지 않아요."
          ],
          "codeLabel": "읽는 예제 · 공통 컴포넌트·서버·클라이언트의 관계 · 단일 실행 파일 아님",
          "code": "// 공통 컴포넌트: import { useState } from 'react';\nfunction Counter({ initialCount }) {\n  const [count, setCount] = useState(initialCount);\n  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;\n}\n\n// 서버: root 컨테이너 내부에 넣을 HTML\nconst html = renderToString(<Counter initialCount={3} />);\n\n// 클라이언트: 서버에서 받은 initialCount도 3\nconst container = document.getElementById('root');\nif (!container) throw new Error('root 컨테이너가 없습니다');\nhydrateRoot(container, <Counter initialCount={3} />);",
          "codeResult": "서버와 클라이언트가 모두 3으로 시작하면 숫자 3인 버튼을 이어서 사용해요. 연결을 마친 뒤 클릭하면 React 상태가 4가 돼요."
        },
        {
          "title": "연결할 노드가 없는지, 내용이 다른지 확인해요",
          "paragraphs": [
            "getElementById가 null이면 연결할 컨테이너 노드를 찾지 못한 거예요. ID가 맞는지, DOM이 준비된 뒤 접근하는지 확인해요.",
            "하이드레이션 불일치는 컨테이너 안의 서버 DOM과 클라이언트 첫 출력이 다를 때 생겨요. 서버 HTML이 없는 순수 클라이언트 화면은 createRoot로 시작해요.",
            "React는 일부 불일치에서 클라이언트 렌더링으로 복구할 수 있어요. 이때 서버 DOM을 다시 만들거나 잘못된 요소에 이벤트를 연결할 수 있어요. 모든 차이를 자동 수정한다고 기대하기보다 첫 입력을 맞춰요."
          ]
        }
      ],
      "exercise": {
        "title": "세 하이드레이션 사례 분류하기",
        "prompt": "제공한 세 사례에서 연결 대상과 첫 출력 값을 차례로 확인해요.",
        "steps": [
          "A·B·C 각각 클라이언트가 유효한 컨테이너를 찾는지 표시해요.",
          "유효한 컨테이너가 있는 사례의 서버 출력과 클라이언트 첫 출력을 비교해요.",
          "정상 연결, 출력 불일치, 컨테이너 부재를 각각 하나씩 골라요.",
          "C에서 initialCount만 3으로 바꾸면 해결되는지와, A에서 클릭 후 표시할 값을 적어요."
        ],
        "answer": [
          "A는 서버와 클라이언트가 같은 3을 표시하므로 정상 연결 사례예요. 연결 후 클릭하면 상태가 4로 바뀌어요.",
          "B는 컨테이너는 있지만 3과 4가 달라요. 같은 첫 입력을 전달해야 해요.",
          "C는 getElementById가 null을 반환해요. 숫자가 아니라 컨테이너 ID를 고쳐야 해요."
        ],
        "kind": "reasoning",
        "preparation": [
          "본문의 Counter 코드는 서버·클라이언트의 관계를 읽는 예제예요. React 설치나 SSR 서버를 준비하지 않아도 돼요.",
          "사례 A: 서버 root 안은 숫자 3인 버튼, 클라이언트 initialCount=3, root 존재.",
          "사례 B: 서버 root 안은 숫자 3인 버튼, 클라이언트 initialCount=4, root 존재.",
          "사례 C: 서버의 컨테이너 ID는 root, 클라이언트는 getElementById(\"missing\")으로 조회."
        ],
        "expected": "A=정상 연결, B=첫 출력 불일치, C=컨테이너 부재로 분류하고 각각의 수정 대상을 설명하면 완료예요."
      },
      "checks": [
        {
          "question": "서버 HTML이 보이는데 클릭에는 반응하지 않을 수 있나요?",
          "answer": "가능해요. HTML 표시와 클라이언트 코드 준비는 다른 시점이에요. JavaScript 파일 로딩과 하이드레이션 오류를 확인해요."
        },
        {
          "question": "hydrateRoot에 null을 넘긴 오류도 출력 불일치인가요?",
          "answer": "아니요. null은 연결할 컨테이너가 없다는 뜻이에요. 출력 불일치는 유효한 컨테이너 안에서 서버와 클라이언트의 내용이 다른 경우예요."
        }
      ],
      "sources": [
        {
          "title": "React · hydrateRoot",
          "url": "https://react.dev/reference/react-dom/client/hydrateRoot"
        },
        {
          "title": "React · renderToString",
          "url": "https://react.dev/reference/react-dom/server/renderToString"
        }
      ],
      "scenario": "서버가 만든 숫자 3과 버튼은 보이는데, 클릭해도 값이 바뀌지 않아요. HTML 표시와 React 연결 중 어디를 확인해야 할까요?",
      "goal": "하이드레이션 오류를 컨테이너 부재와 첫 출력 불일치로 구분할 수 있어요.",
      "prerequisites": [
        {
          "id": "rendering/script-loading",
          "reason": "HTML 표시와 클라이언트 코드 준비가 다른 시점임을 확인해요."
        }
      ]
    },
    {
      "slug": "matching-initial-render",
      "number": "4.4",
      "title": "초기 렌더 일치시키기",
      "summary": "첫 렌더는 같은 값으로 맞춰요. 처음부터 원하는 테마를 보이려면 서버에도 선호값을 전달해요.",
      "duration": 25,
      "objectives": [
        "브라우저 API와 시간·난수가 만드는 출력 차이 찾기",
        "공통 초기값 뒤에 Effect로 저장값 반영하기",
        "쿠키로 서버 초기 설정 전달하기",
        "출력 일치와 테마 전환의 차이 설명하기"
      ],
      "sections": [
        {
          "title": "window 검사만으로 첫 화면이 같아지지는 않아요",
          "paragraphs": [
            "서버에는 window와 localStorage가 없어요. typeof window 검사는 없는 API에 접근하는 오류를 피하게 해줘요.",
            "그래도 서버는 light, 클라이언트는 dark로 렌더하면 화면은 달라요. API 사용 가능 여부와 첫 출력 일치는 따로 확인해요.",
            "현재 시간, 난수, 지역별 날짜 형식, 다시 조회한 데이터도 차이를 만들 수 있어요. 서버가 정한 값이나 데이터 사본을 전달하면 같은 입력으로 시작할 수 있어요."
          ]
        },
        {
          "title": "저장값은 첫 렌더가 끝난 뒤 읽을 수 있어요",
          "paragraphs": [
            "서버와 클라이언트에 같은 initialTheme을 전달하면 첫 출력을 맞출 수 있어요. 브라우저 저장값은 Effect에서 읽고 상태에 반영해요. Effect는 서버 렌더링 중 실행되지 않아요.",
            "저장소 접근이 막혀도 기존 테마를 유지할 수 있게 오류를 처리해요. 아래 코드는 패널의 테마 상태만 다뤄요.",
            "문서 전체의 배경을 바꾸려면 프로젝트의 문서·테마 구성도 함께 맞춰요. 렌더 함수에서 document를 직접 바꾸는 방식은 피하는 편이 좋아요."
          ],
          "codeLabel": "읽는 예제 · React 컴포넌트 · 서버 초기값 전달 설정 생략",
          "code": "import { useEffect, useState } from 'react';\n\nfunction ThemePanel({ initialTheme }) {\n  const [theme, setTheme] = useState(initialTheme);\n  useEffect(() => {\n    try {\n      const saved = localStorage.getItem('theme');\n      if (saved === 'light' || saved === 'dark') setTheme(saved);\n    } catch {\n      // 저장소가 막혔다면 공통 초기 테마 유지\n    }\n  }, []);\n  return <section data-theme={theme}>현재 테마: {theme}</section>;\n}",
          "codeResult": "initialTheme=light이면 서버와 클라이언트는 light로 시작해요. 브라우저 저장값이 dark라면 Effect가 실행된 뒤 패널이 dark로 바뀌어요."
        },
        {
          "title": "첫 화면부터 맞추려면 서버에도 설정을 알려줘요",
          "paragraphs": [
            "Effect로 light를 dark로 바꾸면 출력 불일치는 피할 수 있어요. 하지만 light가 먼저 보일 수 있어요. Effect가 항상 첫 화면 표시 전에 끝나지는 않아요.",
            "선호 테마를 쿠키로 보내면 서버가 처음부터 dark HTML을 만들 수 있어요. 쿠키와 저장소 값이 다를 때 무엇을 따를지 정해요.",
            "사용자마다 다른 HTML은 공용 캐시가 다른 사용자에게 보내지 않도록 캐시 정책도 맞춰요. 공통 대기 화면을 고른다면 필요한 공간과 접근성을 함께 고려해요.",
            "suppressHydrationWarning은 제한적인 출력 차이의 경고를 숨기는 수단이에요. 초기 데이터가 다른 원인을 고치지는 않아요."
          ]
        }
      ],
      "exercise": {
        "title": "초기 테마 세 단계 채우기",
        "prompt": "세 방식 각각의 서버 HTML → 클라이언트 첫 출력 → Effect 이후 출력을 적어요.",
        "steps": [
          "직접 읽기 방식에서 서버와 클라이언트 첫 테마가 같은지 확인해요.",
          "Effect 방식에서 하이드레이션 불일치 여부와 화면 전환 여부를 나눠 적어요.",
          "쿠키 방식에서 세 단계의 테마를 적어요.",
          "쿠키 dark와 저장소 light가 충돌하면 어떤 값을 따를지 하나 정하고, 그 선택이 첫 화면에 미치는 영향을 설명해요."
        ],
        "answer": [
          "저장소를 첫 렌더에서 읽으면 서버 light와 클라이언트 dark가 달라요. window 검사로 접근 오류를 피했어도 이 차이는 남아요.",
          "Effect 방식은 light → light → dark예요. 첫 출력은 같지만 이미 보인 테마가 바뀔 수 있어요.",
          "양쪽이 쿠키의 dark로 시작하면 dark → dark → dark로 유지할 수 있어요. 이후 다른 저장소 값을 적용하지 않도록 우선순위도 맞춰요."
        ],
        "kind": "reasoning",
        "preparation": [
          "브라우저 저장값과 서버가 받은 쿠키값은 모두 dark라고 가정해요.",
          "직접 읽기: 서버 light, 클라이언트 첫 렌더는 저장값. Effect 방식: 양쪽 light로 시작하고 Effect에서 저장값 적용.",
          "쿠키 방식: 서버가 dark를 initialTheme으로 보내고 클라이언트도 같은 prop을 사용해요.",
          "본문의 React 코드는 Effect의 위치를 읽는 예제예요. 별도 React 프로젝트 실행은 필요 없어요."
        ],
        "expected": "직접 읽기의 불일치, Effect 방식의 일치 후 전환, 쿠키 방식의 일치를 구분하면 완료예요. 출력 일치가 화면 깜빡임 방지와 항상 같지는 않다는 점을 설명해요."
      },
      "checks": [
        {
          "question": "useState 초기 함수에서 저장소를 읽으면 불일치를 피할 수 있나요?",
          "answer": "초기 함수도 첫 출력의 값을 정해요. 서버와 다른 값을 읽으면 여전히 불일치해요."
        },
        {
          "question": "Effect로 옮기면 테마 깜빡임도 사라지나요?",
          "answer": "첫 출력은 맞출 수 있지만 이미 보인 화면이 바뀔 수 있어요. 서버에 선호값을 전달하는 방법과 비교해 볼 수 있어요."
        }
      ],
      "sources": [
        {
          "title": "React · useEffect — 서버와 클라이언트에서 다른 내용 표시",
          "url": "https://react.dev/reference/react/useEffect#displaying-different-content-on-the-server-and-the-client"
        },
        {
          "title": "React · hydrateRoot — 서로 다른 클라이언트·서버 내용 처리",
          "url": "https://react.dev/reference/react-dom/client/hydrateRoot#handling-different-client-and-server-content"
        }
      ],
      "scenario": "서버는 밝은 테마를 보내고, 브라우저는 저장된 어두운 테마로 시작해요. 하이드레이션 경고와 테마 깜빡임을 함께 줄일 수 있을까요?",
      "goal": "테마 초기화 방식을 선택해 서버와 클라이언트의 첫 출력을 맞출 수 있어요.",
      "prerequisites": [
        {
          "id": "rendering/react-hydration",
          "reason": "서버 출력과 클라이언트 첫 출력이 일치해야 하는 이유를 먼저 확인해요."
        },
        {
          "id": "security/cookie-attributes",
          "reason": "쿠키로 서버에 선호값을 전달하는 범위를 확인해요."
        }
      ]
    }
  ]
};

export const cacheChapter: Chapter = {
  "slug": "cache-storage",
  "number": 5,
  "title": "캐시·저장소·자원 로딩",
  "description": "응답을 다시 써도 되는지, 언제 미리 받을지, 편집 내용이 실제로 저장됐는지 확인해요.",
  "priority": "세부 동작 정리",
  "lessons": [
    {
      "slug": "http-cache",
      "number": "5.1",
      "title": "HTTP 캐시",
      "summary": "no-cache는 저장을 허용하고 재사용 전에 검증해요. no-store는 저장하지 않도록 지시해요.",
      "duration": 25,
      "objectives": [
        "max-age·no-cache·no-store 구분하기",
        "응답의 나이로 신선도 판단하기",
        "조건부 요청과 304의 본문 재사용 설명하기",
        "파일 주소 변경과 캐시 삭제 구분하기"
      ],
      "sections": [
        {
          "title": "응답이 얼마나 오래됐는지 먼저 봐요",
          "paragraphs": [
            "캐시 신선도는 저장한 응답을 서버 확인 없이 다시 써도 되는지를 뜻해요. max-age=60은 응답의 신선도 수명을 60초로 정해요.",
            "브라우저가 받은 순간부터 항상 새로 60초가 시작되지는 않아요. 중간 캐시가 보낸 Age, 응답의 Date, 경과 시간 등을 반영해 응답의 나이를 계산해요.",
            "이미 40초 된 응답의 수명이 60초라면 약 20초 뒤에는 재검증이 필요할 수 있어요. 신선도가 지났다고 본문이 틀렸거나 바로 삭제되는 것은 아니에요. 서버에 변경 여부를 확인하고 계속 쓸 수 있어요."
          ]
        },
        {
          "title": "저장과 재사용을 나눠서 설정해요",
          "paragraphs": [
            "max-age는 검증 없이 다시 쓸 수 있는 시간을 정해요. no-cache는 저장할 수 있지만 다시 쓰기 전에 서버에 확인해야 해요. no-store는 해당 요청·응답을 캐시에 저장하지 않도록 지시해요.",
            "새 응답에 no-store를 붙여도 과거에 저장한 모든 사본을 원격 삭제하지는 못해요. 기존 캐시 상태를 따로 확인해야 해요.",
            "메모리 캐시와 디스크 캐시는 브라우저가 응답을 보관하는 위치를 구분한 말이에요. 저장 위치와 HTTP 재사용 규칙은 별개예요. 실습할 때는 DevTools의 Disable cache 설정도 기록해요."
          ],
          "bullets": [
            "사용자별 응답은 private 등으로 공용 캐시의 저장 범위를 검토해요.",
            "서비스 워커의 Cache Storage는 코드로 관리하는 별도 저장소예요. HTTP 캐시와 구분해요."
          ],
          "table": {
            "caption": "새 응답에 적용하는 Cache-Control 정책",
            "headers": [
              "지시어",
              "저장",
              "다음 재사용의 조건"
            ],
            "rows": [
              [
                "max-age=60",
                "가능",
                "응답 나이가 60초 미만이면 검증 없이 재사용 가능"
              ],
              [
                "no-cache",
                "가능",
                "재사용 전에 서버 검증 필요"
              ],
              [
                "no-store",
                "금지",
                "이번 응답을 캐시에 저장해 재사용하지 않음"
              ]
            ]
          }
        },
        {
          "title": "변경이 없으면 기존 본문을 다시 써요",
          "paragraphs": [
            "ETag는 서버가 응답 버전을 구분하려고 붙이는 값이에요. 클라이언트는 If-None-Match에 이 값을 담아 변경 여부를 물어요.",
            "변경이 없으면 서버는 본문 없이 304를 반환해요. 캐시는 필요한 응답 정보를 갱신하고 기존 본문을 다시 써요. 본문 전송은 줄지만 서버까지 왕복하는 시간은 들어요.",
            "Last-Modified와 If-Modified-Since는 수정 시각으로 변경 여부를 확인해요. 두 조건을 함께 보내면 If-None-Match가 우선해요.",
            "app.a1.js를 app.b2.js로 바꾸면 새 주소의 파일을 요청해요. 예전 app.a1.js 캐시를 지우는 것은 아니에요. 새 HTML이 새 파일 주소를 가리키도록 배포해야 해요."
          ],
          "codeLabel": "읽는 예제 · 저장된 ETag와 서버 ETag가 같은 경우",
          "code": "GET /guide HTTP/1.1\nIf-None-Match: \"guide-v7\"\n\nHTTP/1.1 304 Not Modified\nETag: \"guide-v7\"\nCache-Control: max-age=60\n\n# 304에는 새 본문이 없어요. 캐시의 기존 본문을 재사용해요.",
          "codeResult": "서버는 304와 헤더만 보내요. 클라이언트 캐시는 보관한 본문을 다시 사용하므로 새 본문 다운로드 없이 내용을 보여줘요."
        }
      ],
      "exercise": {
        "title": "캐시 네 사례의 다음 동작 판단하기",
        "prompt": "각 사례에서 저장 여부, 서버 검증 여부, 새 본문 전송 여부를 구분해요.",
        "steps": [
          "A를 지금 재사용할 때와 25초 뒤 재사용할 때 신선도 판단이 어떻게 달라지는지 적어요.",
          "B의 조건부 요청 헤더와 서버 상태 코드를 적어요. 화면에 쓸 본문이 어디서 오는지도 적어요.",
          "C의 새 응답을 캐시에 보관할 수 있는지 판단해요.",
          "D가 요청할 파일 주소와 app.a1.js의 기존 캐시가 삭제되는지를 각각 적어요."
        ],
        "answer": [
          "A는 나이 40초일 때 신선해요. 25초 후에는 65초여서 max-age=60을 넘어요. 여기서는 별도 stale 허용 규칙이 없으므로 검증 없이 그대로 재사용할 수 없어요.",
          "B는 If-None-Match: \"guide-v7\"로 확인하고, 서버가 304를 반환해요. 화면에는 캐시에 있던 본문을 사용해요.",
          "C는 새 응답을 저장하지 않아요. D는 app.b2.js를 요청하며, 그 사실만으로 app.a1.js 사본이 삭제되지는 않아요."
        ],
        "kind": "reasoning",
        "preparation": [
          "새 캐시 항목만 비교하며 과거 사본과 서비스 워커는 없다고 가정해요.",
          "사례 A: max-age=60, 현재 응답 나이 40초. 사례 B: no-cache, 저장된 ETag=\"guide-v7\", 서버 내용도 같은 버전.",
          "사례 C: 새 응답에 no-store. 사례 D: HTML이 app.a1.js 대신 app.b2.js를 가리킴.",
          "본문의 HTTP 메시지는 읽기 자료예요. 실습 서버나 Network 패널을 준비하지 않아도 돼요."
        ],
        "expected": "A의 신선도, B의 If-None-Match·304·기존 본문, C의 저장 금지, D의 새 주소 요청을 구분하면 완료예요."
      },
      "checks": [
        {
          "question": "no-cache와 no-store를 바꿔 써도 되나요?",
          "answer": "저장 가능 여부가 달라요. no-cache는 저장 후 재사용 전에 검증하고, no-store는 저장하지 않도록 지시해요."
        },
        {
          "question": "파일명에 새 해시를 붙여 배포하면 열린 탭의 기존 캐시도 지워지나요?",
          "answer": "새 주소가 다른 파일을 가리킬 뿐이에요. 열린 탭은 여전히 이전 코드와 파일 주소를 참조할 수 있어요."
        }
      ],
      "sources": [
        {
          "title": "MDN · HTTP caching",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"
        },
        {
          "title": "RFC 9111 · HTTP Caching",
          "url": "https://www.rfc-editor.org/rfc/rfc9111.html"
        }
      ],
      "scenario": "no-cache를 설정했는데 브라우저에 응답이 남아 있어요. 다시 요청하니 본문 대신 304가 와도 화면은 잘 보여요.",
      "goal": "응답 정책과 검증 결과를 보고 저장·재사용 여부를 판단할 수 있어요.",
      "prerequisites": [
        {
          "id": "network/request-timing",
          "reason": "본문 전송이 없어도 네트워크 왕복 시간이 든다는 점을 연결해요."
        }
      ]
    },
    {
      "slug": "resource-loading",
      "number": "5.2",
      "title": "자원 로딩 전략",
      "summary": "현재 화면의 핵심 자원을 먼저 받아요. 이후 자원은 사용 의도에 맞춰 준비하고, 실패하면 실제 진입 때 다시 요청해요.",
      "duration": 25,
      "objectives": [
        "preload와 prefetch의 목적 구분하기",
        "자원 발견 시점과 요청 우선순위 살펴보기",
        "노출·포커스·포인터 진입에 맞춰 로딩 시작하기",
        "사전 로딩 실패 후 다시 요청하기"
      ],
      "sections": [
        {
          "title": "지금 쓸 자원과 나중에 쓸 자원을 구분해요",
          "paragraphs": [
            "브라우저는 자원의 주소를 발견해야 요청할 수 있어요. HTML에 적힌 이미지는 일찍 발견하지만, JavaScript 실행 후에야 만드는 주소는 발견이 늦어요.",
            "preload는 현재 페이지에서 곧 쓸 중요한 자원을 일찍 요청하는 힌트예요. 파일을 받기만 하며, 스타일 적용이나 스크립트 실행은 별도예요.",
            "prefetch는 다음 화면처럼 나중에 쓸 가능성이 있는 자원을 준비하는 힌트예요. 브라우저가 미루거나 무시할 수도 있어요.",
            "as는 자원의 용도, type은 파일 형식, crossorigin은 교차 출처 요청 방식을 알려줘요. 실제 사용 요청과 조건이 맞아야 미리 받은 응답을 재사용할 수 있어요. 모듈에는 준비 방식이 다른 modulepreload도 있어요."
          ],
          "codeLabel": "읽는 예제 · 실제 폰트·다음 페이지 파일은 제공하지 않음",
          "code": "<link rel=\"preload\" href=\"/fonts/reading.woff2\"\n      as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel=\"prefetch\" href=\"/next-lesson\">\n<!-- 폰트 사용 선언과 실제 탐색은 별도로 필요해요. -->",
          "codeResult": "브라우저에 현재 페이지 폰트와 다음 페이지를 미리 요청하는 힌트를 줘요. 이 태그만으로 폰트를 적용하거나 다음 화면을 열지는 않아요."
        },
        {
          "title": "많이 받기보다 필요한 시점을 골라요",
          "paragraphs": [
            "미리 받는 요청도 대역폭을 써요. 나중에 쓸 파일이 너무 많으면 첫 화면의 핵심 이미지나 폰트와 경쟁해요.",
            "화면 아래 이미지는 필요할 때 요청하는 지연 로딩을 검토해요. 첫 화면 핵심 이미지에까지 lazy를 붙이면 표시가 늦어질 수 있어요.",
            "버튼이 화면에 보이면 넓게 예측하고, 포커스나 포인터 진입 때는 사용 의도가 더 뚜렷해졌다고 볼 수 있어요. 클릭 때만 받으면 낭비는 줄지만 대기는 길어져요.",
            "모바일에는 hover가 없을 수 있고 키보드 사용자는 focus로 이동해요. 어느 신호로 준비하든 클릭 시 정상 로딩 경로는 남겨둬요."
          ]
        },
        {
          "title": "미리 받기 실패해도 실제 진입에서 복구해요",
          "paragraphs": [
            "아래 콘솔 예제는 첫 요청만 실패시키는 모의 함수로 카탈로그 로딩을 재현해요. loadCatalog를 여러 번 호출해도 진행 중 Promise를 공유해요.",
            "실패하면 Promise 참조를 비워 다음 호출이 새 요청을 만들게 해요. 실제 화면에서는 포커스·포인터 진입에서 이 함수를 미리 호출하고, 클릭에서도 같은 함수를 호출할 수 있어요.",
            "사전 로딩 오류는 조용히 처리하되, 클릭으로 시작한 요청의 오류는 재시도 안내로 보여줘요. 예제의 공개 데이터 캐시를 서비스에 적용할 때는 보관 시간·갱신 조건·사용자별 구분을 정해요.",
            "모듈 import 실패는 실패 종류와 모듈 캐시에 따라 재시도가 달라요. 이 요청 함수의 재시도 패턴을 모든 import 실패에 그대로 적용하지는 않아요."
          ],
          "codeLabel": "실행 예제 · 브라우저 콘솔 · 요청 함수까지 포함",
          "code": "(async () => {\n  let requestCount = 0;\n  let catalogPromise;\n  async function requestCatalog() {\n    const attempt = ++requestCount;\n    await new Promise(resolve => setTimeout(resolve, 30));\n    if (attempt === 1) throw new Error('첫 요청 실패');\n    return ['book-1', 'book-2'];\n  }\n  function loadCatalog() {\n    catalogPromise ??= requestCatalog().catch(error => {\n      catalogPromise = undefined;\n      throw error;\n    });\n    return catalogPromise;\n  }\n  await loadCatalog().catch(() => console.log('사전 로딩 실패'));\n  const first = loadCatalog();\n  const second = loadCatalog();\n  console.log('Promise 공유', first === second);\n  try {\n    console.log('목록', (await first).join(','));\n  } catch {\n    console.log('같은 실패 재사용');\n  }\n  console.log('총 요청', requestCount);\n})();",
          "codeResult": "사전 로딩 실패, Promise 공유 true, 목록 book-1,book-2, 총 요청 2가 순서대로 출력돼요."
        }
      ],
      "exercise": {
        "title": "실패한 사전 요청을 정리하고 재시도하기",
        "prompt": "첫 실패 뒤의 두 호출이 새 요청 하나를 공유하는지 콘솔에서 확인해요.",
        "steps": [
          "코드를 실행하고 사전 로딩 실패 로그가 먼저 나오는지 확인해요.",
          "뒤의 두 호출이 같은 Promise인지 출력값을 확인해요.",
          "받은 목록과 총 요청 횟수를 확인해요.",
          "catch 안의 catalogPromise = undefined 한 줄을 지우고 다시 실행해요. 같은 실패가 재사용되는 이유를 설명해요."
        ],
        "answer": [
          "첫 사전 로딩은 실패하지만 참조를 비워두므로 다음 호출이 두 번째 요청을 만들어요. 그 직후 호출은 같은 Promise를 받아 true가 나와요.",
          "참조 정리를 지우면 거부된 첫 Promise가 남아요. 두 호출 모두 그 실패를 받고 총 요청은 1회예요.",
          "이 예제는 요청 공유만 검증해요. 실제 클릭마다 모달을 여는 등의 후속 동작도 한 번만 실행하려면 그 동작의 중복을 별도로 막아요."
        ],
        "kind": "console",
        "preparation": [
          "브라우저 DevTools의 Console 탭을 열어요.",
          "본문의 JavaScript 전체를 한 번에 실행해요. 모의 요청 함수를 포함하므로 서버·네트워크·외부 라이브러리가 필요 없어요.",
          "코드는 첫 요청만 실패시켜요. 페이지의 실제 데이터나 저장소는 바꾸지 않아요."
        ],
        "expected": "기본 코드에서 사전 로딩 실패 → Promise 공유 true → 목록 book-1,book-2 → 총 요청 2회가 보여야 해요. 참조 정리를 지우면 새 요청이 생기지 않는 이유까지 설명하면 완료예요."
      },
      "checks": [
        {
          "question": "preload로 JavaScript를 받으면 바로 실행되나요?",
          "answer": "파일을 요청하는 힌트일 뿐이에요. 스크립트를 실제로 사용하는 실행 단계는 따로 필요해요."
        },
        {
          "question": "prefetch를 선언했으면 다음 화면의 로딩 오류 처리는 생략해도 되나요?",
          "answer": "브라우저가 미리 받지 않거나 캐시가 사라질 수 있어요. 실제 진입에서도 로딩·오류·재시도를 처리해요."
        }
      ],
      "sources": [
        {
          "title": "MDN · rel=preload",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload"
        },
        {
          "title": "MDN · rel=prefetch",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/prefetch"
        }
      ],
      "scenario": "설정 버튼을 누르면 데이터를 받느라 창이 늦게 열려요. 미리 받아두고 싶지만, 첫 화면까지 느려지게 하고 싶지는 않아요.",
      "goal": "사전 로딩 실패 후 실제 진입에서 새 요청을 만들도록 Promise를 관리할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/deduplication",
          "reason": "진행 중 Promise 공유와 실패 후 참조 정리의 역할을 확인해요."
        },
        {
          "id": "cache-storage/http-cache",
          "reason": "미리 받은 자원의 재사용 조건을 연결해요."
        }
      ]
    },
    {
      "slug": "browser-storage",
      "number": "5.3",
      "title": "브라우저 저장소",
      "summary": "저장 성공을 확인한 뒤 화면을 갱신해요. 다른 문서의 localStorage 변경은 storage 이벤트로 받아요.",
      "duration": 25,
      "objectives": [
        "localStorage·sessionStorage의 범위와 수명 비교하기",
        "동기 저장과 JSON 변환의 비용 찾기",
        "IndexedDB 트랜잭션 완료와 실패 처리하기",
        "storage 이벤트를 받을 문서 예측하기"
      ],
      "sections": [
        {
          "title": "저장값을 공유하는 범위부터 확인해요",
          "paragraphs": [
            "localStorage는 일반적으로 같은 출처의 탭들이 공유해요. 출처는 프로토콜·호스트·포트의 조합이에요. 브라우저를 닫은 뒤에도 값이 남을 수 있어요.",
            "영구 보관을 보장하지는 않아요. 사용자 삭제나 브라우저 정책에 따라 사라질 수 있어요. 다른 사이트에 포함된 문서에는 저장소 분할 같은 추가 정책도 적용될 수 있어요.",
            "sessionStorage는 출처와 최상위 탭의 세션으로 나뉘어요. 같은 탭의 새로고침에는 남고, 탭 세션이 끝나면 사라져요.",
            "새 탭이 opener, 즉 자신을 연 창을 가지고 있으면 처음 값을 복사받을 수 있어요. 복사 후의 변경을 두 탭이 계속 공유하는 것은 아니에요."
          ],
          "table": {
            "caption": "브라우저 저장소의 범위와 실행 방식",
            "headers": [
              "저장소",
              "일반적인 공유 범위·수명",
              "읽기·쓰기"
            ],
            "rows": [
              [
                "localStorage",
                "같은 출처의 문서 / 세션 뒤에도 남을 수 있음",
                "동기 / 문자열"
              ],
              [
                "sessionStorage",
                "같은 출처·같은 최상위 탭 세션 / 새로고침 후 유지",
                "동기 / 문자열"
              ],
              [
                "IndexedDB",
                "같은 출처의 문서 / 삭제·브라우저 정책 영향",
                "비동기 / 구조화된 데이터·트랜잭션"
              ]
            ]
          }
        },
        {
          "title": "저장 방식과 완료 시점을 살펴봐요",
          "paragraphs": [
            "localStorage의 getItem·setItem은 작업이 끝날 때까지 현재 JavaScript 실행을 기다리게 하는 동기 API예요. 객체를 문자열로 바꾸는 JSON.stringify도 동기로 실행해요.",
            "큰 문서를 자주 변환하고 저장하면 입력과 렌더링이 늦어질 수 있어요. setTimeout으로 시작을 늦춰도 한 번의 큰 변환 비용은 남아요.",
            "IndexedDB는 데이터를 비동기로 읽고 쓰며, 여러 변경을 트랜잭션으로 묶을 수 있어요. 트랜잭션은 변경을 모두 반영하거나 모두 취소하는 단위예요. 구조화된 데이터와 검색용 인덱스도 지원해요.",
            "put 요청 하나의 성공이 전체 저장 완료를 뜻하지는 않아요. transaction의 complete에서 완료를 표시해요. abort·error에서는 실패를 처리해요."
          ]
        },
        {
          "title": "저장이 안 됐을 때 초안을 남겨둬요",
          "paragraphs": [
            "공간 부족, 접근 제한, 잘못된 데이터 때문에 저장이 실패할 수 있어요. JSON 변환과 저장 호출을 함께 오류 처리해요.",
            "실패하면 편집 내용을 메모리에 남기고 미저장 상태를 보여줘요. 재시도나 내보내기 경로가 있으면 사용자가 내용을 복구하기 쉬워요.",
            "아래 HTML은 저장 함수와 화면 갱신을 모두 포함해요. JSON 문자열 변환과 저장이 성공한 뒤에만 완료를 표시해요. 실패 버튼은 실제 저장 공간을 채우지 않고 저장 함수에서 오류를 일으켜요."
          ],
          "codeLabel": "실행 예제 · storage-lab.html 전체 · 두 탭을 같은 HTTP 주소로 열기",
          "code": "<!doctype html>\n<html lang=\"ko\">\n<meta charset=\"utf-8\">\n<title>저장소 실습</title>\n<label>초안 <textarea id=\"draft\">학습 기록</textarea></label>\n<button id=\"local\">localStorage 저장</button>\n<button id=\"session\">sessionStorage 저장</button>\n<button id=\"fail\">저장 실패 재현</button>\n<button id=\"clear\">실습값 삭제</button>\n<pre id=\"status\">아직 저장하지 않았어요.</pre>\n<script>\n  const key = 'foundations-storage-lab';\n  const draft = document.querySelector('#draft');\n  const status = document.querySelector('#status');\n  function save(area, writer = value => area.setItem(key, value)) {\n    try {\n      const value = JSON.stringify({ text: draft.value, savedAt: Date.now() });\n      writer(value);\n      status.textContent = '현재 창에서 저장 완료';\n    } catch (error) {\n      status.textContent = '미저장: ' + error.name;\n    }\n  }\n  document.querySelector('#local').onclick = () => save(localStorage);\n  document.querySelector('#session').onclick = () => save(sessionStorage);\n  document.querySelector('#fail').onclick = () => save(localStorage, () => {\n    throw new DOMException('실습용 저장 실패', 'QuotaExceededError');\n  });\n  document.querySelector('#clear').onclick = () => {\n    localStorage.removeItem(key);\n    sessionStorage.removeItem(key);\n    status.textContent = '이 창의 실습값을 삭제했어요.';\n  };\n  addEventListener('storage', event => {\n    if (event.key !== key) return;\n    const name = event.storageArea === localStorage ? 'localStorage' : 'sessionStorage';\n    status.textContent = '다른 문서의 ' + name + ' 변경: ' + event.newValue;\n  });\n</script>\n</html>",
          "codeResult": "저장 버튼을 누른 창은 현재 창에서 저장 완료를 표시해요. 다른 탭은 localStorage 변경 알림을 받아요. 실패 버튼을 누르면 초안을 지우지 않고 미저장: QuotaExceededError를 표시해요."
        },
        {
          "title": "storage 이벤트는 다른 문서가 받아요",
          "paragraphs": [
            "localStorage를 바꾸면 같은 저장 영역을 공유하는 다른 문서가 storage 이벤트를 받아요. 값을 바꾼 창에는 오지 않으므로 그 창의 화면은 직접 갱신해요.",
            "sessionStorage 이벤트는 같은 출처이면서 같은 최상위 탭에 속한 다른 문서가 받아요. 해당 탭의 iframe은 대상이 될 수 있지만 일반적인 다른 탭은 아니에요.",
            "변경 알림만으로 편집 충돌이 해결되지는 않아요. 다른 탭의 값으로 현재 초안을 바꿀지, 충돌을 안내할지 정해요."
          ]
        }
      ],
      "exercise": {
        "title": "두 탭의 저장 알림과 실패 상태 확인하기",
        "prompt": "제공한 HTML로 같은 주소의 두 탭에서 localStorage와 sessionStorage를 비교해요. 각 클릭은 다른 저장값을 만들어 알림을 구분해요.",
        "steps": [
          "A에서 localStorage 저장을 눌러요. A는 직접 갱신한 저장 완료, B는 다른 문서의 변경 알림을 표시하는지 확인해요.",
          "A에서 sessionStorage 저장을 눌러요. B의 변경 알림이 추가되지 않는지 확인해요.",
          "A의 입력 내용을 바꾼 뒤 저장 실패 재현을 눌러요. 입력은 남고 미저장: QuotaExceededError가 표시되는지 봐요.",
          "실습을 끝내면 두 탭 중 하나에서 실습값 삭제를 눌러요. 다른 탭에서도 sessionStorage 실습값 삭제를 위해 같은 버튼을 누르고, 서버 터미널에서 Ctrl+C를 눌러 종료해요."
        ],
        "answer": [
          "localStorage를 바꾼 A에는 자신의 storage 이벤트가 오지 않아요. A의 완료 표시는 save 함수가 직접 바꾼 것이고, B의 표시는 이벤트 처리 결과예요.",
          "별도 최상위 탭의 sessionStorage는 공유되지 않으므로 B에는 새 이벤트가 오지 않아요. A를 새로고침해도 같은 탭 세션의 저장값은 남아요.",
          "실패 버튼은 실제 공간을 채우지 않고 저장 실패를 재현해요. textarea 내용과 미저장 표시를 유지하므로 다시 저장할 수 있어요."
        ],
        "kind": "project",
        "preparation": [
          "Chrome과 Python 3가 있는 환경을 준비해요. Python은 HTML을 HTTP로 제공하는 용도로만 사용해요.",
          "빈 실습 폴더에 본문의 HTML 전체를 storage-lab.html로 저장해요.",
          "그 폴더의 터미널에서 python3 -m http.server 8008 --bind 127.0.0.1을 실행해요. 8008이 사용 중이면 다른 포트를 정하고 주소도 함께 바꿔요.",
          "http://127.0.0.1:8008/storage-lab.html을 두 탭 A·B에 열어요. 두 탭은 같은 프로토콜·호스트·포트를 사용해야 해요."
        ],
        "expected": "localStorage 변경은 다른 탭에 알림을 보내고 sessionStorage 변경은 보내지 않아야 해요. 실패 재현 후 입력이 유지되고 미저장 표시가 나오면 완료예요."
      },
      "checks": [
        {
          "question": "IndexedDB 요청 하나가 성공했으면 저장 완료로 표시해도 되나요?",
          "answer": "뒤의 요청이 실패하거나 트랜잭션이 취소될 수 있어요. 전체 트랜잭션의 complete를 확인해요."
        },
        {
          "question": "localStorage를 바꾼 탭의 React 상태도 storage 이벤트로 갱신되나요?",
          "answer": "값을 바꾼 창에는 그 이벤트가 오지 않아요. 같은 창의 상태 갱신 함수는 직접 호출해야 해요."
        }
      ],
      "sources": [
        {
          "title": "MDN · Web Storage API",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API"
        },
        {
          "title": "MDN · sessionStorage",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage"
        },
        {
          "title": "MDN · IndexedDB API",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API"
        },
        {
          "title": "MDN · IndexedDB 트랜잭션 완료",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event"
        },
        {
          "title": "MDN · storage 이벤트",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event"
        },
        {
          "title": "MDN · 저장 공간 제한과 제거 정책",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria"
        }
      ],
      "scenario": "같은 주소를 연 두 탭에서 초안을 편집해요. 한 탭의 저장값은 바뀌는데 다른 탭의 화면은 그대로이고, 가끔 저장도 실패해요.",
      "goal": "localStorage 저장 성공·실패와 다른 문서의 변경 알림을 구분해 처리할 수 있어요.",
      "prerequisites": [
        {
          "id": "security/origin-and-site",
          "reason": "저장소를 공유하는 출처와 사이트의 경계를 구분해요."
        }
      ]
    },
    {
      "slug": "save-frequency",
      "number": "5.4",
      "title": "저장 빈도 제어",
      "summary": "저장 횟수는 디바운스로 줄이고, 저장 완료 표시는 현재 편집 버전과 저장한 버전이 같을 때만 켜요.",
      "duration": 30,
      "objectives": [
        "스로틀·디바운스의 실행 시점 비교하기",
        "leading·trailing·maxWait 옵션 구분하기",
        "저장 횟수와 한 번의 저장 비용 나누기",
        "현재 편집 버전과 저장 완료 버전 비교하기"
      ],
      "sections": [
        {
          "title": "입력이 멈춘 뒤 저장할지, 계속 저장할지 골라요",
          "paragraphs": [
            "디바운스는 연속 호출을 묶는 방법이에요. 마지막 호출 뒤 일정 시간 동안 새 호출이 없을 때 실행하는 방식이 대표적이에요. 스로틀은 호출이 계속돼도 정한 간격에 따라 실행 빈도를 제한해요.",
            "leading은 묶음의 첫 호출을, trailing은 뒤에 남은 최신 호출을 처리하는 옵션이에요. 디바운스와 스로틀 모두 구현에 따라 경계 동작이 다르니 쓰는 라이브러리의 규칙을 확인해요.",
            "trailing 디바운스만 쓰면 입력이 계속될 때 저장이 계속 밀릴 수 있어요. maxWait는 이 대기의 상한을 정해요. 다만 메인 스레드가 막히면 실제 실행은 더 늦어질 수 있어요."
          ]
        },
        {
          "title": "한 번의 저장이 무거운지도 확인해요",
          "paragraphs": [
            "저장 10회를 1회로 줄여도 100MB를 한 번 변환하는 비용은 남아요. 변경 부분만 저장하거나 데이터를 나누는 방법을 함께 검토해요. 저장소와 워커를 활용할 수 있는지도 별도로 살펴봐요.",
            "디바운스 함수를 렌더마다 새로 만들면 대기 중인 호출을 일관되게 관리하기 어려워요. 같은 함수 참조를 유지해요.",
            "화면을 떠날 때 대기 호출을 취소할지(cancel), 바로 실행할지(flush) 정해요. 페이지가 닫히는 순간의 비동기 저장은 완료를 보장하지 않으므로 평소에도 저장을 진행해요."
          ]
        },
        {
          "title": "어느 내용이 저장됐는지 버전으로 확인해요",
          "paragraphs": [
            "문서 ID는 저장 대상을, 편집 버전은 그때의 내용을 구분해요. 버전 4를 저장하는 동안 5로 편집했다면 4의 성공으로 모두 저장됐다고 표시하면 안 돼요.",
            "아래 예제는 한 문서를 한 편집기에서 다뤄요. saveToServer는 서버 저장이 완료되면 성공한다고 가정해요. 보낼 때의 내용과 버전을 사본으로 잡아둬요.",
            "한 번에 요청 하나만 보내 순서가 뒤집히지 않게 해요. 저장 중 새 편집이 생기면 최신 사본을 이어서 저장해요.",
            "여러 탭이나 사용자의 저장 순서까지 이 코드가 보장하지는 않아요. 서버에서 예상 버전과 현재 버전을 비교하는 등의 충돌 처리가 필요해요."
          ],
          "codeLabel": "읽는 예제 · Lodash와 서버·화면 함수를 생략한 저장 흐름",
          "code": "import debounce from 'lodash/debounce';\n\nlet version = 0;\nlet savedVersion = 0;\nlet latest = { text: '', version: 0 };\nlet running = false;\n\nasync function flushLatest() {\n  if (running || savedVersion === version) return;\n  running = true;\n  try {\n    while (savedVersion < version) {\n      const snapshot = latest;\n      await saveToServer(snapshot);\n      savedVersion = snapshot.version;\n      showSaved(savedVersion === version);\n    }\n  } catch (error) {\n    showSaveError(error); // 내용과 버전을 유지, 수동 재시도 제공\n  } finally {\n    running = false;\n  }\n}\n\nconst schedule = debounce(flushLatest, 500, { maxWait: 3000 });\nfunction onEdit(text) {\n  latest = { text, version: ++version };\n  showSaved(false);\n  schedule();\n}\n// 재시도 버튼: flushLatest()\n// 문서 전환 시 이 상태를 문서별로 분리해요.",
          "codeResult": "저장 중 편집해도 이전 버전의 성공으로 완료 표시를 켜지 않아요. 최신 버전까지 순서대로 저장하고 실패하면 내용·버전을 유지해 재시도할 수 있게 해요."
        }
      ],
      "exercise": {
        "title": "입력과 저장의 버전 타임라인 채우기",
        "prompt": "입력 시각과 응답 시각을 따라 version·savedVersion·저장 완료 표시를 적어요.",
        "steps": [
          "0·200·400ms 입력으로 첫 저장 시작 시각이 900ms인 이유를 적어요.",
          "1,000ms와 1,900ms에서 현재 버전과 저장 완료 버전을 각각 적어요.",
          "1,900ms에 모두 저장됐다는 표시를 켜도 되는지 판단해요.",
          "버전 4 저장 실패 후 유지할 내용·버전을 적고, 재시도가 성공한 뒤의 두 버전을 적어요."
        ],
        "answer": [
          "마지막 입력 400ms에서 새 입력 없이 500ms가 지나 첫 저장은 가정한 900ms에 시작해요.",
          "1,000ms에는 version=4·savedVersion=0이에요. 1,900ms에 버전 3의 응답을 받으면 version=4·savedVersion=3이므로 미저장 표시를 유지해요.",
          "버전 4 저장 실패 뒤에도 ABCD·version=4·savedVersion=3을 유지해요. 같은 버전 재시도가 성공하면 둘 다 4가 돼 저장 완료로 표시해요."
        ],
        "kind": "reasoning",
        "preparation": [
          "읽는 예제의 debounce는 Lodash의 trailing 500ms, maxWait 3,000ms 설정이에요. 라이브러리를 설치하지 않고 다음 입력·응답 시각으로 판단해요.",
          "입력 A는 0ms·버전 1, AB는 200ms·버전 2, ABC는 400ms·버전 3에 발생해요.",
          "첫 저장은 900ms에 시작해 1,900ms에 성공해요. 그 사이 1,000ms에 ABCD·버전 4를 입력해요.",
          "다른 실행 지연은 없어요. 이어지는 버전 4 저장은 첫 시도에 실패하고 수동 재시도는 성공한다고 가정해요."
        ],
        "expected": "첫 응답 시 version=4·savedVersion=3이어서 미저장 상태를 유지하고, 버전 4 재시도 성공 후에만 모두 저장됨으로 바꾼다고 설명하면 완료예요."
      },
      "checks": [
        {
          "question": "디바운스만 쓰면 입력이 계속돼도 주기적으로 저장되나요?",
          "answer": "trailing 디바운스만으로는 계속 밀릴 수 있어요. maxWait나 별도 주기 정책으로 대기 상한을 정할 수 있어요."
        },
        {
          "question": "오래된 응답을 화면에서 무시하면 서버 덮어쓰기도 막을 수 있나요?",
          "answer": "화면 갱신과 서버 저장 순서는 별개예요. 한 편집기에서는 요청을 순서대로 보내고, 여러 작성자가 있다면 서버의 버전 검사 등으로 충돌을 처리해요."
        }
      ],
      "sources": [
        {
          "title": "Lodash · debounce",
          "url": "https://lodash.com/docs/4.17.21#debounce"
        },
        {
          "title": "Lodash · throttle",
          "url": "https://lodash.com/docs/4.17.21#throttle"
        },
        {
          "title": "MDN · Web Storage의 동기 동작",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API"
        }
      ],
      "scenario": "입력마다 저장하니 화면이 느려져서 저장 간격을 늘렸어요. 그런데 저장 중에 더 입력해도 이전 요청이 끝나면 모두 저장됐다고 표시돼요.",
      "goal": "저장 응답의 버전과 현재 편집 버전을 비교해 저장 완료 표시를 결정할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/race-conditions",
          "reason": "오래된 결과의 반영 조건을 편집 버전과 연결해요."
        },
        {
          "id": "cache-storage/browser-storage",
          "reason": "호출 횟수와 한 번의 저장 비용을 나눠 생각해요."
        }
      ]
    }
  ]
};

export const serverChapter: Chapter = {
  "slug": "server-concurrency",
  "number": 6,
  "title": "서버 연계 심화 — 멱등성과 원자성",
  "description": "응답을 못 받은 주문을 안전하게 재시도하고, 동시에 온 같은 요청이 중복 실행되지 않게 설계해요.",
  "priority": "서버 동시성으로 확장",
  "lessons": [
    {
      "slug": "idempotent-retry",
      "number": "6.1",
      "title": "재시도와 멱등성",
      "summary": "시간 초과만으로 서버 실패를 알 수는 없어요. 같은 주문의 재시도에는 같은 멱등성 키와 요청 내용을 써요.",
      "duration": 30,
      "objectives": [
        "시간 초과와 서버 처리 실패 구분하기",
        "같은 작업의 재시도에서 키와 내용 유지하기",
        "멱등성 키와 CSRF 토큰의 목적 구분하기",
        "처리 중·성공·실패의 재시도 규칙 정하기"
      ],
      "sections": [
        {
          "title": "응답이 없어도 주문은 저장됐을 수 있어요",
          "paragraphs": [
            "서버가 주문을 저장한 뒤 응답이 오는 길에 연결이 끊길 수 있어요. 클라이언트에는 오류가 보여도 주문은 이미 생겼을 수 있어요. 새 주문을 바로 보내면 중복될 수 있어요.",
            "재시도 전에 조회해 주문이 없음을 확인해도 충분하지 않아요. 조회 직후 이전 요청이 저장을 끝내거나 다른 재시도가 시작할 수 있어요.",
            "클라이언트 취소도 완료된 서버 변경을 되돌리지는 않아요. 서버가 같은 작업을 알아보고 중복 실행을 막는 규칙이 필요해요."
          ]
        },
        {
          "title": "같은 작업에는 같은 키를 써요",
          "paragraphs": [
            "멱등성은 같은 요청을 반복해도 의도한 서버 효과가 추가로 바뀌지 않는 성질이에요. 멱등성 키는 같은 작업의 재시도를 서버가 알아보게 하는 식별값이에요.",
            "첫 시도 전에 키를 만들고 같은 요청 내용과 함께 보관해요. 같은 주문을 재시도할 때는 둘 다 재사용해요. 새 주문을 시작할 때 새 키를 만들어요.",
            "서버는 인증된 사용자·작업 종류·키로 요청을 구분해요. 같은 키에 다른 내용이 오면 충돌로 거절해요.",
            "교차 사이트 요청 위조(CSRF, Cross-Site Request Forgery) 토큰은 다른 사이트가 사용자 모르게 보낸 요청을 막기 위한 검증값이에요. 멱등성 키는 중복 실행을 막는 값이므로 서로 대신할 수 없어요. 인증·인가도 별도로 필요해요.",
            "아래 API는 서버가 같은 키의 결과를 재사용하도록 구현했다고 가정해요. 헤더에 키를 붙이는 것만으로 서버 동작이 바뀌지는 않아요."
          ],
          "codeLabel": "읽는 예제 · 서버의 멱등성 규칙을 전제로 한 클라이언트 요청 구성",
          "code": "function createOrderAttempt(order) {\n  const key = crypto.randomUUID();\n  const body = JSON.stringify(order); // 재시도 사이에 동일한 스냅샷\n\n  return async function retrySameOrder() {\n    const response = await fetch('/api/orders', {\n      method: 'POST',\n      headers: {\n        'Content-Type': 'application/json',\n        'Idempotency-Key': key,\n        // 쿠키 인증이면 서버 계약에 맞는 CSRF 방어도 필요\n      },\n      body,\n    });\n    if (!response.ok) throw new Error('주문 결과 확인이 필요합니다');\n    return response.json();\n  };\n}\nconst submitOrRetry = createOrderAttempt({ productId: 'book-1', quantity: 1 });\n// 첫 시도와 같은 작업의 재시도 모두 submitOrRetry() 호출",
          "codeResult": "createOrderAttempt를 한 번 호출하면 키와 요청 문자열이 고정돼요. 반환된 submitOrRetry를 다시 호출해도 같은 키·본문을 보내요. 결과 재사용은 서버가 구현해야 해요."
        },
        {
          "title": "서버 상태마다 재시도 결과를 정해요",
          "paragraphs": [
            "서버는 키와 함께 요청 내용의 비교값, 처리 상태, 최종 결과를 보관해요. 아직 처리 중이면 중복 요청을 기다리게 할 수 있어요. 또는 202·409와 다시 확인할 방법을 알려줄 수 있어요.",
            "성공한 작업은 저장된 결과를 반환해요. 실패도 보관할지, 다시 실행할지는 API 규칙으로 정해요.",
            "Stripe는 실행이 시작된 요청의 결과를 보관하고 같은 키에 500 응답도 다시 반환해요. 실행 전 검증 실패나 동시성 충돌은 다르게 처리해요. 다른 API에도 같은 규칙이 있다고 가정하지는 않아요.",
            "키 보관 기간이 끝나면 중복 방지 범위도 달라져요. 재시도를 허용할 기간과 맞춰야 해요.",
            "예제의 키는 현재 페이지에만 남아요. 새로고침 후에도 재시도하려면 키·요청 내용·상태를 복구할 수 있어야 해요. 오류 뒤 새 키를 만들면 서버는 새 작업으로 볼 수 있어요."
          ]
        }
      ],
      "exercise": {
        "title": "응답 유실 후 재시도 요청 고르기",
        "prompt": "서버에 이미 O1이 있는 상황에서 세 요청의 결과를 비교해요.",
        "steps": [
          "K1·수량 1로 재시도하면 주문 개수와 반환 ID가 무엇인지 적어요.",
          "K2·수량 1로 새 키를 보내면 같은 작업으로 식별되는지 판단해요.",
          "K1·수량 2로 보내면 서버가 어떻게 응답해야 하는지 적어요.",
          "새로고침 후에도 같은 주문을 재시도하려면 클라이언트가 복구해야 할 값을 적어요."
        ],
        "answer": [
          "K1·수량 1은 저장된 O1을 반환하고 주문은 하나예요. 응답 유실이 주문 실패를 뜻하지 않기 때문이에요.",
          "K2는 별도 작업으로 식별돼 두 번째 주문을 만들 수 있어요. 같은 키 K1에 수량 2를 넣으면 저장된 요청과 달라 충돌로 거절해야 해요.",
          "새로고침 뒤 복구할 값은 키, 요청 내용의 사본, 처리 상태예요. 서버가 키를 얼마나 보관하는지도 재시도 규칙에 포함해요."
        ],
        "kind": "reasoning",
        "preparation": [
          "실제 주문·결제 요청을 보내지 않는 사고 실습이에요. 코드의 /api/orders는 구현된 서버가 아니라 API 규칙을 설명하는 주소예요.",
          "사용자 U가 키 K1·수량 1로 요청했고, 서버는 주문 O1과 성공 결과를 저장했어요. 클라이언트가 응답을 받기 전 연결이 끊겼다고 가정해요.",
          "서버는 같은 사용자·작업·키와 같은 내용에는 저장된 결과를 반환하고, 같은 키·다른 내용은 거절해요. 키 보관 기간은 아직 지나지 않았어요."
        ],
        "expected": "K1·같은 본문은 O1 재사용, K2는 별도 작업, K1·다른 본문은 충돌로 구분하면 완료예요. 재시도용 키와 요청 사본을 함께 보관해야 한다고 설명해요."
      },
      "checks": [
        {
          "question": "fetch가 시간 초과됐으면 새 키로 다시 주문해도 되나요?",
          "answer": "서버가 이미 저장했을 수 있어요. 같은 주문이라면 기존 키와 내용을 유지해요. API 규칙에 따라 결과를 확인하거나 재시도해요."
        },
        {
          "question": "멱등성이 있으면 응답 코드도 항상 같아야 하나요?",
          "answer": "멱등성은 반복 요청이 만드는 서버 효과에 관한 성질이에요. 응답까지 같아야 한다는 일반 정의는 아니에요. 키로 결과를 재사용하는 방식은 API가 따로 정한 규칙이에요."
        },
        {
          "question": "멱등성 키가 있으면 CSRF 토큰은 생략해도 되나요?",
          "answer": "두 값의 목적이 달라요. 공격자가 새 키를 보내는 것을 멱등성만으로 막을 수는 없어요. 인증 방식에 맞는 CSRF 방어도 필요해요."
        }
      ],
      "sources": [
        {
          "title": "RFC 9110 · Idempotent Methods",
          "url": "https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods"
        },
        {
          "title": "Stripe · Idempotent requests",
          "url": "https://docs.stripe.com/api/idempotent_requests"
        }
      ],
      "scenario": "주문 버튼을 눌렀는데 응답을 기다리다 시간이 초과됐어요. 다시 누르면 같은 주문이 두 번 생길 수도 있을까요?",
      "goal": "응답이 유실된 작업의 재시도에 사용할 키와 요청 내용을 결정할 수 있어요.",
      "prerequisites": [
        {
          "id": "async/cancellation",
          "reason": "클라이언트 오류·취소가 서버 변경 취소를 뜻하지 않는다는 점을 확인해요."
        },
        {
          "id": "security/xss-and-csrf",
          "reason": "CSRF 토큰의 보안 목적과 멱등성 키의 중복 방지 목적을 구분해요."
        }
      ]
    },
    {
      "slug": "atomic-deduplication",
      "number": "6.2",
      "title": "동시 요청의 중복 방지",
      "summary": "고유 제약으로 처리 권한을 먼저 확보해요. 같은 DB의 주문 변경과 결과 기록은 한 트랜잭션으로 묶어요.",
      "duration": 35,
      "objectives": [
        "조회 후 생성 사이의 경쟁 재현하기",
        "고유 제약으로 처리 권한 확보하기",
        "주문 변경과 결과 기록을 한 트랜잭션으로 묶기",
        "DB 롤백이 되돌릴 수 없는 외부 작업 구분하기"
      ],
      "sections": [
        {
          "title": "없다고 읽은 것만으로 실행 권한이 생기지는 않아요",
          "paragraphs": [
            "요청 A와 B는 둘 다 같은 키의 행이 없다고 읽을 수 있어요. 둘 다 주문을 만든 뒤 키를 기록하면 이미 중복 주문이 생겨요.",
            "메모리 변수로 실행 중 표시를 해도 다른 서버 인스턴스는 그 값을 몰라요. 여러 서버가 함께 쓰는 DB에서 경쟁을 판정해야 해요.",
            "고유 제약은 정한 열의 값이 중복되지 않게 하는 DB 규칙이에요. 사용자·작업·키 조합에 이 제약을 두고 먼저 INSERT한 요청만 실행하게 해요. DB가 이 검사를 하나의 나눌 수 없는 동작, 즉 원자적으로 처리해요."
          ]
        },
        {
          "title": "키·주문·결과를 함께 저장해요",
          "paragraphs": [
            "트랜잭션은 여러 변경을 모두 반영하거나 모두 취소하는 단위예요. 키 등록, 주문 생성, 결과 기록을 한 트랜잭션에 넣으면 중간 상태만 남는 일을 막을 수 있어요.",
            "아래 예제는 PostgreSQL의 기본 Read Committed 격리 수준을 사용해요. 이 수준에서는 각 SQL 문장이 시작할 때 이미 커밋된 데이터를 봐요. 커밋은 변경을 확정하고, 롤백은 미확정 변경을 취소하는 일이에요.",
            "주문과 멱등성 기록은 같은 DB에 있다고 가정해요. 짧은 DB 작업만 수행하며 외부 결제는 포함하지 않아요. (actor_id, operation, key)는 기본 키이고 actor_id는 인증 결과에서 가져와요.",
            "request_hash는 필드 순서 같은 표현 차이를 정리한 요청 내용의 비교값이에요. 같은 키로 다른 내용을 실행하는 일을 막는 데 써요.",
            "키가 겹치면 뒤의 INSERT는 앞선 트랜잭션이 끝나기를 기다릴 수 있어요. 앞선 작업이 커밋돼 자신의 INSERT가 0행을 반환하면, 다음 SELECT 문장으로 저장된 결과를 읽어요. 같은 SQL 문장의 이전 조회 상태에 기대지 않아요."
          ],
          "codeLabel": "읽는 예제 · PostgreSQL SQL과 서버 분기 의사 코드 · 실행 스크립트 아님",
          "code": "-- idempotency에 PRIMARY KEY (actor_id, operation, key)가 있다고 가정\nBEGIN;\nINSERT INTO idempotency\n  (actor_id, operation, key, request_hash, state)\nVALUES (:actor, 'create-order', :key, :hash, 'processing')\nON CONFLICT (actor_id, operation, key) DO NOTHING\nRETURNING key;\n\n-- 1행 반환: 이 트랜잭션이 처리 권한을 얻음\n--   orders에 주문 생성\n--   idempotency에 state='succeeded', response_json=결과 기록\n--   COMMIT 후 클라이언트에 결과 반환\n\n-- 0행 반환: 앞선 작업이 이미 커밋됨\n--   다음 별도 SELECT로 request_hash와 response_json 조회\n--   hash가 다르면 ROLLBACK 후 충돌 응답\n--   같으면 COMMIT 후 저장된 결과 반환\n\n-- 작업 중 오류: ROLLBACK. 키 행과 주문 변경 모두 취소\n-- 이 설계는 성공 결과를 보관하며 실패 자체는 보관하지 않음",
          "codeResult": "A의 커밋 전에는 중복 키를 등록하려는 B가 기다려요. A가 커밋하면 B는 새 주문을 만들지 않고 다음 SELECT로 기존 결과를 읽어요. A가 롤백하면 B가 키를 등록할 수 있어요."
        },
        {
          "title": "기다림과 실패 이후의 동작도 정해요",
          "paragraphs": [
            "트랜잭션으로 감싸기만 해서는 모든 조회 후 생성 경쟁이 사라지지 않아요. 고유 제약, 다른 접근을 기다리게 하는 잠금, 어떤 변경을 읽을지 정하는 격리 수준을 함께 선택해요.",
            "서로의 잠금을 기다리는 교착 상태나 동시에 실행할 수 없는 충돌로 요청이 실패할 수 있어요. 잠금 대기 시간이 초과되기도 해요. 이런 경우의 재시도·오류 반환 규칙을 정해요.",
            "위 설계는 처리 중 행도 최종 결과와 함께 커밋해요. 다른 요청은 미완료 행을 읽기보다 키 충돌에서 기다려요.",
            "긴 작업에서 처리 중 상태를 먼저 커밋하려면 복구 설계가 더 필요해요. 작업 소유자, 처리 기한, 장애 후 재개, 중복 방지, 상태 조회를 정해야 처리 중에 멈춘 작업을 구분할 수 있어요."
          ]
        },
        {
          "title": "외부 결제는 DB 롤백으로 취소되지 않아요",
          "paragraphs": [
            "트랜잭션 안에서 외부 결제를 호출해도 결제 시스템까지 같은 트랜잭션이 되지는 않아요. 결제 후 로컬 DB가 롤백되면 재시도에서 결제가 중복될 수 있어요.",
            "외부 서비스의 멱등성 키와 결과 조회를 함께 검토해요. 두 시스템의 기록을 비교해 차이를 바로잡는 복구 방법도 필요해요.",
            "outbox는 업무 변경과 보낼 이벤트를 같은 DB 트랜잭션에 기록하는 방법이에요. 이후 별도 작업이 이벤트를 전달해요. 전달은 중복될 수 있으므로 받는 쪽도 같은 이벤트의 반복을 처리해야 해요.",
            "정확히 한 번 처리한다는 말에는 보장 범위를 붙여요. 어느 시스템의 어떤 변경을 한 번으로 제한하는지 설명하면 복구 설계가 선명해져요."
          ]
        }
      ],
      "exercise": {
        "title": "동시 요청의 대기와 결과 재사용 추적하기",
        "prompt": "A가 키 등록 → B가 같은 키 등록 시도 → A가 주문·결과 기록 → A가 커밋하는 순서를 따라가요.",
        "steps": [
          "B가 어느 명령에서 기다리는지 표시해요. A 커밋 후 B의 INSERT 반환 행 수를 적어요.",
          "B가 다음 SELECT로 읽을 결과와 최종 주문 개수를 적어요.",
          "A가 커밋하기 전 롤백한 경우로 바꿔요. B가 키를 등록하고 주문을 만들 수 있는지 적어요.",
          "A가 커밋한 뒤 응답만 유실된 경우 재시도가 사용할 기록을 적어요.",
          "외부 결제를 A의 트랜잭션 안에서 호출했다면 DB 롤백으로 결제도 취소되는지 판단해요."
        ],
        "answer": [
          "제약이 없으면 A와 B가 모두 없음으로 읽고 주문 두 개를 만들 수 있어요. 기본 격리 수준에서 트랜잭션만 추가해도 이 경쟁은 남아요.",
          "고유 제약이 같은 키의 실행 권한을 정해요. A가 커밋하면 B의 INSERT는 0행을 반환하고, 다음 SELECT로 A의 결과를 읽어요. 본문 비교값이 다르면 충돌로 거절해요.",
          "커밋 전 오류는 키와 주문을 함께 롤백해요. 기다리던 B는 키를 등록하고 작업할 수 있어요. 커밋 후 응답만 유실되면 이미 저장된 결과를 재사용해요.",
          "외부 결제는 이 DB 트랜잭션의 원자성 범위 밖이에요. 실제 API로 확장할 때 외부 서비스의 멱등성과 복구 규칙도 설계해요."
        ],
        "kind": "reasoning",
        "preparation": [
          "PostgreSQL을 실행하지 않고 두 세션의 순서를 추적하는 사고 실습이에요. SQL의 콜론 변수와 주석 분기는 그대로 실행하는 스크립트가 아니에요.",
          "Read Committed, 같은 DB의 idempotency·orders 테이블, (actor_id, operation, key) 기본 키를 가정해요. 키는 실습 동안 삭제되지 않아요.",
          "요청 A·B는 같은 사용자·작업·키·내용이에요. 주문 변경과 결과 기록은 각 요청의 한 트랜잭션 안에서 처리해요.",
          "외부 결제나 메시지 전송은 없어요. 마지막 단계에서만 이 경계 밖의 작업을 따로 검토해요."
        ],
        "expected": "A 커밋 시 B의 INSERT는 0행·다음 SELECT는 기존 결과·주문은 1개예요. A 롤백 시 B가 처리 권한을 얻고, 외부 결제는 DB 롤백 범위 밖임을 설명하면 완료예요."
      },
      "checks": [
        {
          "question": "조회 결과가 없었으면 다른 요청보다 먼저 생성할 권한을 얻은 건가요?",
          "answer": "조회와 생성 사이에 다른 요청이 들어올 수 있어요. 고유 제약이나 원자적인 조건부 변경 등으로 실행 권한을 확보해야 해요."
        },
        {
          "question": "주문을 커밋한 다음 멱등성 결과를 따로 저장해도 되나요?",
          "answer": "그 사이에 실패하면 주문만 있고 결과 기록은 없을 수 있어요. 같은 DB의 변경이라면 두 기록을 한 트랜잭션에 묶어요."
        },
        {
          "question": "DB를 롤백하면 외부 이메일 전송도 취소되나요?",
          "answer": "이미 보낸 이메일은 DB 롤백으로 되돌릴 수 없어요. 외부 작업의 중복 처리와 재시도·복구 방법을 따로 설계해요."
        }
      ],
      "sources": [
        {
          "title": "PostgreSQL · INSERT와 ON CONFLICT",
          "url": "https://www.postgresql.org/docs/current/sql-insert.html"
        },
        {
          "title": "PostgreSQL · 고유 제약",
          "url": "https://www.postgresql.org/docs/current/ddl-constraints.html"
        },
        {
          "title": "PostgreSQL · Transaction Isolation",
          "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
        },
        {
          "title": "AWS · Transactional outbox pattern",
          "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html"
        }
      ],
      "scenario": "같은 주문 키로 요청 두 개가 동시에 와요. 둘 다 DB에서 기존 주문이 없다고 읽었는데, 어느 요청만 실행하게 해야 할까요?",
      "goal": "동시 요청이 주문을 중복 생성하지 않도록 고유 제약과 트랜잭션 경계를 설계할 수 있어요.",
      "prerequisites": [
        {
          "id": "server-concurrency/idempotent-retry",
          "reason": "같은 키의 결과를 재사용한다는 API 규칙을 DB 처리와 연결해요."
        }
      ]
    }
  ]
};
