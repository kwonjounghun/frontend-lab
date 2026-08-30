/** 스택이 여러 프레임으로 쌓이도록 호출을 세 단계로 나눈다. */
function level3(kind: string): never {
  throw new Error(`의도적으로 던진 에러: ${kind}`);
}

function level2(kind: string) {
  return level3(kind);
}

export function level1(kind: string) {
  return level2(kind);
}

export function rejectLater(kind: string): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => reject(new Error(`지연 reject: ${kind}`)), 50);
  });
}
