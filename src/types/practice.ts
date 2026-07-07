export interface Practice {
  id: string
  title: string
  description: string
  imageUrl: string
  tags: string[]
  author: string
  createdAt: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  duration: string
  url: string
  prerequisites: string[]
  steps: Array<{ title: string; description: string }>
  objectives: string[]
  caseName: string
  operationHtml?: string
}
