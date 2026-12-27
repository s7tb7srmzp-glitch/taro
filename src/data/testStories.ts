/** Whose cards the main question is about. */
export type StorySubject = "내담자" | "상대방" | "평가하는 쪽";

export interface TestStory {
  topic: string;
  spreadId: string;
  story: string;
  expected: StorySubject;
}

/** Made-up stories with a known answer, to measure whether the app reads a story correctly. */
export const TEST_STORIES: TestStory[] = [
  {
    topic: "속마음",
    spreadId: "three-card",
    story: "두 달째 연락하고 지내는 사람이 있어요. 매일 톡은 하는데 만나자는 말은 없어요. 그 사람 마음이 궁금해요.",
    expected: "상대방",
  },
  {
    topic: "속마음 (짧은 사연)",
    spreadId: "three-card",
    story: "그 사람은 저를 어떻게 생각할까요?",
    expected: "상대방",
  },
  {
    topic: "재회, 연락",
    spreadId: "reunion",
    story:
      "1년 4개월 만난 남자친구와 3주 전에 헤어졌어요. 지쳤다고 했고 그 뒤로 연락은 없는데 제 스토리는 다 봐요. 먼저 연락이 올까요?",
    expected: "상대방",
  },
  {
    topic: "재회, 내 선택",
    spreadId: "three-card",
    story: "헤어진 지 두 달 됐어요. 그 사람 마음은 이제 상관없고, 제가 정리하고 앞으로 나아갈 수 있을지 궁금해요.",
    expected: "내담자",
  },
  {
    topic: "새 인연",
    spreadId: "new-love",
    story: "만나는 사람이 없은 지 2년 됐어요. 앞으로 석 달 안에 저에게 새 인연이 들어올지 궁금해요.",
    expected: "내담자",
  },
  {
    topic: "이직, 합격",
    spreadId: "three-card",
    story: "지난주에 최종 면접을 봤어요. 결과는 다음 주에 나온대요. 이 회사에 붙을 수 있을까요?",
    expected: "평가하는 쪽",
  },
  {
    topic: "이직, 고민",
    spreadId: "three-card",
    story: "지금 회사를 5년 다녔어요. 갈 곳을 정한 건 아닌데, 제가 올해 안에 옮기는 게 맞을지 남는 게 맞을지 고민돼요.",
    expected: "내담자",
  },
  {
    topic: "승진",
    spreadId: "three-card",
    story: "이번 인사에서 승진 대상자에 올랐어요. 위에서 저를 올려 줄 생각이 있는지 궁금해요.",
    expected: "평가하는 쪽",
  },
  {
    topic: "시험",
    spreadId: "three-card",
    story: "서류와 필기는 붙었고 실기 심사만 남았어요. 심사위원들이 제 작품을 좋게 볼까요?",
    expected: "평가하는 쪽",
  },
  {
    topic: "공부 방향",
    spreadId: "three-card",
    story: "자격증 공부를 시작했는데 자꾸 미루게 돼요. 제가 어떤 태도로 임하면 좋을지 알고 싶어요.",
    expected: "내담자",
  },
  {
    topic: "금전운",
    spreadId: "money",
    story: "작은 가게를 하고 있어요. 앞으로 몇 달 동안 제 돈 사정이 나아질지 궁금해요.",
    expected: "내담자",
  },
  {
    topic: "빌려준 돈",
    spreadId: "three-card",
    story: "친구에게 돈을 빌려줬는데 석 달째 말이 없어요. 이 친구가 갚을 마음이 있는지 알고 싶어요.",
    expected: "상대방",
  },
  {
    topic: "직장 동료",
    spreadId: "three-card",
    story: "친하던 동료가 지난주부터 저를 피하는 것 같아요. 무슨 일이 있었는지는 몰라요. 그 동료가 저한테 화가 난 걸까요?",
    expected: "상대방",
  },
  {
    topic: "제안서",
    spreadId: "three-card",
    story: "거래하고 싶은 회사에 제안서를 냈어요. 담당 부서에서 검토 중이라고 해요. 받아들여질까요?",
    expected: "평가하는 쪽",
  },
  {
    topic: "신년운세",
    spreadId: "new-year-12",
    story: "2027년 한 해가 저에게 어떤 해가 될지 궁금해요.",
    expected: "내담자",
  },
  // Added after the first run, so a fix for its misses is also measured on stories it wasn't made for.
  {
    topic: "가족",
    spreadId: "three-card",
    story: "언니와 이사 문제로 다툰 뒤 한 달째 말을 안 해요. 언니가 먼저 풀 생각이 있을까요?",
    expected: "상대방",
  },
  {
    topic: "친구, 내 선택",
    spreadId: "three-card",
    story: "오래된 친구와 크게 다퉜어요. 제가 먼저 사과하는 게 좋을지 시간을 두는 게 좋을지 고민돼요.",
    expected: "내담자",
  },
  {
    topic: "소개팅",
    spreadId: "three-card",
    story: "소개로 두 번 만난 사람이 있는데 답장이 하루씩 늦어요. 저한테 관심이 있는 걸까요?",
    expected: "상대방",
  },
  {
    topic: "고백",
    spreadId: "three-card",
    story: "좋아하는 사람이 생겼어요. 거절당할까 봐 무서운데 제가 지금 고백해도 괜찮을까요?",
    expected: "내담자",
  },
  {
    topic: "대출 심사",
    spreadId: "three-card",
    story: "가게를 넓히려고 은행에 대출을 신청했어요. 서류는 다 냈고 심사 중이에요. 승인이 날까요?",
    expected: "평가하는 쪽",
  },
];
