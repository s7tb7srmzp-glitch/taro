/**
 * How the counselor reads particular cards, in their own words, collected as they corrected readings.
 * Given to Claude only for cards that were drawn, as a way of seeing and not as the card's only meaning.
 */
const COUNSELOR_READINGS: Record<string, string> = {
  "pip-pentacles-01": "밖에서 나에게 주어지는 현실적인 기회예요. 내가 스스로 자리를 만드는 이야기가 아니에요.",
  "pip-wands-08": "내 의지와 상관없이 어떤 일들이 빠르게 진행되는 거예요. 연락이나 소식으로 좁히지 않아요.",
  "pip-swords-05":
    "갈등 속에서 이기려는 마음이 앞서기 쉬워요. 승리의 가치와 그 대가를 어떻게 치를지를 묻고, 실익을 택하는 것이 진정한 승리예요.",
  "pip-cups-02": "새로운 인연이 나타나거나, 누군가와의 교류를 통해 새로운 가능성을 발견할 수 있어요. 연애로 한정하지 않아요.",
  "court-cups-page": "새로운 소식이나 인연, 뜻밖의 가능성이에요. 다정한 연락 한마디로 한정하지 않아요.",
  "major-19": "좋은 일만이 아니라, 결과가 명명백백하게 드러나는 때이기도 해요. 앞의 카드가 식어 있었다면 끝이 드러날 수도 있어요.",
};

export function counselorReading(cardId: string): string | undefined {
  return COUNSELOR_READINGS[cardId];
}
