import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Question } from '../../types/question.types'
import { useQuestionStore } from '../../store/questionStore'
import { useCategoryStore } from '../../store/categoryStore'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { DIFFICULTY_LABELS, DIFFICULTY_COLORS } from '../../lib/utils'
import { getCategoryColor } from '../../lib/categoryColors'

interface Props {
  question: Question
}

export function QuestionCard({ question }: Props) {
  const navigate = useNavigate()
  const deleteQuestion = useQuestionStore((s) => s.deleteQuestion)
  const duplicateQuestion = useQuestionStore((s) => s.duplicateQuestion)
  const storeCategories = useCategoryStore((s) => s.categories)
  const catEntry = storeCategories.find((c) => c.name === question.category)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [duplicating, setDuplicating] = useState(false)

  const handleDuplicate = async () => {
    setDuplicating(true)
    try { await duplicateQuestion(question.id) }
    catch { /* toast shown in store */ }
    finally { setDuplicating(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteQuestion(question.id)
      setConfirmDelete(false)
    } catch {
      // toast already shown in store
    } finally {
      setDeleting(false)
    }
  }

  const catColor = catEntry ? getCategoryColor(catEntry.color) : null

  return (
    <>
      <div
        className="p-4 flex flex-col gap-3 transition-all"
        style={{ background: '#050510', border: '1px solid #1e1e42' }}
      >
        {/* Top: text + badges */}
        <p className="font-terminal text-sm text-cyber-cyan line-clamp-3 whitespace-pre-wrap">{question.text}</p>
        <div className="flex flex-wrap gap-1">
          <Badge className={`font-terminal text-xs ${DIFFICULTY_COLORS[question.difficulty]}`}>
            {DIFFICULTY_LABELS[question.difficulty]}
          </Badge>
          <Badge className="font-terminal text-xs text-cyber-cyan/50 border border-cyber-border bg-cyber-surface">
            {question.type === 'multiple_choice' ? '5 Şıklı' : 'Paragraf'}
          </Badge>
          {question.category && catColor && (
            <span
              className="font-terminal text-xs px-2 py-0.5"
              style={{ color: catColor.hex, border: `1px solid ${catColor.hex}40`, background: `${catColor.hex}10` }}
            >
              {question.category}
            </span>
          )}
          <span className="font-terminal text-xs text-cyber-cyan opacity-40 px-1 self-center">{question.points} puan</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 flex-wrap">
          <Button variant="ghost" size="sm" onClick={handleDuplicate} disabled={duplicating} title="Kopyala">
            {duplicating ? '...' : '⧉ Kopyala'}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/questions/${question.id}/edit`)}>
            Düzenle
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            Sil
          </Button>
        </div>
      </div>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="SORUYU SİL">
        <p className="font-terminal text-sm text-cyber-cyan opacity-70 mb-4">Bu soruyu silmek istediğinize emin misiniz?</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmDelete(false)} disabled={deleting}>İptal</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Siliniyor...' : 'Sil'}
          </Button>
        </div>
      </Modal>
    </>
  )
}
