import { describe, expect, it } from "vitest";
import { catalogCards, isSpecialCard, issuableCards } from "@/v1/catalog";

/*
 * 특수상황 카드(2026-11-29): 새 카드로는 추천·제안하지 않고, 내 카드로 담으면 계산한다.
 * 내 카드 계산은 flow.ts의 ownIds가 걸러 내지 않는 것으로 보장한다(화면 확인은 운영 사이트에서)
 */
describe("특수상황 카드", () => {
  const special = new Set(catalogCards.filter((c) => isSpecialCard(c.sourceId)).map((c) => c.sourceId));
  const byName = (re: RegExp) => catalogCards.filter((c) => re.test(c.name)).map((c) => c.sourceId);

  it("이름으로 거르는 묶음: 나라사랑·국민행복·아이행복·학생증·선불은 한 장도 빠짐없이", () => {
    expect(byName(/나라사랑/).length).toBe(5);
    expect(byName(/국민행복/).length).toBe(25);
    expect(byName(/아이행복/).length).toBe(3);
    expect(byName(/학생증/).length).toBe(6);
    expect(byName(/선불/).length).toBe(3);
    for (const s of byName(/나라사랑|국민행복|아이행복|학생증|선불|청소년|틴즈|틴업|키즈|외국인|개인사업자|하이패스/)) expect(special.has(s)).toBe(true);
  });

  it("이름에 안 드러나는 특수상황 카드(원문 발급 대상으로 확인)", () => {
    const ids = {
      청소년: [679, 680, 686, 2060, 2399, 2419, 2639, 2665, 2887, 3019],
      키즈: [2323],
      외국인: [2917, 2920],
      개인사업자: [2253, 2254, 2366, 2965, 2966],
      사업자카드: [568, 780, 2324, 697, 1294, 1013, 1198, 2938, 2939, 2940, 3016],
      내일배움: [367],
      햇살론: [2481],
      모임통장: [2456, 2530, 2814],
      지역·회원한정: [546, 1202, 2668, 2756],
    };
    for (const [kind, list] of Object.entries(ids)) for (const s of list) expect(special.has(s), `${kind} ${s}`).toBe(true);
  });

  it("일반 카드는 특수상황으로 보지 않는다(위버스 SEVENTEEN, 포켓몬, 미니언즈, 페이 머니 카드, 개인사업자·개인 겸용 Biz Prime)", () => {
    for (const s of [2247, 2249, 3028, 646, 2303, 2626, 2856]) expect(isSpecialCard(s), String(s)).toBe(false);
    expect(isSpecialCard(-1)).toBe(false);
  });

  it("새 카드 후보(검수 안 한 카드 포함)에는 특수상황 카드가 하나도 없다", () => {
    expect(issuableCards({ includeUnverified: true }).some((c) => special.has(c.sourceId))).toBe(false);
  });
});
