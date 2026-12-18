import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import iconClose from '../../assets/lost-register/icon-close.svg'
import iconClock from '../../assets/lost-register/icon-clock.svg'
import iconChevronRight from '../../assets/lost-register/icon-chevron-right.svg'
import iconRadioChecked from '../../assets/lost-register/icon-radio-checked.svg'
import iconRemoveCircle from '../../assets/my-storage/icon-remove-circle.svg'
import iconInfo from '../../assets/lost-register/icon-info-neutral.svg'
import { AttachmentField, AttachmentInputPreset } from '../../../seed-design/ui/attachment-field'
import { ProgressCircle } from '../../../seed-design/ui/progress-circle'
import usePhotoRecognition, { MAX_PHOTOS, PHOTO_OPTIONS, UPLOAD_CONSENT } from './usePhotoRecognition'
import TimeRangeSheet from './TimeRangeSheet'
import './LostItemRegister.css'
import './LostRegisterSteps.css'

// Figma 1685:1762 분실물 등록 단계형: 사진 여부 → 1/4 사진 → 2/4 물건 정보 → 3/4 시간 → 4/4 위치 → 내용 확인
export const LOST_STEP_PATHS = {
  question: '/lost/new',
  photo: '/lost/new/photo',
  info: '/lost/new/info',
  time: '/lost/new/time',
  place: '/lost/new/place',
  review: '/lost/new/review',
}
const STEP_COUNT = 4

const PHOTO_CHOICES = [
  { hasPhoto: true, title: '네, 가지고 있어요', desc: '분실물 사진을 가지고 있는 경우 선택해주세요.' },
  { hasPhoto: false, title: '아니요, 안 가지고 있어요', desc: '바로 물건 정보 입력으로 넘어가요.' },
]

const formatTimeRange = ({ month, day, hour, minute }) => `${month} ${day} · ${hour} ${minute}`

function NextButton({ disabled, onClick }) {
  return (
    <div className="lost-steps__next-wrap">
      <button type="button" className="lost-register__next" disabled={disabled} onClick={onClick}>
        다음
      </button>
    </div>
  )
}

function StepLayout({ step, title, titleBadge, subtitle, subtitleVariant = 'medium', children, isNextEnabled = true, onNext }) {
  return (
    <div className="lost-steps">
      <div className="lost-steps__badge-row">
        <span className="lost-steps__badge">
          {step}/{STEP_COUNT}
        </span>
      </div>
      <div className="lost-steps__body">
        <div className="lost-steps__head">
          <div className="lost-steps__title-row">
            <h2 className="lost-steps__title">{title}</h2>
            {titleBadge && <span className="lost-steps__title-badge">{titleBadge}</span>}
          </div>
          <p className={`lost-steps__subtitle lost-steps__subtitle--${subtitleVariant}`}>{subtitle}</p>
        </div>
        {children}
      </div>
      <NextButton disabled={!isNextEnabled} onClick={onNext} />
    </div>
  )
}

function ClearableInput({ value, onChange, placeholder }) {
  return (
    <div className="lost-register__field">
      <input
        type="text"
        className="lost-register__field-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button type="button" className="lost-register__field-clear" aria-label="지우기" onClick={() => onChange('')}>
          <img src={iconClose} alt="" />
        </button>
      )}
    </div>
  )
}

// Figma 1494:42038 분실물 사진을 가지고 있나요?
export function LostPhotoQuestion({ draft, onDraftChange }) {
  const navigate = useNavigate()
  const [hasPhoto, setHasPhoto] = useState(draft.hasPhoto ?? null)

  const handleNext = () => {
    onDraftChange((prev) => ({ ...prev, hasPhoto }))
    navigate(hasPhoto ? LOST_STEP_PATHS.photo : LOST_STEP_PATHS.info)
  }

  return (
    <div className="lost-steps lost-steps--question">
      <div className="lost-steps__question">
        <h2 className="lost-steps__question-title">분실물 사진을 가지고 있나요?</h2>
        <div className="lost-steps__choices">
          {PHOTO_CHOICES.map((choice) => {
            const isSelected = hasPhoto === choice.hasPhoto
            return (
              <button
                type="button"
                key={choice.title}
                className={`lost-steps__choice${isSelected ? ' lost-steps__choice--selected' : ''}`}
                onClick={() => setHasPhoto(choice.hasPhoto)}
              >
                <span className="lost-steps__choice-body">
                  <span className="lost-steps__choice-title">{choice.title}</span>
                  <span className="lost-steps__choice-desc">{choice.desc}</span>
                </span>
                {isSelected ? (
                  <img src={iconRadioChecked} alt="" className="lost-steps__choice-control" />
                ) : (
                  <span className="lost-steps__choice-control lost-steps__choice-control--empty" />
                )}
              </button>
            )
          })}
        </div>
      </div>
      <NextButton disabled={hasPhoto === null} onClick={handleNext} />
    </div>
  )
}

