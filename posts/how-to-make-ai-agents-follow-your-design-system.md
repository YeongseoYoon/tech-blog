---
title: '[번역] AI 에이전트가 디자인 시스템을 따르게 하는 방법'
date: '2026-12-15'
summary: '린트 규칙과 엄격한 타입, 토큰 사용 검사, 모범 예제, 잘못된 코드를 빠르게 걸러 내는 반복 검증으로 AI 에이전트가 디자인 시스템을 따르게 하는 방법을 소개합니다.'
showSummary: false
tags: ['AI', 'TypeScript', 'Design System', 'translate']
---

> 이 글은 원저자 Alice Moore가 [Builder.io](https://www.builder.io/)에 기고한 [How to Make AI Agents Follow Your Design System](https://www.builder.io/blog/how-to-make-ai-agents-follow-your-design-system)을 Builder.io의 허락을 받아 비상업적 목적으로 번역한 글입니다.

<figure><img src="/static/images/how-to-make-ai-agents-follow-your-design-system-01.webp" width="800" height="450" fetchpriority="high" alt="AI 에이전트가 디자인 시스템을 따르게 하는 방법" /></figure>

얼마 전 제가 만든 앱에 알림 설정 패널을 추가하고 풀 리퀘스트(PR)를 열어 달라고 에이전트에게 부탁했습니다. 에이전트가 보내온 스크린샷은 딱 제가 기대한 모습이었습니다. 간격도 적당했고 레이블도 빠짐없었고 화면 너비에 따라 레이아웃이 바뀌는 지점도 정확했습니다. 그대로 승인할 뻔했습니다.

그러고 나서 그 브랜치를 로컬로 내려받았습니다.

패널은 `components/legacy/`에서 모달을 가져다 쓰고 있었습니다. 예전에 만든 페이지 몇 개가 깨질까 봐 남겨 둔 폴더입니다. 폼에는 제가 몇 달 전에 사용을 권장하지 않는다고 표시해 둔 훅을 썼더군요.

오류 상태를 표시하는 색상도 시맨틱 토큰(semantic token)을 쓰는 대신 `#FF3B30`으로 하드 코딩해 뒀습니다. 그대로 배포했다면 다크 모드에서 살짝 어색해 보이다가 다음번에 브랜드를 개편하고 나면 눈에 띄게 어색했을 겁니다. 게다가 모달 안에 키보드 포커스를 유지하는 기능도 제대로 작동하지 않아 접근성 검토를 통과하지 못했습니다. 스크린샷으로는 절대 알 수 없는 문제죠.

모델이 멍청해서 저지른 실수는 하나도 없었습니다. 오히려 모델이 *제 코드베이스를 충실히 따라 한 모범생*이라서 생긴 실수였습니다. 새 폴더보다 레거시 폴더에 모달이 더 많습니다. 더 이상 사용을 권장하지 않는 훅은 수십 개 파일에 등장하지만, 새 훅을 쓰는 파일은 손에 꼽습니다.

에이전트는 제 저장소를 보고 제가 평소에 어떻게 코드를 짜는지 정확히 알아냈습니다. 안타깝게도 제가 실제로 코드를 짜는 방식은 평소에 말하고 다니는 방식과 거리가 멉니다.

그래서 이제는 규칙 파일을 더 잘 쓰면 해결될 거라고 믿지 않습니다.

## 여기서 10분, 저기서 15분

이런 PR에서 하나하나 고칠 일은 사소합니다. 그래서 시간이 얼마나 드는지 놓치기 쉽습니다. 레거시 컴포넌트를 가져온 부분을 짚어 주고, 토큰 문서 링크를 붙여 주고, 포커스 처리를 고쳐 달라고 하면 그만이죠.

그런데 에이전트는 사람보다 훨씬 빠르게 PR을 만듭니다. 그러니 리뷰에 드는 수고는 제 작업량과 상관없이 에이전트의 작업량에 비례해 늘어납니다. 결국 제가 직접 작성하는 것보다 [에이전트가 짠 코드를 고치는 데 시간이 더 오래 걸리는 지경에 이르렀습니다](https://www.builder.io/blog/developers-drowning-in-ai-prs). 이쯤 되면 작업이 오히려 뒤로 밀립니다. 리뷰하다 만 PR이 쌓여 뒤에 줄 선 작업까지 줄줄이 막히니까요.

보통 이럴 때는 규칙 파일에 내용을 더 적습니다. 파일은 `.cursorrules`, `AGENTS.md`, `copilot-instructions.md` 중 마음에 드는 걸 골라 쓰면 됩니다. 제가 작성한 규칙도 어느새 파일 여러 개에 걸쳐 수백 줄로 늘어났습니다. 시맨틱 토큰을 꼭 써라, 레거시 폴더에서 절대 가져오지 마라, 폼은 이렇게 만들고 저렇게는 만들지 마라. 뭐 그런 내용입니다.

그래도 에이전트는 똑같은 실수를 반복했습니다. 글로 쓴 규칙은 코드에 늘 밀리니까요.

## 규칙과 스킬은 왜 코드에 밀릴까요?

첫째, 규칙 파일은 길어질수록 효과가 떨어집니다. 모델은 긴 컨텍스트 한가운데 묻힌 지시에 주의를 덜 기울입니다. 급히 작성한 마크다운 파일은 모델의 주의를 끌기 위해 실제 코드, 변경 내역, 작업 설명과 경쟁해야 합니다. 더 큰 문제는 글로 쓴 규칙이 아무도 모르는 사이에 낡아 간다는 점입니다. 컴포넌트 API가 바뀌어도 규칙 파일을 고치는 사람은 없습니다. 안 고쳐도 아무 일도 일어나지 않으니까요.

둘째, 모델은 지시보다 예시에 더 큰 비중을 둡니다. 에이전트는 새 컴포넌트를 작성할 때 워크스페이스에서 비슷한 컴포넌트를 찾아 그대로 본뜹니다. 규칙 파일에 “항상 시맨틱 토큰을 사용하세요”라고 적혀 있어도 가장 가까운 파일 세 개에 16진수 색상 값이 직접 들어 있다면, 16진수 값이 이깁니다.

에이전트는 프로덕션에서 돌아가는 코드를 그 프로젝트의 실질적인 규칙으로 여깁니다. 기존 코드가 쌓여 있는 브라운필드(brownfield) 프로젝트라면 그렇게 보는 게 맞습니다. 실제로 검증을 거친 건 프로덕션 코드뿐이니까요.

그러니 저장소에 폼을 작성하는 방법이 다섯 가지라면 디자인 시스템도 하나가 아니라 다섯 개인 셈입니다. 에이전트는 그중에서 마침 지금 수정하는 파일과 가장 가까운 방식을 고를 겁니다.

규칙 파일에 무슨 내용을 쓰든 결국 **코드베이스가 곧 프롬프트입니다.**

## 에이전트에게 주는 컨텍스트를 개선하는 방법

그럼 코드베이스가 엉망일 때는 어떻게 해야 에이전트가 원하는 대로 움직일까요? 하루아침에 저장소 전체를 다시 작성할 수는 없습니다. README를 더 길게 쓸 일은 더더욱 아니고요.

그 대신 에이전트가 잘못된 방식을 택하는 즉시 로컬에서 검사가 자동으로 *실패하도록* 만듭니다. 사람이 코드 한 줄이라도 리뷰하기 전에 말이죠.

저는 이렇게 생각합니다. **규칙은 최대한 짧게 쓰고 참고할 코드를 가리킵니다. 코드는 에이전트에게 모범 사례를 가르칩니다. 결정론적 검사(deterministic check)로 에이전트가 작성할 수 있는 코드를 제한하고, 에이전트가 검사를 통과할 때까지 스스로 코드를 고치게 합니다.**

<figure><img src="/static/images/how-to-make-ai-agents-follow-your-design-system-02.jpeg" width="1376" height="768" loading="lazy" alt="에이전트에게 효과적인 컨텍스트를 제공하는 흐름도. 규칙이 코드를 가리키고 코드가 사용법을 가르칩니다. 검사가 결과를 제한하면 다시 코드로 돌아가 수정합니다." /></figure>

에이전트에게 긴 지시 목록을 건네는 대신 규칙 파일에는 표준으로 삼을 폴더와 참고 구현의 위치만 남깁니다. 규칙을 지키게 하는 번거로운 일은 개발 도구에 맡기고요.

이제 이런 제약을 어떻게 설정할지 살펴보겠습니다. 가장 큰 문제인 임포트부터 시작하죠.

### 1. 잘못된 임포트 금지하기

저장소를 둘러보는 에이전트는 `components/ui/`와 `components/legacy/`의 차이를 알 수 없습니다. 모델이 보기엔 둘 다 잘 돌아가는 코드가 가득한 폴더입니다. 레거시 폴더에 코드가 더 많다 보니, 모델 입장에서는 이쪽이 *더* 매력적인 본보기일 때가 많습니다.

그러니 둘의 차이를 설명하는 대신 잘못 가져오면 컴파일 단계에서 오류가 나게 만드세요.

```json
{
  "rules": {
    "no-restricted-imports": [
      "error",
      {
        "patterns": [
          {
            "group": [
              "@/components/legacy",
              "@/components/legacy/*",
              "**/components/legacy/*"
            ],
            "message": "Do not import legacy UI. Use '@/components/ui' and check 'src/design-system/examples' for current patterns."
          }
        ]
      }
    ]
  }
}
```

이 방법이 특히 에이전트에게 잘 통하는 이유는 요즘 코딩 에이전트가 린터와 컴파일러를 반복해서 실행하기 때문입니다. 오류 메시지는 `stderr`로 출력되고, `stderr`의 내용은 다음 프롬프트에 들어갑니다. 에이전트는 이 메시지를 수정 지시로 받아들입니다. 사실상 린트 오류는 모델이 대충 읽고 넘어갈 수 없는 유일한 규칙입니다.

`message` 필드는 에이전트에게 대신 어디를 찾아보면 되는지 정확히 알려 주는 프롬프트 역할도 합니다. 요즘은 사람보다 모델이 이 메시지를 더 자주 읽으니 공들여 쓸 만합니다.

브라운필드 프로젝트에서는 한 가지 걸리는 점이 있습니다. 이 규칙을 저장소 전체에 켜면 개발자가 오래된 파일을 건드릴 때마다 오류가 쏟아지곤 합니다. 해결책은 두 가지입니다. `lint-staged`나 커밋 전 훅을 이용해 현재 브랜치에서 변경한 파일에만 엄격한 규칙을 적용하는 겁니다. 또는 경고를 오류로 처리하는 `.eslintrc.agent.json` 파일을 따로 두고 에이전트가 코드를 검증할 때마다 이 설정으로 반드시 검사하게 합니다.

맞습니다. 두 번째 방법을 쓰면 사람보다 에이전트에게 더 엄격한 규칙을 적용하게 됩니다. 처음에는 저도 이 차이가 마음에 걸렸습니다.

하지만 실제로 둘 사이에는 차이가 있습니다. 개발자는 레거시 파일을 수정할 때 그게 레거시라는 걸 압니다. 그래서 사람에게는 모델에 맡길 수 없는 판단까지 맡깁니다. 지금은 에이전트용 설정을 우리가 *목표로 삼는* 설정으로 봅니다. 10년간 쌓인 코드만 없었다면 모두에게 적용했을 설정이죠. 에이전트에게는 과거 관행을 예외로 인정해 줄 이유가 없으니 먼저 적용할 뿐입니다.

### 2. 잘못된 프롭 조합은 타입으로 막기

느슨한 인터페이스는 에이전트의 환각(hallucination)을 부추깁니다. 에이전트에게 다음 코드를 줘 보세요.

```typescript
// FRAGILE: allows invalid prop combinations
interface CardProps {
  title: string;
  variant?: "informational" | "interactive" | "marketing";
  href?: string;
  onClick?: () => void;
  badgeText?: string;
}
```

언젠가는 정보 제공용 카드에 `onClick`을 넣거나 마케팅용 카드에서 `badgeText`를 빠뜨릴 겁니다. 타입을 보면 두 조합 모두 아무 문제가 없습니다. 저장소에서 가장 권위 있는 문서가 타입이니 에이전트가 그렇게 믿을 만도 하죠.

구별된 유니언(discriminated union)을 쓰면 타입이 허용하는 조합과 디자인 시스템이 의도한 조합 사이의 간극을 좁힐 수 있습니다.

```typescript
// RIGID: invalid states don't compile
type InformationalCard = {
  variant: "informational";
  title: string;
};

type InteractiveCard =
  | { variant: "interactive"; title: string; href: string; onClick?: never }
  | { variant: "interactive"; title: string; onClick: () => void; href?: never };

type MarketingCard = {
  variant: "marketing";
  title: string;
  badgeText: string;
};

type CardProps = InformationalCard | InteractiveCard | MarketingCard;
```

이제 정보 제공용 카드에 `badgeText`를 넣으면 컴파일에 실패합니다. 에이전트가 검증 과정에서 오류를 확인하고 수정하니 사람은 그런 일이 있었는지도 모릅니다. 타입스크립트 컴파일러가 디자인 시스템 리뷰어 역할을 맡아 이런 실수를 모두 잡아냅니다.

### 3. 결정론적 검사로 토큰 사용 규칙 강제하기

색상 선택을 에이전트에게 맡기면 눈으로 봤을 때 비슷한 색을 고릅니다. 빨간색이 필요한데 팔레트에 `colors.red.500`이 있다면 그걸로 끝입니다. 애써 마련한 시맨틱 토큰은 이제 장식에 불과합니다. Stylelint를 쓰면 에이전트에게 이런 선택을 맡길 필요가 없습니다.

```json
{
  "plugins": ["stylelint-declaration-strict-value"],
  "rules": {
    "scale-unlimited/declaration-strict-value": [
      ["color", "background-color", "border-color"],
      {
        "ignoreValues": ["inherit", "transparent", "currentColor"],
        "message": "Use semantic color tokens such as var(--color-border-error), not raw values or reference colors."
      }
    ]
  }
}
```

이렇게 하면 에이전트가 고민할 선택지가 줄어듭니다. 오류 상태의 테두리에 어떤 빨간색을 써야 할지 더는 추측하지 않아도 됩니다. 정답은 `var(--color-border-error)` 하나뿐이고 나머지는 모두 검사에서 걸러집니다.

처음에는 색상에만 적용하세요. 오류, 비활성 상태, 주요 동작, 옅은 테두리처럼 색상은 용도에 따라 토큰 이름을 정하기가 쉽습니다. 그래서 색상부터 시작하는 게 가장 안전합니다.

저는 간격 토큰을 다 갖추기도 전에 간격 검사부터 켰다가 에이전트가 없는 토큰 이름을 지어내는 걸 봤습니다. 이건 16진수 값을 직접 쓰는 것보다 더 나쁩니다. 간격, 타이포그래피, 모서리 반경, 그림자는 린터가 요구하는 모든 경우에 쓸 토큰을 갖춘 뒤에 차례로 적용해도 됩니다.

### 4. 에이전트가 본보기로 삼을 디렉터리 마련하기

모델은 예시를 보고 배우니 흠잡을 데 없는 예시를 하나 보여 주세요. 저는 `src/design-system/examples/`에 자주 쓰는 패턴별로 참고 구현을 하나씩 둡니다. 설정 폼, 데이터 테이블, 상세 페이지 모두 컴파일할 수 있고 실제 서비스에 써도 될 수준으로 작성합니다. 이 예제들은 지속적 통합(CI) 환경에서 실행하는 실제 코드입니다. API가 바뀌면 요란하게 오류를 내죠. 글로 쓴 문서에는 바로 이게 없습니다.

```typescript
// src/design-system/examples/settings-form.tsx
import { useForm } from "react-hook-form";
import { FormField, Input, Button } from "@/components/ui";

interface ProfileFormData {
  email: string;
}

export function SettingsFormExample() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors }
  } = useForm<ProfileFormData>();

  const onSubmit = async (_data: ProfileFormData) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Email Address" error={errors.email?.message}>
        <Input
          {...register("email", { required: "Email is required" })}
          aria-invalid={Boolean(errors.email)}
          placeholder="you@example.com"
        />
      </FormField>
      <Button type="submit" loading={isSubmitting}>
        Save changes
      </Button>
    </form>
  );
}
```

이전에는 규칙 파일에 폼 검증 방법을 여러 문단에 걸쳐 설명했지만, 이제는 참고할 위치만 알려 주면 됩니다.

```markdown
# Agent Instructions
- Use UI primitives exclusively from `src/components/ui/`
- For settings interfaces or forms, match the structure of
  `src/design-system/examples/settings-form.tsx`. Do not write custom wrapper forms.
- See `src/design-system/deprecated.md` for old components and their replacements.
```

에이전트는 예제를 열어 뼈대를 복사하고 작업에 맞춰 필요한 부분만 바꿉니다. 검증된 템플릿을 복사하는 일 하나는 이 모델들이 거의 완벽하게 해냅니다.

잠깐만요. 예제 디렉터리도 글로 쓴 문서처럼 금세 낡지 않을까요? 그럴 법하지만 구조적으로 한 가지 차이가 있습니다. 예제는 컴파일이 됩니다.

제가 `Button`의 프롭 이름을 바꿨을 때 문서에는 몇 달 뒤 제가 우연히 발견할 때까지 예전 이름이 그대로 남아 있었습니다. 반면 예제는 한 시간도 안 돼 CI에서 오류가 났고, 이름을 바꾼 바로 그 PR에서 함께 고쳤습니다. 문서가 낡아도 눈에 띄지 않지만 코드가 낡으면 빌드가 깨집니다.

### 검증과 수정 반복하기

에이전트는 PR을 열기 전에 명령어 하나를 실행해 검사를 통과해야 합니다.

```bash
npm run test:verify-ui
```

저는 이 명령어 하나로 타입스크립트를 컴파일하고, ESLint는 에이전트용 설정으로 돌립니다. Stylelint도 실행합니다. 이어서 헤드리스 환경에서 스토리북 인터렉션 테스트도 돌립니다. 인터렉션 테스트는 이 글 첫머리에서 이야기한 버그처럼 스크린샷으로 알 수 없는 문제를 잡아냅니다.

```typescript
// src/components/ui/Modal.stories.tsx
import { expect, screen, userEvent, within } from "@storybook/test";

export const InteractiveState = {
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Open Modal/i });
    await userEvent.click(trigger);

    const dialog = await screen.findByRole("dialog");
    await expect(dialog).toBeInTheDocument();

    // Focus must land inside the modal. This is the test the
    // notification-preferences PR would have failed.
    const input = within(dialog).getByRole("textbox", { name: /Username/i });
    await expect(input).toHaveFocus();
  }
};
```

에이전트가 만든 모달이 포커스를 제대로 처리하지 못하면 로컬에서 테스트가 실패합니다. 에이전트는 실패 결과를 받아 테스트를 통과할 때까지 코드를 고칩니다. 실제로는 말처럼 깔끔하게 흘러가지는 않습니다. 세 번쯤 반복해야 할 때도 있고, 에이전트가 테스트의 검증 조건을 느슨하게 바꾸는 게 가장 쉬운 해결책이라고 판단한 적도 한두 번이 아닙니다. 뒤에서 설명할 변경 내역 검사가 필요한 이유입니다.

사람이 PR을 볼 때쯤이면 컴파일이 되는지, 올바른 컴포넌트를 썼는지, 키보드로 조작할 수 있는지는 이미 자동으로 확인한 뒤입니다. PR에는 그 결과와 근거까지 첨부돼 있습니다.

지금도 수정 요청을 받는 PR이 있긴 합니다. 다만 이제는 그 이유가 대개 제법 흥미롭습니다.

## “그냥… 개발을 잘하자는 얘기 아닌가요?”

맞습니다. 엄격한 타입, 린트 규칙, 참고 구현, 인터렉션 테스트까지 이 글에서 다룬 기법은 모두 대규모 언어 모델(LLM)이 나오기 전부터 있었습니다. 개발자를 비롯해 프로젝트에 기여하는 모든 사람에게도 도움이 되고요.

달라진 건 들인 노력에 비해 얻는 효과입니다. 예전에는 이런 작업을 해 두면 좋겠다고 생각하면서도 로드맵에 있는 일을 끝낼 때까지 미뤄 두곤 했습니다. 그래도 괜찮았습니다. 코드를 작성하는 사람들은 리뷰 댓글을 읽고 슬랙에서 이야기를 나누고 함께 일하면서 자연스럽게 팀의 관행을 익혔으니까요.

에이전트는 훈련이 끝나면 아무것도 저절로 익히지 못합니다.

작업을 맡을 때마다 저장소에서 찾을 수 있는 단서를 바탕으로 팀의 관행을 처음부터 다시 추론합니다. 일주일에 수십 건의 PR을 만들면서 매번 이 과정을 거칩니다. 사람이 코드를 작성하는 속도에서는 선택 사항이던 개발 관행이 에이전트가 코드를 쏟아내는 속도에서는 필수가 됩니다. 코드로 실행할 수 있는 기준은 늘 필요했습니다. 에이전트가 등장하면서 팀원끼리만 아는 암묵적인 지식으로 그 자리를 대신할 수 없게 됐을 뿐입니다.

이것이 [**에이전트 경험(Agent Experience, AX)**](https://www.builder.io/blog/agent-experience)을 설계하는 핵심입니다. AI가 코드베이스만 보고도 규칙을 이해하고, 규칙을 어기면 자동으로 걸러지도록 코드베이스를 구성하는 겁니다.

## 몇 가지 주의할 점

에이전트가 손쉽게 검사를 우회할 수 있다는 점에 주의하세요. 제가 쓰는 에이전트들은 가끔 `eslint-disable` 주석을 달거나 `as any`로 타입을 단언하려고 했습니다. 한 번은 실패한 테스트를 아예 지우려고 한 적도 있는데, 지금도 기억에 남습니다. 변경한 파일에서 검사 무시 주석을 금지하는 린트 규칙을 몇 가지 더 두고, 변경 내역을 검사해 삭제된 테스트를 사람이 확인하도록 표시해 두세요. 따로 관리하는 핵심 테스트가 있다면 수정한 경우에도 표시하고요. 번거롭지만 에이전트의 성능이 이만큼 좋아진 지금도 여전히 필요합니다.

또 모든 검사에 초록불이 들어왔다고 해서 디자인까지 좋다는 뜻은 아닙니다. 여기서 확인하는 건 코드가 *제대로 구현됐는지*입니다. 올바른 컴포넌트와 토큰을 썼는지, 접근성을 갖췄는지, 컴파일이 되는지 확인하죠. 완성된 화면이 보기 좋은지, 사용자의 문제를 해결하는지까지 확인해 주는 검사는 하나도 없습니다.

시각적 회귀 테스트가 어느 정도 도움이 됩니다. 나머지는 여전히 안목 있는 사람이 판단해야 합니다. 이제는 그런 사람이 16진수 색상 코드까지 일일이 확인할 필요가 없을 뿐이죠.

## 리뷰는 어떻게 달라질까요?

이 모든 장치가 하는 일은 단순합니다. 잘못된 코드를 다른 사람에게 보여 주기 전에 재빨리 걸러냅니다. 덕분에 실수 하나를 고치느라 리뷰를 한 번 더 주고받는 대신 에이전트가 검증을 한 번 더 돌리면 됩니다.

변화는 리뷰를 기다리는 PR 목록에서 드러납니다. “토큰을 사용해 주세요”, “이 경로에서 가져오는 방식은 더 이상 권장하지 않습니다” 같은 댓글이 사라집니다. 그런 PR은 이제 열 수조차 없으니까요. 남은 건 정말로 사람의 판단이 필요한 일입니다. 이 변경이 사용자의 문제를 해결하는가? 이 API는 시스템의 나머지 부분과 잘 어울리는가? 애초에 이 기능이 필요한가?

리뷰어가 컴파일러 노릇을 할 이유는 처음부터 없었습니다. 그 일은 개발 도구에 맡기고, 엔지니어는 엔지니어의 일을 하게 해 주세요.

---

원저자 Alice Moore는 Builder.io 블로그의 필자입니다. 원문은 2026년 6월 15일에 게시됐습니다.
