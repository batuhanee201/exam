import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useResultStore } from '../store/resultStore'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { PageLoader } from '../components/ui/Skeleton'
import { formatDate } from '../lib/utils'
import type { ExamResult } from '../types/result.types'

export function HistoryPage() {
  const navigate = useNavigate()
  const results = useResultStore((s) => s.results)
  const loading = useResultStore((s) => s.loading)
  const deleteResult = useResultStore((s) => s.deleteResult)

  const [confirmDelete, setConfirmDelete] = useState<ExamResult | null>(null)
  const [deleting, setDeleting] = useState(false)

  const sorted = [...results].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  )

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await deleteResult(confirmDelete.id)
      setConfirmDelete(null)
    } catch {
      // toast shown in store
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
          &gt;_ GEÇMİŞ SONUÇLAR
        </h1>
        {sorted.length > 0 && (
          <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{sorted.length} sonuç</p>
        )}
      </div>

      {loading ? (
        <PageLoader />
      ) : sorted.length === 0 ? (
        <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
          <p className="text-4xl mb-3 opacity-60">◈</p>
          <p>Henüz test çözülmedi</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((r) => {
            const pct = r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0
            const scoreColor = pct >= 70 ? '#00ff88' : pct >= 50 ? '#ffee00' : '#ff003c'
            return (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 p-4"
                style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-terminal text-sm text-cyber-cyan truncate">{r.examTitle}</p>
                  <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{formatDate(r.completedAt)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <p
                    className="font-display text-lg font-black"
                    style={{ color: scoreColor, textShadow: `0 0 8px ${scoreColor}` }}
                  >
                    {pct}%
                  </p>
                  <Button size="sm" variant="outline" onClick={() => navigate(`/results/${r.id}`)}>
                    Detay
                  </Button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(r)}
                    className="w-8 h-8 flex items-center justify-center font-terminal text-sm transition-colors"
                    style={{ color: '#1e1e42' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#ff003c' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#1e1e42' }}
                    title="Sil"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={!!confirmDelete}
        onClose={() => { if (!deleting) setConfirmDelete(null) }}
        title="Sonucu Sil"
      >
        {confirmDelete && (
          <div className="flex flex-col gap-4">
            <p className="font-terminal text-sm text-cyber-cyan opacity-70">
              <span className="text-cyber-cyan opacity-100">"{confirmDelete.examTitle}"</span> sınavına ait bu sonucu silmek istediğinize emin misiniz?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmDelete(null)} disabled={deleting}>İptal</Button>
              <Button variant="danger" onClick={() => void handleDelete()} disabled={deleting}>
                {deleting ? 'Siliniyor...' : 'Sil'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