// Figma 1494:41891 1/4 사진
export function LostPhotoStep({ draft, onDraftChange }) {
  const navigate = useNavigate()
  const { isRecognizing, onPick, onUploadFile } = usePhotoRecognition(onDraftChange)

  return (
    <StepLayout
      step={1}
      title="사진을 등록해주세요"
      titleBadge="선택 사항"
      subtitle="다양한 각도의 사진을 올리면 매칭 확률이 높아져요."
      onNext={() => navigate(LOST_STEP_PATHS.info)}
    >
      <div className="lost-steps__photo">
        <AttachmentField
          label="등록 사진"
          labelClassName="lost-steps__label"
          maxFiles={MAX_PHOTOS}
          accept="image/*"
          acceptedFileEntries={draft.photos}
          onAcceptedFileEntriesChange={(photos) => onDraftChange({ ...draft, photos })}
        >
          <AttachmentInputPreset
            pickerOptions={PHOTO_OPTIONS}
            onPick={onPick}
            onUploadFile={onUploadFile}
            uploadConsent={UPLOAD_CONSENT}
            triggerClassName="lost-steps__photo-trigger"
            countClassName="lost-steps__photo-count"
          />
        </AttachmentField>
      </div>
      {isRecognizing && (
        <div className="lost-register__ai-overlay">
          <ProgressCircle size="40" tone="neutral" />
        </div>
      )}
    </StepLayout>
  )
}

// Figma 1494:41923 2/4 물건 정보
export function LostInfoStep({ draft, onDraftChange }) {
  const navigate = useNavigate()
  const { name, description } = draft
  const feature = draft.featureAnswers?.[0] ?? ''
  const isNextEnabled = name.trim().length > 0 && description.trim().length > 0

  return (
    <StepLayout
      step={2}
      title="물건 정보를 입력해주세요"
      subtitle="다양한 각도의 사진을 올리면 매칭 확률이 높아져요."
      isNextEnabled={isNextEnabled}
      onNext={() => navigate(LOST_STEP_PATHS.time)}
    >
      <div className="lost-steps__field">
        <p className="lost-steps__label">상세 물건 정보</p>
        <div className="lost-register__field-group">
          <ClearableInput
            value={name}
            onChange={(value) => onDraftChange({ ...draft, name: value })}
            placeholder="물건 이름을 입력해주세요"
          />
          <ClearableInput
            value={description}
            onChange={(value) => onDraftChange({ ...draft, description: value })}
            placeholder="상세 설명을 입력해주세요 (색상, 브랜드, 특징 등)"
          />
        </div>
      </div>
      <div className="lost-steps__field lost-steps__field--with-hint">
        <div className="lost-steps__field">
          <p className="lost-steps__label">물건 세부 특징</p>
          <ClearableInput
            value={feature}
            onChange={(value) => onDraftChange({ ...draft, featureAnswers: [value, '', ''] })}
            placeholder="주인만 아는 특징 (예: 안쪽 카드칸에 학생증)"
          />
        </div>
        <p className="lost-steps__hint">주인 확인에 사용되고, 다른 사람에게는 보이지 않아요</p>
      </div>
    </StepLayout>
  )
}

// Figma 1494:41964 3/4 시간
export function LostTimeStep({ draft, onDraftChange }) {
  const navigate = useNavigate()
  const [isTimeSheetOpen, setTimeSheetOpen] = useState(false)
  const { timeRange, timeUnknown } = draft

  return (
    <StepLayout
      step={3}
      title="분실 시각은 언제인가요?"
      subtitle={timeUnknown ? '시간을 몰라도 AI가 넓은 범위에서 찾아볼게요' : '분실한 시간을 선택해 주세요'}
      subtitleVariant="regular"
      isNextEnabled={timeRange !== null || Boolean(timeUnknown)}
      onNext={() => navigate(LOST_STEP_PATHS.place)}
    >
      <div className="lost-steps__field">
        <p className="lost-steps__label">분실 시간 범위</p>
        <button
          type="button"
          className={`lost-register__field${timeUnknown ? ' lost-register__field--unknown' : ''}`}
          onClick={() => setTimeSheetOpen(true)}
        >
          <img src={iconClock} alt="" className="lost-register__field-prefix-icon" />
          <span className={`lost-register__field-text${timeRange ? '' : ' lost-register__field-text--placeholder'}`}>
            {timeRange
              ? formatTimeRange(timeRange)
              : timeUnknown
                ? '시간을 모르겠어요'
                : '시간을 선택해주세요'}
          </span>
        </button>
      </div>
      <TimeRangeSheet
        isOpen={isTimeSheetOpen}
        onClose={() => setTimeSheetOpen(false)}
        onConfirm={(range) => onDraftChange({ ...draft, timeRange: range, timeUnknown: false })}
        onUnknown={() => onDraftChange({ ...draft, timeRange: null, timeUnknown: true })}
      />
    </StepLayout>
  )
}

