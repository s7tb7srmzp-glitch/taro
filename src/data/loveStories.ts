/** The same question from clients in different situations, read with the very same cards. */
export const LOVE_STORIES: { expected: string; story: string }[] = [
  { expected: "솔로", story: "만나는 사람 없이 지낸 지 1년 됐어요. 2027년 연애운이 궁금해요." },
  { expected: "썸", story: "한 달째 연락하며 두 번 만난 사람이 있어요. 아직 사귀는 건 아니에요. 2027년 연애운이 궁금해요." },
  { expected: "연애 중", story: "2년째 만나는 사람이 있어요. 요즘 조금 권태로워요. 2027년 연애운이 궁금해요." },
  { expected: "기혼", story: "결혼 7년 차예요. 남편과 대화가 많이 줄었어요. 2027년 애정운이 궁금해요." },
  { expected: "이별 후", story: "두 달 전에 헤어졌는데 아직 그 사람 생각이 나요. 2027년 연애운이 궁금해요." },
  { expected: "알 수 없음", story: "저는 미혼이에요. 2027년 연애운이 궁금해요." },
];

/** 총운, then January to December. The opening cards differ most between situations. */
export const LOVE_TEST_DRAW = [
  "pip-cups-02", "pip-cups-01", "court-cups-knight", "major-16", "major-09", "pip-wands-02", "pip-swords-02",
  "major-19", "pip-pentacles-04", "court-wands-queen", "pip-cups-08", "major-14", "pip-pentacles-10",
];
