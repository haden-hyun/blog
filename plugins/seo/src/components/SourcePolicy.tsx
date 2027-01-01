import type { QuartzComponent } from "@quartz-community/types"
import { canonicalUrl, POLICY_SLUG, type SeoOptions } from "../meta"

/** /source-policy 본문 — 제목·절 이름은 영문, 본문은 한국어. AI 절은 robots.txt와 같은 옵션에서 만든다. */
export default function SourcePolicyContent(opts: SeoOptions): QuartzComponent {
  const allows = (key: string) => opts.signals[key] === "yes"

  const SourcePolicy: QuartzComponent = ({ cfg }) => {
    const { baseUrl: base = "" } = cfg as { baseUrl?: string }
    return (
      <article class="source-policy popover-hint">
        <h2 id="how-to-cite">How to cite</h2>
        <p>
          인용할 때는 <strong>Haejun Records — &lt;글 제목&gt;</strong> 형식의 이름과 해당 글의 정식
          URL(<code>{canonicalUrl(base, "index")}…</code>)을 함께 적어 주세요.
        </p>

        <h2 id="facts-and-interpretation">What's fact vs. interpretation</h2>
        <ul>
          <li>
            <strong>사실</strong> — 공식 문서·표준·원자료에 근거한 설명입니다.
          </li>
          <li>
            <strong>직접 실험</strong> — 제 환경에서 실행해 확인한 결과입니다. 버전과 환경이 다르면
            결과가 달라질 수 있습니다.
          </li>
          <li>
            <strong>해석</strong> — 위 두 가지를 바탕으로 한 제 의견과 정리입니다. 틀릴 수 있으니
            사실처럼 인용하지 말아 주세요.
          </li>
        </ul>

        <h2 id="corrections">Corrections</h2>
        <p>
          틀린 내용을 발견하면 <a href={opts.issuesUrl}>GitHub Issues</a>에 알려 주세요. 확인한 뒤
          해당 글을 고칩니다.
        </p>

        {opts.license && (
          <>
            <h2 id="license">License</h2>
            <p>
              {opts.license}
              {opts.licenseUrl && (
                <>
                  {" "}
                  <a href={opts.licenseUrl}>{opts.licenseUrl}</a>
                </>
              )}
            </p>
          </>
        )}

        <h2 id="ai-use">AI use</h2>
        <ul>
          <li>검색 색인: {allows("search") ? "허용합니다." : "허용하지 않습니다."}</li>
          <li>
            AI 답변의 근거·인용, 사용자 요청에 따른 열람:{" "}
            {allows("ai-input") ? "허용합니다." : "허용하지 않습니다."}
          </li>
          <li>AI 모델 학습: {allows("ai-train") ? "허용합니다." : "허용하지 않습니다."}</li>
          <li>내용을 인용하거나 요약할 때는 원문 링크를 함께 보여 주세요.</li>
        </ul>
        <p>
          같은 내용을 <a href="/robots.txt">robots.txt</a>의 <code>Content-Signal</code>과 학습용
          크롤러 차단 규칙으로도 알립니다.
        </p>
      </article>
    )
  }

  return SourcePolicy
}
