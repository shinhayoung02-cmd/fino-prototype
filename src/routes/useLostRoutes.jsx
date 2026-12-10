import { Route } from 'react-router-dom'
import BackTabScreen from '../layout/Screens/BackTabScreen'
import MenuButton from '../components/common/MenuButton/MenuButton'
import {
  LOST_STEP_PATHS,
  LostInfoStep,
  LostPhotoQuestion,
  LostPhotoStep,
  LostPlaceStep,
  LostReviewStep,
  LostTimeStep,
} from '../pages/LostItemRegister/LostRegisterSteps'
import LocationPicker from '../pages/LostItemRegister/LocationPicker'
import RegisterComplete from '../pages/LostItemRegister/RegisterComplete'
import useAppState from '../app/useAppState'
import trySave from '../app/trySave'
import { INITIAL_LOST_DRAFT } from '../app/drafts'
import useStepRoute from './useStepRoute'

// 분실물 등록
export default function useLostRoutes() {
  const { activeTab, setActiveTab, lost, dialogs } = useAppState()
  const stepRoute = useStepRoute()

  const registerLostItem = async () => {
    if (!(await trySave('lost', lost.lostDraft))) return false
    lost.setCompletedItem(lost.lostDraft)
    lost.setLostDraft(INITIAL_LOST_DRAFT)
    dialogs.match.notifyOnHome()
    return true
  }

  const draftProps = { draft: lost.lostDraft, onDraftChange: lost.setLostDraft }

  return [
    <Route
      key="/lost/new"
      path="/lost/new"
      element={
        <BackTabScreen
          title="분실물 등록"
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          rightSlot={<MenuButton onClick={dialogs.navMenu.open} />}
        >
          <LostPhotoQuestion {...draftProps} />
        </BackTabScreen>
      }
    />,
    stepRoute(LOST_STEP_PATHS.photo, { title: '분실물 등록', backTo: LOST_STEP_PATHS.question }, <LostPhotoStep {...draftProps} />),
    stepRoute(
      LOST_STEP_PATHS.info,
      { title: '분실물 등록', backTo: lost.lostDraft.hasPhoto ? LOST_STEP_PATHS.photo : LOST_STEP_PATHS.question },
      <LostInfoStep {...draftProps} />,
    ),
    stepRoute(LOST_STEP_PATHS.time, { title: '분실물 등록', backTo: LOST_STEP_PATHS.info }, <LostTimeStep {...draftProps} />),
    stepRoute(
      LOST_STEP_PATHS.place,
      { title: '분실물 등록', backTo: LOST_STEP_PATHS.time },
      <LostPlaceStep {...draftProps} />,
    ),
    stepRoute(
      LOST_STEP_PATHS.review,
      { title: '분실물 등록', backTo: LOST_STEP_PATHS.place },
      <LostReviewStep draft={lost.lostDraft} onRegister={registerLostItem} />,
    ),
    stepRoute(
      '/lost/new/location',
      { title: '분실 위치 선택', backTo: LOST_STEP_PATHS.place },
      <LocationPicker
        backTo={LOST_STEP_PATHS.place}
        value={lost.lostDraft.location}
        onConfirm={(location) => lost.setLostDraft((prev) => ({ ...prev, location, locationUnknown: false }))}
        onUnknown={() => lost.setLostDraft((prev) => ({ ...prev, location: null, locationUnknown: true }))}
      />,
    ),
    stepRoute(
      '/lost/new/done',
      { title: '분실물 등록', backTo: '/' },
      <RegisterComplete item={lost.completedItem} onNext={() => setActiveTab('/')} />,
    ),
  ]
}
