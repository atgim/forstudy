/**
 * step-diagram-helper.js v1
 *
 * 학습 자료에서 Mermaid 다이어그램을 단계별로 다르게 표시하기 위한 헬퍼.
 * 사용자가 다음/이전/처음 버튼으로 단계를 이동하면 그 단계의 mermaid 코드가
 * 다시 렌더링되고 내레이션이 갱신된다.
 *
 * 의존성: 페이지에 mermaid가 이미 초기화되어 있어야 한다 (window.mermaid).
 *
 * 사용법:
 *   stepDiagram(document.getElementById('my-diagram'), [
 *     {
 *       mermaid: `flowchart LR
 *         W["Working"]:::blue --> S["Staging"]:::neutral --> L["Local"]:::neutral`,
 *       narration: '시작 — Working에 파일 추가'
 *     },
 *     {
 *       mermaid: `flowchart LR
 *         W["Working"]:::neutral --> S["Staging"]:::amber --> L["Local"]:::neutral`,
 *       narration: '단계 1 — git add 실행'
 *     }
 *   ]);
 *
 * 각 단계의 mermaid 코드에서:
 *   - 강조할 노드는 색 슬롯 클래스(blue, amber 등)
 *   - 비활성 노드는 neutral 클래스
 *   를 사용하면 단계별 강조가 자연스럽게 표현된다.
 *
 * ─────────────────────────────────────────────────────────────────
 * 변경 이력
 *
 * v1 (현재)
 *   - 최초 버전. 이전 diagram-lib.js의 steps API를 Mermaid로 이전.
 * ─────────────────────────────────────────────────────────────────
 */
(function(global) {
'use strict';

// 컨테이너에 단계 컨트롤 + 다이어그램 영역 + 내레이션 박스를 마운트한다.
function stepDiagram(container, steps) {
  if (!container) {
    console.warn('[step-diagram] container is required.');
    return;
  }
  if (!Array.isArray(steps) || steps.length === 0) {
    console.warn('[step-diagram] steps must be a non-empty array.');
    return;
  }
  if (typeof global.mermaid === 'undefined') {
    console.warn('[step-diagram] window.mermaid not found. Load Mermaid before this helper.');
    return;
  }

  // 고유 ID 발급 (한 페이지에 여러 stepDiagram이 공존할 수 있으므로)
  const uid = 'sd-' + Math.random().toString(36).slice(2, 9);

  container.innerHTML = `
    <div class="dl-figure" style="background:#141414;border:1px solid #27272a;border-radius:12px;padding:24px;margin:24px 0;">
      <div class="sd-diagram" id="${uid}-diagram" style="text-align:center;min-height:120px;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.3));"></div>
      <div style="display:flex;gap:8px;justify-content:center;margin:16px 0 8px 0;flex-wrap:wrap;">
        <button class="sd-btn-prev"  style="background:#1f1f23;color:#e4e4e7;border:1px solid #3f3f46;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px;font-family:inherit;">◀ 이전</button>
        <button class="sd-btn-next"  style="background:#1e3a5f;color:#fff;border:1px solid #60a5fa;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px;font-family:inherit;">다음 ▶</button>
        <button class="sd-btn-reset" style="background:#1f1f23;color:#e4e4e7;border:1px solid #3f3f46;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px;font-family:inherit;">처음으로</button>
      </div>
      <div class="sd-indicator" style="text-align:center;font-size:13px;color:#71717a;font-family:'JetBrains Mono',monospace;margin-top:4px;"></div>
      <div class="sd-narration" style="background:#1f1f23;border-radius:8px;padding:14px 18px;margin-top:14px;font-size:14px;color:#e4e4e7;border-left:3px solid #60a5fa;min-height:50px;line-height:1.6;"></div>
    </div>
  `;

  const diagramEl   = container.querySelector('.sd-diagram');
  const indicatorEl = container.querySelector('.sd-indicator');
  const narrationEl = container.querySelector('.sd-narration');
  const btnPrev     = container.querySelector('.sd-btn-prev');
  const btnNext     = container.querySelector('.sd-btn-next');
  const btnReset    = container.querySelector('.sd-btn-reset');

  let currentStep = 0;
  let renderToken = 0;  // 비동기 렌더 경합 방지

  async function render(idx) {
    const step = steps[idx];
    if (!step) return;

    indicatorEl.textContent = `단계 ${idx} / ${steps.length - 1}`;
    narrationEl.textContent = step.narration || '';

    const myToken = ++renderToken;
    try {
      const renderId = `${uid}-svg-${idx}`;
      const result = await global.mermaid.render(renderId, step.mermaid);
      // 동안 다른 단계로 이동했으면 결과 폐기
      if (myToken !== renderToken) return;
      diagramEl.innerHTML = result.svg;
      // mermaid.render가 만든 임시 노드 정리
      const orphan = document.getElementById(`d${renderId}`);
      if (orphan) orphan.remove();
    } catch (err) {
      if (myToken !== renderToken) return;
      diagramEl.innerHTML = `<div style="color:#fb7185;font-family:monospace;font-size:13px;padding:20px;">렌더링 실패 (단계 ${idx}): ${err.message || err}</div>`;
      console.error('[step-diagram] render error:', err);
    }
  }

  btnPrev.addEventListener('click', () => {
    if (currentStep > 0) { currentStep--; render(currentStep); }
  });
  btnNext.addEventListener('click', () => {
    if (currentStep < steps.length - 1) { currentStep++; render(currentStep); }
  });
  btnReset.addEventListener('click', () => {
    currentStep = 0; render(0);
  });

  // 키보드 접근성
  container.tabIndex = 0;
  container.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { btnPrev.click(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { btnNext.click(); e.preventDefault(); }
    if (e.key === 'Home')       { btnReset.click(); e.preventDefault(); }
  });

  render(0);
}

global.stepDiagram = stepDiagram;

})(typeof window !== 'undefined' ? window : globalThis);
