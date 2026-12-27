/** Where the client stands in love, as told in their story. It changes what every card can mean. */
export interface LoveStatus {
  name: string;
  /** What the reading has to settle for this client. */
  asks: string;
  /** How this situation develops over a year; an in-between state does not last twelve months. */
  course: string;
  /** How to recognise it in a story. */
  told: string;
  /** What the cards are about for this client. */
  about: string;
  /** What must not be said to this client. */
  never: string;
  /** Words that almost always mean the status was misread; used by the love test page. */
  misread: RegExp;
}

export const LOVE_STATUSES: LoveStatus[] = [
  {
    name: "솔로",
    asks: "인연이 들어오기 쉬운 달과 내가 나서기 좋은 달, 기다리는 쪽과 나서는 쪽 중 어느 쪽이 맞는지",
    course: "인연이 들어오기 쉬운 달을 찾고, 그 뒤로는 알아가고 가까워지는 이야기로 이어갑니다. 이미 만났다고 전제하지는 않습니다",
    told: "만나는 사람도 마음을 주고받는 사람도 없음. 이혼이나 사별 뒤 혼자인 경우도 포함",
    about: "새로 들어오는 인연, 사람을 만나는 자리, 마음을 여는 정도, 혼자 지내는 시간의 만족",
    never: "이미 상대가 있는 것처럼 쓰기",
    misread: /남자친구|여자친구|연인과|배우자|남편|아내|부부|두 분|그분/,
  },
  {
    name: "썸",
    asks: "상대가 먼저 고백해 올 흐름인지 내가 먼저 말하는 흐름인지, 말하기 가장 좋은 달과 피할 달, 어떻게 말을 꺼내면 좋은지",
    course: "썸은 일 년 내내 이어지지 않습니다. 정해지는 때를 카드에서 찾아 사귀는 쪽과 자연스레 끝나는 쪽 중 어디로 기우는지 말하고, 그 뒤의 달은 기운 쪽의 이야기로 읽습니다. 끝나는 쪽이면 뒤의 달은 마음을 추스르고 새 인연에 열리는 달입니다",
    told: "호감을 주고받거나 좋아하는 사람이 있지만 사귀기 전",
    about: "두 사람의 거리, 상대의 관심, 표현과 확인의 시기, 관계가 정해지기까지의 과정",
    never: "이미 사귀는 사이로 부르기, 곧 사귄다고 약속하기",
    misread: /남자친구|여자친구|배우자|남편|아내|부부/,
  },
  {
    name: "연애 중",
    asks: "가까워지기 좋은 달, 부딪히기 쉬운 달, 중요한 이야기를 누가 언제 꺼내면 좋은지",
    course: "관계가 이어진다는 전제로, 깊어지는 때와 고비가 되는 때를 이야기로 잇습니다",
    told: "사귀는 사람이 있음. 약혼이나 결혼 준비도 포함",
    about: "지금 만나는 사람과의 신뢰, 대화, 다툼과 화해, 함께 정할 일, 관계의 깊이",
    never: "새로운 사람이 나타난다고 쓰기, 헤어짐이나 결혼을 단정하기",
    misread: /새로운 인연|새 인연|새로운 사람|소개팅|배우자|남편|아내|부부/,
  },
  {
    name: "기혼",
    asks: "대화를 꺼내기 좋은 달, 서두르지 않는 것이 나은 달, 배우자 쪽에서 움직임이 있을 달",
    course: "부부로 지낸다는 전제로, 멀어지는 때와 다시 가까워지는 때를 이야기로 잇습니다",
    told: "결혼해서 함께 사는 배우자가 있음",
    about: "부부 사이의 대화, 역할과 배려, 함께 보내는 시간, 서운함과 회복, 다시 가까워지는 때",
    never: "새 인연이나 설레는 만남으로 읽기, 외도나 이혼을 암시하기",
    misread: /새로운 인연|새 인연|새로운 사람|소개팅|썸|고백|남자친구|여자친구|연애를 시작/,
  },
  {
    name: "이별 후",
    asks: "상대에게서 연락이 올 흐름인지 내가 먼저 연락하는 흐름인지, 연락하기 좋은 달과 피할 달",
    course: "일 년 내내 그 사람 이야기로만 읽지 않습니다. 다시 이어지거나 정리되는 때를 찾아 어디로 기우는지 말하고, 그 뒤의 달은 기운 쪽의 이야기로 읽습니다",
    told: "헤어졌고 그 사람에게 마음이 남아 있거나 재회를 생각함",
    about: "남은 마음의 정리, 그 사람과의 거리, 다시 이어질 여지, 새 마음이 들어올 자리",
    never: "아직 사귀는 사이로 쓰기, 재회를 약속하기",
    misread: /배우자|남편|아내|부부/,
  },
  {
    name: "알 수 없음",
    asks: "마음을 표현하기 좋은 달과 쉬어 갈 달",
    course: "상태를 정하지 않고 마음이 열리고 닫히는 이야기로 잇습니다",
    told: '적혀 있지 않음. "미혼"이라고만 적혀 있으면 만나는 사람이 있는지는 모르는 것',
    about: "혼자이든 상대가 있든 받아들일 수 있는 말로, 내담자 자신의 마음과 관계를 대하는 태도",
    never: "상대가 있다거나 없다고 정하기",
    misread: /남자친구|여자친구|배우자|남편|아내|부부|그분|솔로/,
  },
];

