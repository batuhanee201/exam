import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useExamStore } from '../store/examStore'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { PageLoader } from '../components/ui/Skeleton'
import { formatDate } from '../lib/utils'

export function ExamListPage() {
  const navigate = useNavigate()
  const { exams, deleteExam, loading } = useExamStore()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await deleteExam(deleteId)
      setDeleteId(null)
    } catch {
      // toast shown in store
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
            &gt;_ TESTLER
          </h1>
          <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{exams.length} test</p>
        </div>
        <Button onClick={() => navigate('/exams/new')}>+ Yeni Test</Button>
      </div>

      {loading ? (
        <PageLoader />
      ) : exams.length === 0 ? (
        <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
          <p className="text-4xl mb-3 opacity-60">⬡</p>
          <p>Henüz test oluşturulmadı</p>
          <p className="text-xs mt-1">Yeni Test butonuna tıklayarak başlayın</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {exams.map((exam) => {
            const isPublished = exam.status === 'published'
            return (
              <div
                key={exam.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4"
                style={{
                  background: '#0a0a1a',
                  border: `1px solid ${isPublished ? '#00f5ff30' : '#1e1e42'}`,
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-terminal text-sm text-cyber-cyan">{exam.title}</h3>
                    <span
                      className="shrink-0 font-terminal text-xs px-2 py-0.5 border"
                      style={
                        isPublished
                          ? { color: '#00ff88', borderColor: '#00ff8840', background: '#00ff8810' }
                          : { color: '#1e1e42', borderColor: '#1e1e42', background: '#0a0a1a', opacity: 0.6 }
                      }
                    >
                      {isPublished ? 'Yayında' : 'Taslak'}
                    </span>
                  </div>
                  <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">
                    {exam.questionIds.length} soru
                    {exam.timeLimitMin ? ` · ${exam.timeLimitMin} dk` : ''}
                    {' · '}
                    {formatDate(exam.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {isPublished && (
                    <Button size="sm" onClick={() => navigate(`/exams/${exam.id}/solve`)}>
                      Çöz
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => navigate(`/exams/${exam.id}/edit`)}>
                    Düzenle
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteId(exam.id)}>
                    Sil
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Testi Sil">
        <p className="font-terminal text-sm text-cyber-cyan opacity-70 mb-4">Bu testi silmek istediğinize emin misiniz?</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteId(null)} disabled={deleting}>İptal</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Siliniyor...' : 'Sil'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
