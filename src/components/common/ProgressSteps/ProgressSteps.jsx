import iconProgressStepDone from '../../../assets/ai-matching/icon-progress-step-done.svg'
import './ProgressSteps.css'

// 전달 진행 단계 (제안승인 → 일정확정 → 만남예정 → 전달완료)
// 들어올 때: 지난 단계는 그대로, 방금 끝난 단계는 선이 차오른 뒤 원이 튀어나오고, 다음 단계는 은은하게 깜빡여요.
export default function ProgressSteps({ steps, className }) {
  const lastDoneIndex = steps.findLastIndex((step) => step.done)
  return (
    <div className={`progress-steps${className ? ` ${className}` : ''}`}>
      {steps.map((step, index) => {
        const isLatest = index === lastDoneIndex
        const isNext = index === lastDoneIndex + 1
        return (
          <div className="progress-steps__step" key={step.label}>
            {index > 0 && (
              <div className="progress-steps__connector">
                {step.done && (
                  <span className={`progress-steps__connector-fill${isLatest ? ' progress-steps__connector-fill--latest' : ''}`} />
                )}
              </div>
            )}
            <div className="progress-steps__node">
              {step.done ? (
                <img
                  src={iconProgressStepDone}
                  alt=""
                  className={`progress-steps__circle${isLatest ? ' progress-steps__circle--latest' : ''}`}
                />
              ) : (
                <span className={`progress-steps__circle progress-steps__circle--empty${isNext ? ' progress-steps__circle--next' : ''}`} />
              )}
              <span
                className={`progress-steps__label${step.done ? ' progress-steps__label--active' : ''}${isLatest ? ' progress-steps__label--latest' : ''}`}
              >
                {step.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
