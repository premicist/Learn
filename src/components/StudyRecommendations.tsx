import '../styles/study-recommendations.css'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { getStudyRecommendations } from '../utils/studyRecommender'

type StudyRecommendationsProps = {
  completedIds: string[]
  bookmarkedIds: string[]
  subjectId?: string
  title?: string
  limit?: number
}

export default function StudyRecommendations({
  completedIds,
  bookmarkedIds,
  subjectId,
  title = 'Recommended for You',
  limit = 3,
}: StudyRecommendationsProps) {
  const recommendations = useMemo(
    () =>
      getStudyRecommendations({
        completedIds,
        bookmarkedIds,
        subjectId,
        limit,
      }),
    [completedIds, bookmarkedIds, subjectId, limit],
  )

  if (recommendations.length === 0) return null

  return (
    <div className="study-recs" aria-label={title}>
      <div className="study-recs__header">
        <h3 className="study-recs__title">{title}</h3>
        <span className="study-recs__hint">Based on your local progress</span>
      </div>
      <div className="study-recs__grid">
        {recommendations.map((rec) => (
          <Link
            key={rec.id}
            to={rec.url}
            className={`study-rec-card study-rec-card--${rec.kind}`}
            aria-label={`${rec.badge}: ${rec.title}. ${rec.reason}`}
          >
            <span className="study-rec-card__badge">{rec.badge}</span>
            <strong>{rec.title}</strong>
            <span className="study-rec-card__reason">{rec.reason}</span>
            <span className="study-rec-card__cta">{rec.cta}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
