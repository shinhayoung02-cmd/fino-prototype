import iconClose from '../../assets/lost-register/icon-close.svg'
import { AttachmentField, AttachmentInputPreset } from '../../../seed-design/ui/attachment-field'
import { ProgressCircle } from '../../../seed-design/ui/progress-circle'
import usePhotoRecognition, { MAX_PHOTOS, PHOTO_OPTIONS, UPLOAD_CONSENT } from './usePhotoRecognition'
import './LostItemRegister.css'

// ② 분실물 추가(보관함): 사진·물건 정보만 받고 '저장'. 분실물 등록은 LostRegisterSteps(단계형)
export default function LostItemRegister({ draft, onDraftChange, onSave }) {
  const { photos, name, description, fromStorage } = draft
  const { isRecognizing, onPick, onUploadFile } = usePhotoRecognition(onDraftChange)

  const setName = (value) => onDraftChange({ ...draft, name: value })
  const setDescription = (value) => onDraftChange({ ...draft, description: value })
  const handlePhotosChange = (nextPhotos) => {
    onDraftChange({ ...draft, photos: nextPhotos })
  }

  const isNextEnabled = name.trim().length > 0 && description.trim().length > 0

  return (
    <div className="lost-register">
      <div className="lost-register__scroll">
        <section className="lost-register__section">
          <AttachmentField
            label="사진을 등록해주세요"
            labelClassName="lost-register__photo-label"
            indicator="선택 사항"
            maxFiles={MAX_PHOTOS}
            accept="image/*"
            acceptedFileEntries={photos}
            onAcceptedFileEntriesChange={handlePhotosChange}
          >
            <AttachmentInputPreset
              pickerOptions={PHOTO_OPTIONS}
              onPick={onPick}
              onUploadFile={onUploadFile}
              uploadConsent={UPLOAD_CONSENT}
              triggerClassName="lost-register__photo-trigger"
              countClassName="lost-register__photo-count"
            />
          </AttachmentField>
        </section>

        <section className="lost-register__section">
          <h2 className="lost-register__section-title">물건 정보를 입력해주세요</h2>
          <div className="lost-register__field-group">
            <div className="lost-register__field">
              <input
                type="text"
                className="lost-register__field-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="물건 이름을 입력해주세요"
              />
              {name && (
                <button
                  type="button"
                  className="lost-register__field-clear"
                  aria-label="지우기"
                  onClick={() => setName('')}
                >
                  <img src={iconClose} alt="" />
                </button>
              )}
            </div>
            <div className="lost-register__field">
              <input
                type="text"
                className="lost-register__field-input"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="상세 설명을 입력해주세요 (색상, 브랜드, 특징 등)"
              />
              {description && (
                <button
                  type="button"
                  className="lost-register__field-clear"
                  aria-label="지우기"
                  onClick={() => setDescription('')}
                >
                  <img src={iconClose} alt="" />
                </button>
              )}
            </div>
          </div>
          <p className="lost-register__hint">
            {fromStorage ? '내 물건 보관함에서 불러온 정보예요' : '등록된 사진 바탕으로 AI가 자동으로 인식한 물건이에요'}
          </p>
        </section>

        <div className="lost-register__next-wrap lost-register__next-wrap--bottom">
          <button type="button" className="lost-register__next" disabled={!isNextEnabled} onClick={onSave}>
            저장
          </button>
        </div>
      </div>

      {isRecognizing && (
        <div className="lost-register__ai-overlay">
          <ProgressCircle size="40" tone="neutral" />
        </div>
      )}
    </div>
  )
}
