import { useState } from 'react'
import { useCategoryStore } from '../store/categoryStore'
import { useQuestionStore } from '../store/questionStore'
import { useModeStore } from '../store/modeStore'
import { Breadcrumb } from '../components/ui/Breadcrumb'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { PageLoader } from '../components/ui/Skeleton'
import { getCategoryColor, COLOR_KEYS } from '../lib/categoryColors'
import type { Category } from '../types/category.types'


interface FormState { name: string; color: string; parentId: string }

export function CategoriesPage() {
  const { categories, loading, addCategory, updateCategory, deleteCategory } = useCategoryStore()
  const allQuestions = useQuestionStore((s) => s.questions)
  const mode = useModeStore((s) => s.mode!)

  const [modal, setModal] = useState<{ open: boolean; editing?: Category }>({ open: false })
  const [form, setForm] = useState<FormState>({ name: '', color: 'indigo', parentId: '' })
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)

  const questionCount = (catName: string) =>
    allQuestions.filter((q) => q.category === catName).length

  const topLevel = categories.filter((c) => !c.parentId)
  const children = (parentId: string) => categories.filter((c) => c.parentId === parentId)

  const openAdd = (defaultParentId = '') => {
    setForm({ name: '', color: 'indigo', parentId: defaultParentId })
    setModal({ open: true })
  }

  const openEdit = (cat: Category) => {
    setForm({ name: cat.name, color: cat.color, parentId: cat.parentId ?? '' })
    setModal({ open: true, editing: cat })
  }

  const closeModal = () => { if (!saving) setModal({ open: false }) }

  const handleSave = async () => {
    const name = form.name.trim()
    if (!name) return
    setSaving(true)
    try {
      const payload = { mode, name, color: form.color, parentId: form.parentId || null }
      if (modal.editing) await updateCategory(modal.editing.id, payload)
      else await addCategory(payload)
      setModal({ open: false })
    } catch { /* toast shown in store */ }
    finally { setSaving(false) }
  }

  const handleDelete = async (cat: Category) => {
    setDeleting(true)
    try {
      await deleteCategory(cat.id)
      setConfirmDelete(null)
    } catch { /* toast shown in store */ }
    finally { setDeleting(false) }
  }

  const parentOptions = categories.filter(
    (c) => !c.parentId && c.id !== modal.editing?.id
  )

  const renderActions = (cat: Category) => (
    <div className="flex gap-1 shrink-0">
      <button
        type="button"
        onClick={() => openEdit(cat)}
        className="w-7 h-7 flex items-center justify-center font-terminal text-sm transition-all opacity-40 hover:opacity-100"
        style={{ color: '#00f5ff' }}
        title="Düzenle"
      >✎</button>
      <button
        type="button"
        onClick={() => setConfirmDelete(cat)}
        className="w-7 h-7 flex items-center justify-center font-terminal text-sm transition-all opacity-40 hover:opacity-100"
        style={{ color: '#ff003c' }}
        title="Sil"
      >✕</button>
    </div>
  )

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Breadcrumb crumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: 'Kategoriler' }]} />
          <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
            &gt;_ KATEGORİLER
          </h1>
          <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{categories.length} kategori</p>
        </div>
        <Button onClick={() => openAdd()}>+ Yeni Kategori</Button>
      </div>

      {loading ? (
        <PageLoader />
      ) : categories.length === 0 ? (
        <div className="text-center py-20 font-terminal text-cyber-cyan opacity-40">
          <p className="text-5xl mb-4 opacity-60">⬡</p>
          <p>Henüz kategori yok</p>
          <p className="text-xs mt-1 mb-5">Sorularınızı gruplamak için ilk kategorinizi oluşturun</p>
          <Button onClick={() => openAdd()}>+ Yeni Kategori</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {topLevel.map((parent) => {
            const cp = getCategoryColor(parent.color)
            const subs = children(parent.id)
            const totalCount = questionCount(parent.name) +
              subs.reduce((s, c) => s + questionCount(c.name), 0)

            return (
              <div
                key={parent.id}
                className="overflow-hidden"
                style={{ background: '#0a0a1a', border: '1px solid #1e1e42', borderLeft: `4px solid ${cp.hex}` }}
              >
                <div className="px-4 py-3 flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cp.hex }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-terminal text-sm text-cyber-cyan">{parent.name}</p>
                    <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">
                      {subs.length > 0
                        ? `${subs.length} alt kategori · ${totalCount} soru`
                        : totalCount > 0 ? `${totalCount} soru` : 'Henüz soru yok'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAdd(parent.id)}
                    className="font-terminal text-xs px-2 py-1 transition-opacity opacity-50 hover:opacity-100"
                    style={{ color: '#00f5ff' }}
                    title="Alt kategori ekle"
                  >
                    + Alt
                  </button>
                  {renderActions(parent)}
                </div>

                {subs.length > 0 && (
                  <div style={{ borderTop: '1px solid #1e1e42' }}>
                    {subs.map((child, i) => {
                      const cc = getCategoryColor(child.color)
                      return (
                        <div
                          key={child.id}
                          className="flex items-center gap-3 px-4 py-2.5"
                          style={{
                            background: '#050510',
                            borderBottom: i < subs.length - 1 ? '1px solid #1e1e42' : undefined,
                          }}
                        >
                          <span className="font-terminal text-xs ml-3 shrink-0 opacity-30" style={{ color: '#00f5ff' }}>└</span>
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cc.hex }} />
                          <div className="flex-1 min-w-0">
                            <span className="font-terminal text-xs text-cyber-cyan">{child.name}</span>
                            <span className="font-terminal text-xs opacity-30 text-cyber-cyan ml-2">{questionCount(child.name)} soru</span>
                          </div>
                          {renderActions(child)}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

          {categories.filter((c) => c.parentId && !categories.find(p => p.id === c.parentId)).map((orphan) => {
            const c = getCategoryColor(orphan.color)
            return (
              <div
                key={orphan.id}
                className="overflow-hidden"
                style={{ background: '#0a0a1a', border: '1px solid #1e1e42', borderLeft: `4px solid ${c.hex}` }}
              >
                <div className="px-4 py-3 flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.hex }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-terminal text-sm text-cyber-cyan">{orphan.name}</p>
                    <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{questionCount(orphan.name)} soru</p>
                  </div>
                  {renderActions(orphan)}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal open={modal.open} onClose={closeModal} title={modal.editing ? 'KATEGORİ DÜZENLE' : 'YENİ KATEGORİ'}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-70">Kategori Adı</label>
            <input
              autoFocus
              className="w-full bg-cyber-surface border border-cyber-border px-3 py-2 text-sm text-cyber-cyan font-terminal placeholder:opacity-30 focus:outline-none focus:border-cyber-cyan transition-colors"
              placeholder="ör. Coğrafya, Göller..."
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && void handleSave()}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-70">
              Üst Kategori <span className="opacity-40">(opsiyonel)</span>
            </label>
            <select
              className="w-full bg-cyber-surface border border-cyber-border px-3 py-2 text-sm text-cyber-cyan font-terminal focus:outline-none focus:border-cyber-cyan transition-colors cursor-pointer"
              value={form.parentId}
              onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value }))}
            >
              <option value="" className="bg-cyber-surface">Bağımsız kategori</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id} className="bg-cyber-surface">{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-70">Renk</label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_KEYS.map((key) => {
                const c = getCategoryColor(key)
                const selected = form.color === key
                return (
                  <button
                    key={key}
                    type="button"
                    title={getCategoryColor(key).label}
                    onClick={() => setForm((f) => ({ ...f, color: key }))}
                    className="w-7 h-7 rounded-full transition-all"
                    style={{
                      background: c.hex,
                      boxShadow: selected ? `0 0 12px ${c.hex}` : undefined,
                      transform: selected ? 'scale(1.2)' : undefined,
                      outline: selected ? `2px solid ${c.hex}` : undefined,
                      outlineOffset: '2px',
                    }}
                  />
                )
              })}
            </div>
            <p className="font-terminal text-xs opacity-40" style={{ color: getCategoryColor(form.color).hex }}>
              {getCategoryColor(form.color).label}
            </p>
          </div>

          {form.name.trim() && (
            <div className="flex items-center gap-2 p-3" style={{ background: '#050510', border: '1px solid #1e1e42' }}>
              {form.parentId && (
                <>
                  <span className="font-terminal text-xs opacity-40 text-cyber-cyan">
                    {categories.find(c => c.id === form.parentId)?.name}
                  </span>
                  <span className="opacity-30 text-cyber-cyan text-xs">›</span>
                </>
              )}
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: getCategoryColor(form.color).hex }}
              />
              <span className="font-terminal text-xs px-2 py-0.5" style={{ color: getCategoryColor(form.color).hex, border: `1px solid ${getCategoryColor(form.color).hex}40`, background: `${getCategoryColor(form.color).hex}10` }}>
                {form.name.trim()}
              </span>
              <span className="font-terminal text-xs opacity-30 text-cyber-cyan ml-1">— önizleme</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={closeModal}>İptal</Button>
            <Button onClick={() => void handleSave()} disabled={saving || !form.name.trim()}>
              {saving ? 'Kaydediliyor...' : modal.editing ? 'Güncelle' : 'Oluştur'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => { if (!deleting) setConfirmDelete(null) }} title="KATEGORİYİ SİL">
        {confirmDelete && (
          <div className="flex flex-col gap-4">
            <p className="font-terminal text-sm text-cyber-cyan opacity-70">
              <span className="opacity-100">"{confirmDelete.name}"</span> kategorisini silmek istediğinize emin misiniz?
            </p>
            {children(confirmDelete.id).length > 0 && (
              <div className="p-3 font-terminal text-xs" style={{ background: '#ffee0010', border: '1px solid #ffee0040', color: '#ffee00' }}>
                Bu kategorinin <strong>{children(confirmDelete.id).length} alt kategorisi</strong> var, onlar bağımsız hale gelecek.
              </div>
            )}
            {questionCount(confirmDelete.name) > 0 && (
              <div className="p-3 font-terminal text-xs" style={{ background: '#ffee0010', border: '1px solid #ffee0040', color: '#ffee00' }}>
                <strong>{questionCount(confirmDelete.name)} soru</strong> bu kategoride, sorular silinmez.
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmDelete(null)} disabled={deleting}>İptal</Button>
              <Button variant="danger" disabled={deleting} onClick={() => void handleDelete(confirmDelete)}>
                {deleting ? 'Siliniyor...' : 'Sil'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
