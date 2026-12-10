import { useEffect, useState } from 'react'
import { recognize, toJpegBase64 } from '../../lib/supabase'
import { ITEM_PROFILES } from '../../data/itemProfiles'

function buildPhotoOption(itemKey) {
  const profile = ITEM_PROFILES[itemKey]
  return {
    label: profile.shortDescription,
    url: profile.photo,
    urls: [profile.photo, profile.photoBack],
    name: `${itemKey}.jpg`,
    aiName: profile.category,
    aiDesc: profile.description,
    itemKey,
  }
}

export const PHOTO_OPTIONS = ['wallet-normal', 'airpods', 'car-key'].map(buildPhotoOption)

// 직접 올린 사진은 서버 함수 recognize(Gemini)로 판단. 무료 한도(429)를 다 쓰면 오늘은 "+" 칸을 숨긴다.
const AI_OFF_KEY = 'fino-ai-off-date'
const today = () => new Date().toDateString()
export const UPLOAD_CONSENT =
  '올린 사진은 물건 종류·색상·특징을 자동으로 인식하기 위해 AI(Google Gemini)로 전송돼요.\n' +
  '신분증, 카드 번호, 얼굴 등 개인정보가 보이지 않는 사진을 올려주세요.'

export const MAX_PHOTOS = 10
const AI_RECOGNITION_DELAY = 1200

// 사진으로 물건 이름·설명 채우기: 샘플 사진은 미리 정한 값, 직접 올린 사진은 AI 인식
export default function usePhotoRecognition(onDraftChange) {
  const [isRecognizing, setIsRecognizing] = useState(false)
  const [pickedPhotoOption, setPickedPhotoOption] = useState(null)
  const [isAiOff, setAiOff] = useState(() => localStorage.getItem(AI_OFF_KEY) === today())

  const handleUploadFile = async (file) => {
    setIsRecognizing(true)
    try {
      const result = await recognize({ image: await toJpegBase64(file) })
      if (result.quota) {
        localStorage.setItem(AI_OFF_KEY, today())
        setAiOff(true)
        alert('오늘 AI 인식 사용량을 모두 썼어요. 물건 정보를 직접 입력해주세요.')
        return
      }
      const { color, brand, material, form, features } = result
      onDraftChange((prev) => ({ ...prev, name: result.name, description: result.description, itemKey: null, attrs: { color, brand, material, form, features } }))
    } catch (err) {
      console.error('[recognize]', err)
      alert('사진을 인식하지 못했어요. 물건 정보를 직접 입력해주세요.')
    } finally {
      setIsRecognizing(false)
    }
  }

  useEffect(() => {
    if (!pickedPhotoOption) return

    setIsRecognizing(true)
    const timer = setTimeout(() => {
      onDraftChange((prev) => ({
        ...prev,
        name: pickedPhotoOption.aiName,
        description: pickedPhotoOption.aiDesc,
        itemKey: pickedPhotoOption.itemKey,
      }))
      setIsRecognizing(false)
    }, AI_RECOGNITION_DELAY)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickedPhotoOption])

  return {
    isRecognizing,
    onPick: setPickedPhotoOption,
    onUploadFile: isAiOff ? undefined : handleUploadFile,
  }
}
