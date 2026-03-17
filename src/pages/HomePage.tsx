import { useNavigate } from 'react-router-dom'
import { useQuestionStore } from '../store/questionStore'
import { useExamStore } from '../store/examStore'
import { useResultStore } from '../store/resultStore'
import { Button } from '../components/ui/Button'
import { formatDate } from '../lib/utils'

const statCards = [
  { label: 'Soru Havuzu', icon: '◈', color: '#00f5ff', path: '/questions' },
  { label: 'Toplam Test',  icon: '⬡', color: '#bf00ff', path: '/exams' },
  { label: 'Çözülen Test', icon: '✓', color: '#00ff88', path: '/history' },
]

export function HomePage() {
  const navigate = useNavigate()
  const questions = useQuestionStore((s) => s.questions)
  const exams = useExamStore((s) => s.exams)
  const results = useResultStore((s) => s.results)

  const statValues = [questions.length, exams.length, results.length]
  const recentResults = [...results]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 5)
  const publishedExams = exams.filter((e) => e.status === 'published')

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-2xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 20px #00f5ff' }}>
          &gt;_ HOŞGELDİNİZ
        </h1>
        <p className="font-terminal text-xs mt-1 opacity-50 text-cyber-cyan tracking-wider">
          Soru ekleyin, test oluşturun ve kendinizi sınayın.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat, i) => (
          <button
            key={stat.label}
            onClick={() => navigate(stat.path)}
            className="relative text-left p-5 transition-all hover:scale-105"
            style={{
              background: '#0a0a1a',
              border: `1px solid ${stat.color}40`,
              boxShadow: `0 0 20px ${stat.color}15`,
            }}
          >
            <div className="absolute top-2 left-2 w-3 h-3 border-t border-l" style={{ borderColor: stat.color }} />
            <div className="absolute top-2 right-2 w-3 h-3 border-t border-r" style={{ borderColor: stat.color }} />
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l" style={{ borderColor: stat.color }} />
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r" style={{ borderColor: stat.color }} />
            <p className="text-3xl mb-2" style={{ filter: `drop-shadow(0 0 8px ${stat.color})` }}>{stat.icon}</p>
            <p className="font-display text-3xl font-black" style={{ color: stat.color, textShadow: `0 0 10px ${stat.color}` }}>
              {statValues[i]}
            </p>
            <p className="font-terminal text-xs mt-1 opacity-60" style={{ color: stat.color }}>{stat.label}</p>
          </button>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 flex-wrap">
        <Button size="lg" onClick={() => navigate('/questions/new')}>+ Soru Ekle</Button>
        <Button size="lg" variant="outline" onClick={() => navigate('/exams/new')}>+ Test Oluştur</Button>
      </div>

      {/* Published exams */}
      {publishedExams.length > 0 && (
        <div>
          <h2 className="font-display text-sm font-black tracking-widest text-cyber-cyan opacity-70 mb-3">&gt; Hemen Çöz</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {publishedExams.slice(0, 4).map((exam) => (
              <div
                key={exam.id}
                className="flex items-center justify-between gap-4 p-4"
                style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}
              >
                <div>
                  <p className="font-terminal text-sm text-cyber-cyan">{exam.title}</p>
                  <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{exam.questionIds.length} soru</p>
                </div>
                <Button size="sm" onClick={() => navigate(`/exams/${exam.id}/solve`)}>Çöz</Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent results */}
      {recentResults.length > 0 && (
        <div>
          <h2 className="font-display text-sm font-black tracking-widest text-cyber-cyan opacity-70 mb-3">&gt; Son Sonuçlar</h2>
          <div className="flex flex-col gap-2">
            {recentResults.map((r) => {
              const pct = r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0
              const scoreColor = pct >= 70 ? '#00ff88' : pct >= 50 ? '#ffee00' : '#ff003c'
              return (
                <button
                  key={r.id}
                  onClick={() => navigate(`/results/${r.id}`)}
                  className="flex items-center justify-between gap-4 p-3 text-left hover:opacity-90 transition-opacity"
                  style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}
                >
                  <div>
                    <p className="font-terminal text-sm text-cyber-cyan">{r.examTitle}</p>
                    <p className="font-terminal text-xs opacity-40 text-cyber-cyan">{formatDate(r.completedAt)}</p>
                  </div>
                  <span
                    className="font-display text-sm font-black"
                    style={{ color: scoreColor, textShadow: `0 0 8px ${scoreColor}` }}
                  >
                    {pct}%
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
