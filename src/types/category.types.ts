export interface Category {
  id: string
  mode: 'KPSS' | 'GENEL'
  name: string
  color: string
  parentId: string | null
  createdAt: string
}
