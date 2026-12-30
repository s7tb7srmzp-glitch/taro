/**
 * The Horoscope Belline deck, used beside the tarot for a clear yes or no.
 * The gists are short notes written for this app, enough to tell why the answer came out as it did.
 */
export type BellineTone = "good" | "bad" | "neutral" | "both";

export interface BellineCard {
  no: number;
  name: string;
  planet: string;
  tone: BellineTone;
  gist: string;
}

type Row = [no: number, name: string, planet: string, tone: BellineTone, gist: string];

const ROWS: Row[] = [
  [1, "남자의 생각", "", "neutral", "남성 본인이나 주변 남성의 생각, 멀리 크게 보는 눈"],
  [2, "여자의 생각", "", "neutral", "여성 본인이나 주변 여성의 생각, 가까이 현실적으로 보는 눈"],
  [3, "운명", "", "good", "새 문이 열리는 큰 전환점"],
  [4, "꽃", "태양", "good", "새로 피어나는 희망"],
  [5, "상승", "태양", "good", "한 단계 올라서며 나아짐"],
  [6, "보상", "태양", "good", "애쓴 만큼 돌아오는 좋은 답"],
  [7, "신의", "태양", "good", "믿을 수 있는 사람, 변하지 않는 마음"],
  [8, "명예", "태양", "good", "인정받고 당당해짐"],
  [9, "선물", "태양", "good", "뜻밖의 도움, 받는 기쁨"],
  [10, "평온", "태양", "both", "고요한 쉼, 달리 보면 멈춰 있음"],
  [11, "출발", "달", "neutral", "떠남, 새로운 길에 나섬"],
  [12, "폭로", "달", "neutral", "숨은 것이 보임, 지켜보는 눈"],
  [13, "안락", "금성", "good", "넉넉하게 함께 누리는 자리"],
  [14, "악마", "달", "bad", "유혹과 속임, 나쁜 의도"],
  [15, "난롯가", "달", "neutral", "집과 가족의 온기"],
  [16, "물", "달", "neutral", "깊어서 들여다보기 어려운 감정, 먼 곳"],
  [17, "움직임", "수성", "neutral", "바뀌고 옮겨 가는 중"],
  [18, "쇠약", "달", "bad", "지치고 가라앉음"],
  [19, "빛", "수성", "good", "어둡던 것이 밝혀짐, 제대로 알게 됨"],
  [20, "번영", "수성", "good", "넘치는 풍요와 행운"],
  [21, "벌", "수성", "neutral", "부지런히 일해서 쌓아 감"],
  [22, "까치", "수성", "bad", "빼앗기거나 잃어버림"],
  [23, "소식", "수성", "neutral", "멀리서 도착하는 말, 연락"],
  [24, "사업", "수성", "neutral", "거래와 교섭, 일로 만남"],
  [25, "회유", "토성", "good", "다툼이 가라앉고 화해함"],
  [26, "기쁨", "금성", "good", "함께 춤추는 즐거움"],
  [27, "큐피드", "금성", "good", "설렘, 시작되는 사랑"],
  [28, "결합", "금성", "good", "하나로 맺어짐, 약속과 합의"],
  [29, "둥지", "금성", "neutral", "품고 돌보며 키우는 자리"],
  [30, "바람개비", "달", "bad", "이리저리 바뀌는 마음"],
  [31, "마녀", "화성", "bad", "뒤에서 해로운 말, 갑자기 틀어짐"],
  [32, "열정", "금성", "both", "뜨거운 끌림, 지나치면 욕심"],
  [33, "속박", "화성", "bad", "묶여서 움직이지 못함"],
  [34, "정의", "화성", "both", "공정하게 따져 가림, 쉽게 나지 않는 결론"],
  [35, "협상", "화성", "good", "마주 앉아 맞춰 감, 문서와 약속"],
  [36, "용", "화성", "bad", "사납게 맞서는 기세"],
  [37, "위험", "화성", "bad", "갑자기 무너지는 충격"],
  [38, "열의", "화성", "both", "타오르는 힘, 지나치면 데임"],
  [39, "이상", "목성", "good", "마음을 끄는 매력과 아름다움"],
  [40, "지지", "금성", "good", "기댈 수 있는 든든한 도움"],
  [41, "지혜", "목성", "good", "차분하고 깊은 판단"],
  [42, "유산", "목성", "neutral", "지난 일에서 물려받은 것"],
  [43, "기회", "목성", "good", "뜻밖에 찾아온 행운"],
  [44, "명성", "목성", "good", "널리 알려지고 알아봐 줌"],
  [45, "큰 행복", "목성", "good", "온전히 이루어지는 기쁨"],
  [46, "고독", "토성", "bad", "홀로 떨어져 닿지 않음"],
  [47, "불행", "토성", "bad", "무거운 짐을 진 고됨"],
  [48, "보호", "목성", "good", "안전하게 지켜 줌, 이루어지는 바람"],
  [49, "죽음", "토성", "bad", "끝나고 마무리됨"],
  [50, "장애물", "토성", "bad", "막히고 늦어짐"],
  [51, "몰락", "토성", "bad", "쌓은 것이 무너져 내림"],
  [52, "미로", "토성", "bad", "길을 찾지 못하고 갇힘"],
  [53, "블루카드", "", "both", "나쁜 기운을 씻고 좋은 힘으로 바꿈"],
];

export const BELLINE_CARDS: BellineCard[] = ROWS.map(([no, name, planet, tone, gist]) => ({ no, name, planet, tone, gist }));
export const BELLINE_BY_NO: Record<number, BellineCard> = Object.fromEntries(BELLINE_CARDS.map((c) => [c.no, c]));
export const TONE_MARK: Record<BellineTone, string> = { good: "O", bad: "X", neutral: "△", both: "O·X" };
