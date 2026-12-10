import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import iconRetry from '../../assets/ai-matching/icon-retry.svg'
import iconCheck from '../../assets/ai-matching/icon-check.svg'
import iconSearchLg from '../../assets/ai-matching/icon-search-lg.svg'
import iconNoPhoto from '../../assets/ai-matching/icon-no-photo.svg'
import iconClock from '../../assets/home/icon-clock.svg'
import iconSearch from '../../assets/home/icon-search.svg'
import useMyProfile from '../../app/hooks/useMyProfile'
import { MATCH_CANDIDATES } from './matchCandidates'
import { FOUND_MATCH_CANDIDATES } from './foundMatchCandidates'
import { getItemProfile } from '../../data/itemProfiles'
import './AiMatching.css'

const INITIAL_CHIPS = [
  { id: 'magok', label: '마곡동 근처', selected: true },
  { id: 'godeok', label: '고덕동 근처', selected: false },
  { id: 'radius', label: '5km 이내', selected: true },
]

// Figma 1675:32308 — 사진은 주인 확인 전이라 흐리게
function MatchCandidateCard({ candidate, onClick }) {
  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag type={onClick ? 'button' : undefined} className="ai-matching__candidate" onClick={onClick}>
      <div className="ai-matching__candidate-photo">
        {candidate.photo ? (
          <img src={candidate.photo} alt="" className="ai-matching__candidate-photo-img" />
        ) : (
          <img src={iconNoPhoto} alt="" className="ai-matching__candidate-photo-placeholder" />
        )}
      </div>
      <div className="ai-matching__candidate-info">
        <p className="ai-matching__candidate-title">{candidate.title}</p>
        <p className="ai-matching__candidate-row">
          <img src={iconClock} alt="" />
          {candidate.time}
        </p>
        <p className="ai-matching__candidate-location">{candidate.location}</p>
      </div>
    </Tag>
  )
}

export default function AiMatching({
  completedItem,
  isApprovalResultReady = false,
  completedFoundItem,
  foundMatchResultPath = '/found/match-result',
  liveMatches = null, // 출시판: { candidates, excludedCount } — DB 매칭 후보(분실자). null이면 데모 데이터
  onSelectCandidate,
}) {
  const [chips, setChips] = useState(INITIAL_CHIPS)
  const navigate = useNavigate()
  const nickname = useMyProfile()?.nickname || '회원'
  const isFoundFlow = !completedItem && Boolean(completedFoundItem)
  const foundProfile = getItemProfile(completedFoundItem?.itemKey)
  const lostProfile = getItemProfile(completedItem?.itemKey)
  const candidates = isFoundFlow
    ? FOUND_MATCH_CANDIDATES.map((candidate, index) => {
        const override = foundProfile.matchCandidates?.[index]
        return override ? { ...candidate, ...override, photo: foundProfile.photo } : candidate
      })
    : MATCH_CANDIDATES.map((candidate, index) => {
        const override = lostProfile.lostMatchCandidates?.[index]
        return override ? { ...candidate, ...override } : candidate
      })
  const isLive = liveMatches !== null && !isFoundFlow
  const shownCandidates = isLive ? liveMatches.candidates : candidates
  const registeredItem = isFoundFlow ? completedFoundItem : completedItem
  const hasCandidates = isLive ? shownCandidates.length > 0 : Boolean(registeredItem) && candidates.length > 0
  const bannerTitle = hasCandidates
    ? isFoundFlow
      ? [`${nickname}님이 주운 물건과 비슷한`, `분실물 ${shownCandidates.length}개 찾았어요!`]
      : [`${nickname}님 것과 유사한 물건`, `${shownCandidates.length}개 찾았어요!`]
    : [`${nickname}님 것과 유사한 물건을`, '찾고 있어요']

  const toggleChip = (id) => {
    setChips((prev) =>
      prev.map((chip) => (chip.id === id ? { ...chip, selected: !chip.selected } : chip)),
    )
  }

  return (
    <div className="ai-matching">
      {/* Figma 1675:32864 주황 배너 + 1675:32888 검색창 */}
      <div className="ai-matching__banner">
        <h2 className="ai-matching__banner-title">
          {bannerTitle[0]}
          <br />
          {bannerTitle[1]}
        </h2>
        <p className="ai-matching__banner-desc">후보를 눌러 내 물건인지 확인해보세요.</p>
      </div>
      <button type="button" className="ai-matching__search" onClick={() => navigate('/search')}>
        <span className="ai-matching__search-placeholder">잃어버린 물건을 검색해보세요</span>
        <img src={iconSearch} alt="" className="ai-matching__search-icon" />
      </button>

      <div className="ai-matching__status">
        <div className="ai-matching__chip-row">
          <button type="button" className="ai-matching__retry" aria-label="다시 탐색">
            <img src={iconRetry} alt="" />
          </button>
          <div className="ai-matching__chip-group">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={`ai-matching__chip${chip.selected ? ' ai-matching__chip--selected' : ''}`}
                aria-pressed={chip.selected}
                onClick={() => toggleChip(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ai-matching__excluded">
          <span className="ai-matching__excluded-check">
            <img src={iconCheck} alt="" />
          </span>
          <span className="ai-matching__excluded-label">제외된 후보 ({isLive ? liveMatches.excludedCount : 1}건)</span>
        </div>
      </div>

      {hasCandidates ? (
        <div className="ai-matching__list">
          {shownCandidates.map((candidate) => (
            <MatchCandidateCard
              key={candidate.id}
              candidate={candidate}
              onClick={
                isLive
                  ? () => onSelectCandidate?.(candidate)
                  : candidate.id === 'match-1'
                  ? () =>
                      navigate(
                        isApprovalResultReady
                          ? '/matching/result/ownership/approved'
                          : '/matching/result',
                      )
                  : candidate.id === 'lost-1'
                    ? () => navigate(foundMatchResultPath)
                    : undefined
              }
            />
          ))}
        </div>
      ) : (
        <div className="ai-matching__empty">
          <div className="ai-matching__empty-icon">
            <img src={iconSearchLg} alt="" />
          </div>
          <p className="ai-matching__empty-title">현재 확인할 매칭 대한 후보가 없어요</p>
          <p className="ai-matching__empty-desc">
            새로운 습득물이 등록되면
            <br />
            계속 비교해드려요
          </p>
        </div>
      )}
      <div className="ai-matching__fog" />
    </div>
  )
}
