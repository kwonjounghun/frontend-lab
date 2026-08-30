type OfferPayload = { id: string; reward: { amount: number } | null };

function readReward(payload: OfferPayload): number {
  // reward가 null이면 여기서 TypeError가 난다.
  return payload.reward!.amount;
}

function normalizeOffer(payload: OfferPayload) {
  return { id: payload.id, reward: readReward(payload) };
}

export function loadOfferFromServer() {
  return normalizeOffer({ id: "offer-1", reward: null });
}
