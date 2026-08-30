/**
 * 요청을 만드는 코드를 페이지 컴포넌트와 다른 파일에 둔다.
 * Initiator와 Call Stack이 이 파일을 가리키는지 확인하기 위한 것이다.
 */
export async function fetchDelayed(label: string, ms: number) {
  const res = await fetch(`/api/delay?ms=${ms}&label=${label}`);
  return res.json();
}

/** 중간 계층. Call Stack에 이 이름이 남는지 본다. */
export async function loadOfferSummary(ms: number) {
  return fetchDelayed("offer-summary", ms);
}