// Figma 1494:42002 4/4 위치
export function LostPlaceStep({ draft, onDraftChange }) {
  const navigate = useNavigate()
  const { location, locationUnknown } = draft

  return (
    <StepLayout
      step={4}
      title="분실 위치는 어디인가요?"
      subtitle="분실한 시간을 선택해 주세요"
      subtitleVariant="regular"
      onNext={() => navigate(LOST_STEP_PATHS.review)}
    >
      <div className="lost-steps__field">
        <p className="lost-steps__label">분실 위치 및 범위</p>
        {locationUnknown ? (
          <div className="lost-register__location-row lost-register__location-row--unknown lost-steps__location-row">
            <span className="lost-register__location-text">
              <span className="lost-register__location-title">위치를 모르겠어요</span>
              <span className="lost-register__location-desc">내 동네 전체에서 찾아볼게요</span>
            </span>
            <button
              type="button"
              className="lost-register__field-clear"
              aria-label="지우기"
              onClick={() => onDraftChange({ ...draft, locationUnknown: false })}
            >
              <img src={iconRemoveCircle} alt="" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="lost-register__location-row lost-steps__location-row"
            onClick={() => navigate('/lost/new/location')}
          >
            <span className="lost-register__location-text">
              <span className="lost-register__location-title">
                {location ? `${location.address} · ${location.radius}` : '위치 및 범위 선택하기'}
              </span>
              <span className="lost-register__location-desc">
                {location ? location.detail : '지도에서 발견 위치를 선택해요'}
              </span>
            </span>
            <img src={iconChevronRight} alt="" className="lost-register__location-chevron" />
          </button>
        )}
      </div>
    </StepLayout>
  )
}

// Figma 1494:42069 등록할 내용 확인 → 등록
export function LostReviewStep({ draft, onRegister }) {
  const navigate = useNavigate()
  const { photos, name, description, timeRange, location } = draft

  const rows = [
    { title: '등록 사진', desc: photos.length > 0 ? `사진 ${photos.length}장` : '사진 없음', isDone: photos.length > 0 },
    { title: '물건 정보', desc: `${name} · ${description}`, isDone: true },
    { title: '분실 시각', desc: timeRange ? formatTimeRange(timeRange) : '시간 모름', isDone: Boolean(timeRange) },
    { title: '분실 위치', desc: location ? `${location.address} · 반경 ${location.radius}` : '위치 모름', isDone: Boolean(location) },
  ]

  // 저장 실패 시 화면 유지 (trySave가 알림)
  const [saving, setSaving] = useState(false)
  const handleRegister = async () => {
    setSaving(true)
    if (await onRegister()) navigate('/lost/new/done')
    else setSaving(false)
  }

  return (
    <div className="lost-steps">
      <div className="lost-review__body">
        <div className="lost-review__head">
          <div className="lost-review__title-wrap">
            <h2 className="lost-review__title">등록할 내용을 확인해주세요</h2>
            <p className="lost-review__subtitle">입력한 내용을 확인하고 등록해주세요.</p>
          </div>
          <div className="lost-review__callout">
            <img src={iconInfo} alt="" className="lost-review__callout-icon" />
            <p className="lost-review__callout-text">
              물건 세부 특징은 주인 확인에만 써요.
              <br />
              다른 사람에게는 보이지 않아요.
            </p>
          </div>
        </div>
        <ul className="lost-review__list">
          {rows.map((row, index) => (
            <li key={row.title} className="lost-review__item">
              <span className="lost-review__step">
                {index + 1}/{rows.length}
              </span>
              <span className="lost-review__item-body">
                <span className="lost-review__item-title">{row.title}</span>
                <span className="lost-review__item-desc">{row.desc}</span>
              </span>
              <span className={`lost-review__badge${row.isDone ? '' : ' lost-review__badge--skipped'}`}>
                {row.isDone ? '입력함' : '건너뜀'}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="lost-review__actions">
        <button type="button" className="lost-review__edit" onClick={() => navigate(LOST_STEP_PATHS.question)}>
          수정하기
        </button>
        <button type="button" className="lost-register__next lost-review__submit" disabled={saving} onClick={handleRegister}>
          {saving ? '등록하고 있어요…' : '물건 찾기 시작하기'}
        </button>
      </div>
    </div>
  )
}