const NAMES = LOVE_STATUSES.map((s) => s.name).join(" / ");

export const LOVE_STATUS_JUDGMENT = `관계 상태: (사연에 적힌 대로 ${NAMES} 중 하나만)`;

/** Shared by the chat reading and the report, so both speak to the same situation. */
export function loveStatusRules(): string[] {
  return [
    `연애운은 내담자의 지금 관계 상태에 맞춰 읽습니다. 사연에서 상태를 찾아 그 상태의 이야기로만 쓰세요:`,
    ...LOVE_STATUSES.map((s) => `- ${s.name} (${s.told}): ${s.about}. 금지: ${s.never}.`),
    `- 상태는 출발점이고, 한 해가 지나는 동안 이렇게 이어집니다:`,
    ...LOVE_STATUSES.map((s) => `  · ${s.name}: ${s.course}.`),
    `- 같은 카드도 상태에 따라 다르게 풉니다. 컵 에이스는 솔로에게는 새로운 설렘, 연애 중이면 다시 솟는 애정,`,
    `  기혼이면 배우자와 다시 따뜻해지는 마음입니다.`,
    `- 상대의 마음이나 행동은 확인된 일이 아니면 단정하지 마세요. "다정한 말이 건너와요"가 아니라 "건너올 수`,
    `  있어요"로 쓰고, "~수 있어요"를 한 번만 쓰는 글에서는 바로 이 문장에 씁니다.`,
    `- 인연이 생긴다고 약속하지 마세요. "가까워지는 사람이 나타나요", "누군가와 나란히 걷게 되는 해예요" 대신 만날`,
    `  자리가 늘거나 마음이 열리는 때라고 쓰세요. 한 해를 묶는 말과 맺는말도 마찬가지입니다.`,
    `- 외롭거나 움츠러드는 달도 겁주지 말고, 그 마음을 어떻게 지나면 좋은지로 끝맺으세요.`,
    `- 함께 살지, 결혼할지처럼 사연에서 정해지지 않은 일을 이미 정해진 것처럼 쓰지 마세요. 어디로 기우는지는`,
    `  "그쪽으로 기울기 쉬워요"처럼 분명히 말하되 확정하지는 않습니다.`,
    `- 상태의 이름을 꼬리표처럼 되풀이하지 말고("기혼이시니") 내용에 녹이세요.`,
    `- 상대의 성별, 나이, 직업을 짐작하지 말고 사연에 쓰인 호칭을 따르세요. 사연에 적힌 관계를 두고 옳고 그름을`,
    `  말하지 마세요.`,
  ];
}
