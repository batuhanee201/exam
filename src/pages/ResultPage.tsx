import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useResultStore } from '../store/resultStore'
import { useQuestionStore } from '../store/questionStore'
import { Button } from '../components/ui/Button'
import { formatDate } from '../lib/utils'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { Breadcrumb } from '../components/ui/Breadcrumb'
import confetti from 'canvas-confetti'

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const

export function ResultPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const getResult = useResultStore((s) => s.getById)
  const getByExamId = useResultStore((s) => s.getByExamId)
  const getQuestion = useQuestionStore((s) => s.getById)

  const result = id ? getResult(id) : undefined

  if (!result) {
    return (
      <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
        <p>Sonuç bulunamadı.</p>
        <button className="mt-2 hover:opacity-100 transition-opacity" style={{ color: '#00f5ff' }} onClick={() => navigate('/history')}>
          Geçmişe dön
        </button>
      </div>
    )
  }

  const pct = result.maxScore > 0 ? Math.round((result.totalScore / result.maxScore) * 100) : 0

  useEffect(() => {
    if (pct >= 70) {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
    }
  }, [pct])

  const correctCount = result.answers.filter((a) => a.isCorrect).length
  const wrongCount = result.answers.filter((a) => a.isCorrect === false).length
  const emptyCount = result.answers.filter(
    (a) => !a.selectedOption && (!a.textAnswer || a.textAnswer.trim() === '')
  ).length

  const scoreColor = pct >= 70 ? '#00ff88' : pct >= 50 ? '#ffee00' : '#ff003c'

  const chartData = [
    { name: 'Doğru', value: correctCount, color: '#00ff88' },
    { name: 'Yanlış', value: wrongCount, color: '#ff003c' },
    { name: 'Boş', value: emptyCount, color: '#1e1e42' },
  ].filter((d) => d.value > 0)

  const allAttempts = getByExamId(result.examId)
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
  const trendData = allAttempts.map((r, i) => ({
    name: `#${i + 1}`,
    puan: r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0,
    isCurrent: r.id === result.id,
  }))

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Breadcrumb crumbs={[
        { label: 'Ana Sayfa', to: '/' },
        { label: 'Geçmiş', to: '/history' },
        { label: result.examTitle },
      ]} />

      {/* Summary card */}
      <div
        className="p-6 text-center relative"
        style={{ background: '#0a0a1a', border: `1px solid ${scoreColor}40`, boxShadow: `0 0 30px ${scoreColor}10` }}
      >
        <div className="absolute top-3 left-3 w-4 h-4 border-t border-l" style={{ borderColor: scoreColor }} />
        <div className="absolute top-3 right-3 w-4 h-4 border-t border-r" style={{ borderColor: scoreColor }} />
        <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l" style={{ borderColor: scoreColor }} />
        <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r" style={{ borderColor: scoreColor }} />

        <h1 className="font-display text-base font-black tracking-widest text-cyber-cyan">{result.examTitle}</h1>
        <p className="font-terminal text-xs opacity-40 text-cyber-cyan">{formatDate(result.completedAt)}</p>

        <div
          className="mt-6 font-display text-6xl font-black"
          style={{ color: scoreColor, textShadow: `0 0 30px ${scoreColor}` }}
        >
          {pct}%
        </div>
        <p className="font-terminal text-sm opacity-50 text-cyber-cyan mt-1">
          {result.totalScore} / {result.maxScore} puan
        </p>

        <div className="grid grid-cols-3 gap-4 mt-6">
          {[
            { label: 'Doğru', value: correctCount, color: '#00ff88' },
            { label: 'Yanlış', value: wrongCount, color: '#ff003c' },
            { label: 'Boş', value: emptyCount, color: '#1e1e42' },
          ].map((s) => (
            <div key={s.label} className="py-3" style={{ border: `1px solid ${s.color}30`, background: `${s.color}08` }}>
              <p className="font-display text-2xl font-black" style={{ color: s.color, textShadow: `0 0 8px ${s.color}` }}>{s.value}</p>
              <p className="font-terminal text-xs opacity-60 mt-0.5" style={{ color: s.color }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pie chart */}
      {chartData.length > 0 && (
        <div className="p-4" style={{ height: 220, background: '#0a0a1a', border: '1px solid #1e1e42' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} dataKey="value" cx="50%" cy="50%" outerRadius={70}
                label={({ name, value }) => `${name}: ${value}`}>
                {chartData.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#0a0a1a', border: '1px solid #1e1e42', color: '#00f5ff', fontFamily: 'Share Tech Mono' }} />
              <Legend wrapperStyle={{ color: '#00f5ff', fontFamily: 'Share Tech Mono', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Trend chart */}
      {trendData.length >= 2 && (
        <div className="p-4" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
          <h2 className="font-terminal text-xs text-cyber-cyan opacity-60 mb-3 tracking-wider">
            &gt; Deneme Trendi ({trendData.length} deneme, ort.&nbsp;
            {Math.round(trendData.reduce((s, d) => s + d.puan, 0) / trendData.length)}%)
          </h2>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e42" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#00f5ff88', fontFamily: 'Share Tech Mono' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#00f5ff88', fontFamily: 'Share Tech Mono' }} unit="%" />
                <Tooltip
                  formatter={(v) => `${v}%`}
                  contentStyle={{ background: '#0a0a1a', border: '1px solid #1e1e42', color: '#00f5ff', fontFamily: 'Share Tech Mono' }}
                />
                <Line
                  type="monotone"
                  dataKey="puan"
                  stroke="#00f5ff"
                  strokeWidth={2}
                  dot={(props) => {
                    const isCurrent = trendData[props.index]?.isCurrent
                    return <circle key={props.key} cx={props.cx} cy={props.cy} r={isCurrent ? 6 : 4}
                      fill={isCurrent ? '#00f5ff' : '#00f5ff40'} stroke="#050510" strokeWidth={2} />
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Question details */}
      <div className="flex flex-col gap-3">
        <h2 className="font-terminal text-xs text-cyber-cyan opacity-60 tracking-wider">&gt; Soru Detayları</h2>
        {result.answers.map((answer, idx) => {
          const question = getQuestion(answer.questionId)
          if (!question) return null
          const isCorrect = answer.isCorrect
          const isEmpty = !answer.selectedOption && (!answer.textAnswer || answer.textAnswer.trim() === '')
          const borderColor = isCorrect ? '#00ff88' : isEmpty ? '#1e1e42' : '#ff003c'
          const numColor = isCorrect ? '#00ff88' : isEmpty ? '#1e1e42' : '#ff003c'

          return (
            <div
              key={answer.questionId}
              className="p-4"
              style={{ background: '#0a0a1a', border: `1px solid ${borderColor}40` }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="w-7 h-7 flex items-center justify-center text-xs font-bold font-terminal shrink-0"
                  style={{ background: `${numColor}20`, color: numColor, border: `1px solid ${numColor}60` }}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-terminal text-sm text-cyber-cyan whitespace-pre-wrap">{question.text}</p>

                  {question.type === 'multiple_choice' && question.options && (
                    <div className="mt-2 flex flex-col gap-1">
                      {OPTION_KEYS.map((key) => {
                        const isCorrectOpt = key === question.correctOption
                        const isSelected = key === answer.selectedOption
                        if (!isCorrectOpt && !isSelected) return null
                        return (
                          <div
                            key={key}
                            className="font-terminal text-xs px-3 py-1.5 flex items-center gap-2"
                            style={
                              isCorrectOpt
                                ? { background: '#00ff8810', color: '#00ff88', border: '1px solid #00ff8830' }
                                : { background: '#ff003c10', color: '#ff003c', border: '1px solid #ff003c30' }
                            }
                          >
                            <span className="font-bold">{key}</span>
                            <span>{question.options![key]}</span>
                            {isCorrectOpt && <span className="ml-auto">✓ Doğru cevap</span>}
                            {isSelected && !isCorrectOpt && <span className="ml-auto">✗ Seçilen</span>}
                          </div>
                        )
                      })}
                      {isEmpty && (
                        <p className="font-terminal text-xs opacity-30 text-cyber-cyan italic">Boş bırakıldı</p>
                      )}
                    </div>
                  )}

                  {question.type === 'open_ended' && (
                    <div className="mt-2">
                      {answer.textAnswer ? (
                        <div className="font-terminal text-xs p-3 text-cyber-cyan opacity-70" style={{ background: '#050510', border: '1px solid #1e1e42' }}>
                          {answer.textAnswer}
                        </div>
                      ) : (
                        <p className="font-terminal text-xs opacity-30 text-cyber-cyan italic">Boş bırakıldı</p>
                      )}
                    </div>
                  )}
                </div>
                <span className="font-terminal text-xs opacity-40 text-cyber-cyan shrink-0">
                  {answer.earnedPoints}/{question.points}p
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex gap-3 pb-4">
        <Button onClick={() => navigate(`/exams/${result.examId}/solve`)}>Tekrar Çöz</Button>
        <Button variant="outline" onClick={() => navigate('/')}>Anasayfa</Button>
      </div>
    </div>
  )
}
