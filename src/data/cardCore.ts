/**
 * The counselor's own core meaning for each card, and which way it moves. "주인공" is whoever the card
 * speaks for in its position: the client, the other person, or whoever makes the decision. Outside
 * the other person is where the client stands, so the direction turns around with the subject.
 */
export interface CardCore {
  meaning: string;
  direction: string;
}

export const CARD_CORE: Record<string, CardCore> = {
  // 0. 바보
  "major-00": { meaning: "재지 않고 가볍게 떠나요", direction: "주인공에게서 밖으로" },
  // 1. 마법사
  "major-01": { meaning: "가진 재료로 직접 만들어 내요", direction: "주인공에게서 밖으로" },
  // 2. 여사제
  "major-02": { meaning: "드러나지 않은 것을 직감으로 알아요", direction: "안으로" },
  // 3. 여황제
  "major-03": { meaning: "넉넉하게 돌보고 길러 내요", direction: "주인공에게서 밖으로" },
  // 4. 황제
  "major-04": { meaning: "기준을 세우고 책임지고 이끌어요", direction: "주인공에게서 밖으로" },
  // 5. 교황
  "major-05": { meaning: "믿을 만한 가르침과 약속을 따라요", direction: "밖에서 주인공에게" },
  // 6. 연인
  "major-06": { meaning: "마음이 이끄는 쪽을 선택하고 이어져요", direction: "서로 오가요" },
  // 7. 전차
  "major-07": { meaning: "뜻을 정하고 밀고 나가 이겨요", direction: "주인공에게서 밖으로" },
  // 8. 힘
  "major-08": { meaning: "억누르지 않고 부드럽게 다스려요", direction: "안에서 다스려요" },
  // 9. 은둔자
  "major-09": { meaning: "물러나 혼자 답을 찾아요", direction: "안으로" },
  // 10. 운명의 수레바퀴
  "major-10": { meaning: "뜻과 상관없이 판이 바뀌어요", direction: "밖에서 바뀌어요" },
  // 11. 정의
  "major-11": { meaning: "사실대로 따져 공정하게 결정해요", direction: "주인공이 저울질해요" },
  // 12. 매달린 사람
  "major-12": { meaning: "멈춘 채 다르게 바라봐요", direction: "멈춰 있어요" },
  // 13. 죽음
  "major-13": { meaning: "끝난 것을 보내고 새로 넘어가요", direction: "떠나보내요" },
  // 14. 절제
  "major-14": { meaning: "서로 다른 것을 알맞게 섞어요", direction: "주인공이 조절해요" },
  // 15. 악마
  "major-15": { meaning: "욕심이나 집착에 묶여 있어요", direction: "안에서 붙잡혀요" },
  // 16. 탑
  "major-16": { meaning: "믿던 것이 갑자기 무너져요", direction: "밖에서 바뀌어요" },
  // 17. 별
  "major-17": { meaning: "상처 뒤에 희망을 되찾아요", direction: "안에서 회복돼요" },
  // 18. 달
  "major-18": { meaning: "분명하지 않아 불안하고 헷갈려요", direction: "안에서 흔들려요" },
  // 19. 태양
  "major-19": { meaning: "밝게 드러나 기쁨을 누려요", direction: "주인공에게서 밖으로" },
  // 20. 심판
  "major-20": { meaning: "부름을 듣고 지난 일을 되살려요", direction: "밖에서 주인공에게" },
  // 21. 세계
  "major-21": { meaning: "한 과정을 온전히 마치고 이뤄요", direction: "마무리돼요" },
  // 완즈 에이스
  "pip-wands-01": { meaning: "시작할 불씨가 주어져요", direction: "밖에서 주인공에게" },
  // 완즈 2
  "pip-wands-02": { meaning: "가진 것을 쥐고 더 넓은 곳을 계획해요", direction: "주인공에게서 밖으로" },
  // 완즈 3
  "pip-wands-03": { meaning: "보내 둔 일의 결과를 내다보며 기다려요", direction: "밖에서 돌아오길 기다려요" },
  // 완즈 4
  "pip-wands-04": { meaning: "안정된 자리에서 함께 축하해요", direction: "서로 오가요" },
  // 완즈 5
  "pip-wands-05": { meaning: "저마다 다른 뜻으로 부딪히고 겨뤄요", direction: "서로 부딪혀요" },
  // 완즈 6
  "pip-wands-06": { meaning: "이기고 사람들에게 인정받아요", direction: "밖에서 주인공에게" },
  // 완즈 7
  "pip-wands-07": { meaning: "밀려오는 압박에 맞서 자기 자리를 지켜요", direction: "밖의 압박에 맞서요" },
  // 완즈 8
  "pip-wands-08": { meaning: "내 뜻과 상관없이 일이 빠르게 진행돼요", direction: "밖에서 빠르게 밀려와요" },
  // 완즈 9
  "pip-wands-09": { meaning: "지쳤지만 경계하며 끝까지 버텨요", direction: "자기 자리에서" },
  // 완즈 10
  "pip-wands-10": { meaning: "너무 많은 짐을 혼자 짊어져요", direction: "주인공이 떠안아요" },
  // 완즈 시종
  "court-wands-page": { meaning: "새로운 열정과 소식에 눈을 반짝여요", direction: "밖에서 주인공에게" },
  // 완즈 기사
  "court-wands-knight": { meaning: "뜨겁게 달려들지만 성급해요", direction: "주인공에게서 밖으로" },
  // 완즈 여왕
  "court-wands-queen": { meaning: "당당하고 따뜻하게 사람을 끌어당겨요", direction: "주인공에게서 밖으로" },
  // 완즈 왕
  "court-wands-king": { meaning: "큰 뜻을 품고 사람들을 이끌어요", direction: "주인공에게서 밖으로" },
  // 컵 에이스
  "pip-cups-01": { meaning: "새로운 사랑과 감정이 주어져요", direction: "밖에서 주인공에게" },
  // 컵 2
  "pip-cups-02": { meaning: "서로 통하고 교류하며 새로운 인연이나 가능성을 발견해요", direction: "서로 오가요" },
  // 컵 3
  "pip-cups-03": { meaning: "가까운 이들과 함께 기뻐해요", direction: "서로 오가요" },
  // 컵 4
  "pip-cups-04": { meaning: "시큰둥해서 내민 것을 보지 못해요", direction: "밖에서 와도 못 봐요" },
  // 컵 5
  "pip-cups-05": { meaning: "잃은 것에 매여 남은 것을 보지 못해요", direction: "안으로" },
  // 컵 6
  "pip-cups-06": { meaning: "지난 추억과 순수한 마음을 나눠요", direction: "과거에서 주인공에게" },
  // 컵 7
  "pip-cups-07": { meaning: "선택지가 많아 마음이 흩어져요", direction: "여럿 중에 골라요" },
  // 컵 8
  "pip-cups-08": { meaning: "마음이 떠난 것을 두고 길을 나서요", direction: "떠나가요" },
  // 컵 9
  "pip-cups-09": { meaning: "바라던 것을 이루고 만족해요", direction: "자기 자리에서" },
  // 컵 10
  "pip-cups-10": { meaning: "가까운 이들과 온전히 행복해요", direction: "서로 오가요" },
  // 컵 시종
  "court-cups-page": { meaning: "새로운 소식이나 인연, 뜻밖의 가능성을 만나요", direction: "밖에서 주인공에게" },
  // 컵 기사
  "court-cups-knight": { meaning: "마음을 들고 다가가 전해요", direction: "주인공에게서 밖으로" },
  // 컵 여왕
  "court-cups-queen": { meaning: "깊이 공감하고 마음을 보살펴요", direction: "안에서 다스려요" },
  // 컵 왕
  "court-cups-king": { meaning: "감정을 다스리며 품어요", direction: "안에서 다스려요" },
  // 소드 에이스
  "pip-swords-01": { meaning: "분명한 판단과 진실이 주어져요", direction: "밖에서 주인공에게" },
  // 소드 2
  "pip-swords-02": { meaning: "눈을 가린 채 결정을 미뤄요", direction: "멈춰 있어요" },
  // 소드 3
  "pip-swords-03": { meaning: "아픈 말이나 사실에 마음을 다쳐요", direction: "밖에서 주인공에게" },
  // 소드 4
  "pip-swords-04": { meaning: "지친 몸과 마음을 쉬게 해요", direction: "멈춰 있어요" },
  // 소드 5
  "pip-swords-05": { meaning: "이기려는 마음이 앞서면 실익을 놓쳐요. 승리의 대가를 따져 실익을 택해요", direction: "서로 부딪혀요" },
  // 소드 6
  "pip-swords-06": { meaning: "힘든 곳을 떠나 잔잔한 곳으로 옮겨 가요", direction: "떠나가요" },
  // 소드 7
  "pip-swords-07": { meaning: "드러내지 않고 꾀를 써서 움직여요", direction: "숨기고 움직여요" },
  // 소드 8
  "pip-swords-08": { meaning: "갇혔다고 여겨 움직이지 못해요", direction: "안에서 붙잡혀요" },
  // 소드 9
  "pip-swords-09": { meaning: "걱정과 자책으로 잠을 이루지 못해요", direction: "안으로" },
  // 소드 10
  "pip-swords-10": { meaning: "더 내려갈 곳 없이 끝나고 새로 시작돼요", direction: "떠나보내요" },
  // 소드 시종
  "court-swords-page": { meaning: "호기심으로 살피고 따져 물어요", direction: "주인공에게서 밖으로" },
  // 소드 기사
  "court-swords-knight": { meaning: "생각한 대로 거침없이 돌진해요", direction: "주인공에게서 밖으로" },
  // 소드 여왕
  "court-swords-queen": { meaning: "감정을 걷어 내고 또렷하게 판단해요", direction: "안에서 다스려요" },
  // 소드 왕
  "court-swords-king": { meaning: "원칙과 논리로 공정하게 판정해요", direction: "주인공에게서 밖으로" },
  // 펜타클 에이스
  "pip-pentacles-01": { meaning: "현실적인 기회가 주어져요", direction: "밖에서 주인공에게" },
  // 펜타클 2
  "pip-pentacles-02": { meaning: "둘 이상을 번갈아 다루며 맞춰 가요", direction: "주인공이 조절해요" },
  // 펜타클 3
  "pip-pentacles-03": { meaning: "각자의 솜씨로 함께 만들어요", direction: "서로 오가요" },
  // 펜타클 4
  "pip-pentacles-04": { meaning: "가진 것을 놓지 않으려 꽉 쥐어요", direction: "자기 자리에서" },
  // 펜타클 5
  "pip-pentacles-05": { meaning: "부족하고 소외됐다고 느껴요", direction: "밖으로 밀려나요" },
  // 펜타클 6
  "pip-pentacles-06": { meaning: "가진 것을 나누고 도움을 주고받아요", direction: "서로 오가요" },
  // 펜타클 7
  "pip-pentacles-07": { meaning: "들인 공을 돌아보며 결과를 기다려요", direction: "멈춰 있어요" },
  // 펜타클 8
  "pip-pentacles-08": { meaning: "한 가지를 반복해 솜씨를 갈고닦아요", direction: "꾸준히 이어 가요" },
  // 펜타클 9
  "pip-pentacles-09": { meaning: "스스로 이룬 것을 여유롭게 누려요", direction: "자기 자리에서" },
  // 펜타클 10
  "pip-pentacles-10": { meaning: "오래 쌓은 안정과 재산이 이어져요", direction: "이어져 내려와요" },
  // 펜타클 시종
  "court-pentacles-page": { meaning: "배움과 기회를 찬찬히 살펴요", direction: "차근차근 배워요" },
  // 펜타클 기사
  "court-pentacles-knight": { meaning: "느려도 맡은 것을 끝까지 해내요", direction: "꾸준히 이어 가요" },
  // 펜타클 여왕
  "court-pentacles-queen": { meaning: "가진 것으로 사람과 살림을 돌봐요", direction: "주인공에게서 밖으로" },
  // 펜타클 왕
  "court-pentacles-king": { meaning: "쌓아 온 것을 넉넉하게 지키고 다스려요", direction: "자기 자리에서" },
};

export function cardCoreText(cardId: string): string {
  const core = CARD_CORE[cardId];
  return core ? `${core.meaning} (${core.direction})` : "";
}
