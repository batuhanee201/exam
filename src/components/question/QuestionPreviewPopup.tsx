import { useState } from 'react'
import type { Question } from '../../types/question.types'
import { DIFFICULTY_LABELS, DIFFICULTY_COLORS } from '../../lib/utils'
import { Badge } from '../ui/Badge'

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const

interface Props {
  question: Question
  children: React.ReactNode
}

export function QuestionPreviewPopup({ question, children }: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <div
      className="relative"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}

      {visible && (
        <div
          className="absolute right-0 top-full mt-1 z-30 w-80 p-4 flex flex-col gap-3 pointer-events-none"
          style={{ background: '#0a0a1a', border: '1px solid #00f5ff40', boxShadow: '0 0 30px #00f5ff20' }}
        >
          <div className="flex items-start gap-2">
            <Badge className={`font-terminal text-xs ${DIFFICULTY_COLORS[question.difficulty]}`}>
              {DIFFICULTY_LABELS[question.difficulty]}
            </Badge>
            <Badge className="font-terminal text-xs text-cyber-cyan/50 border border-cyber-border">
              {question.type === 'multiple_choice' ? '5 Şıklı' : 'Paragraf'}
            </Badge>
            <Badge className="font-terminal text-xs text-cyber-cyan/50 border border-cyber-border ml-auto">
              {question.points} puan
            </Badge>
          </div>

          <p className="font-terminal text-xs text-cyber-cyan whitespace-pre-wrap">{question.text}</p>

          {question.type === 'multiple_choice' && question.options && (
            <div className="flex flex-col gap-1">
              {OPTION_KEYS.map((key) => (
                <div
                  key={key}
                  className="flex items-center gap-2 font-terminal text-xs px-2 py-1.5"
                  style={
                    key === question.correctOption
                      ? { background: '#00ff8810', color: '#00ff88', border: '1px solid #00ff8830' }
                      : { color: '#00f5ff', opacity: 0.5 }
                  }
                >
                  <span className="font-bold w-4">{key}</span>
                  <span>{question.options![key]}</span>
                  {key === question.correctOption && <span className="ml-auto">✓</span>}
                </div>
              ))}
            </div>
          )}

          {question.type === 'open_ended' && question.sampleAnswer && (
            <div className="font-terminal text-xs opacity-50 text-cyber-cyan p-2" style={{ background: '#050510', border: '1px solid #1e1e42' }}>
              <span className="opacity-70">Örnek: </span>{question.sampleAnswer}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
