<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { BookOpen, Loader2, ExternalLink, Tag, Search, X, ArrowLeft, Server, Network, Database, Container, Code, Zap, Lightbulb } from 'lucide-vue-next'
import type { Practice } from '../types/practice'
import BestPracticesDetail from './BestPracticesDetail.vue'

const props = defineProps<{
  onCardClick?: () => void
  onPracticeSelect?: (practice: Practice) => void
}>()

const practices = ref<Practice[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const searchTerm = ref('')
const selectedPractice = ref<Practice | null>(null)
const detailLoading = ref(false)

const fetchPractices = async () => {
  try {
    loading.value = true
    const response = await fetch('/api/hands-on/cases?limit=20')
    if (!response.ok) {
      throw new Error('Failed to fetch data')
    }
    const json = await response.json()
    const items = json.items || []
    const extractedPractices: Practice[] = items.map((item: any) => ({
      id: item.id,
      title: item.title || item.case_name || '',
      description: item.summary || '',
      imageUrl: item.cover_image || '',
      tags: item.tags || [],
      author: '华为云开发者',
      createdAt: new Date().toLocaleDateString('zh-CN'),
      difficulty: 'beginner' as const,
      duration: '30分钟',
      url: `https://devstation.connect.huaweicloud.com/hands-on/cases/${item.id}`,
      caseName: item.case_name || '',
      prerequisites: [],
      steps: [],
      objectives: [],
    }))
    practices.value = extractedPractices
    error.value = null
  } catch (err) {
    console.error('Error fetching practices:', err)
    error.value = '无法获取最佳实践数据'
    practices.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPractices()
})

const fetchPracticeDetail = async (practice: Practice) => {
  try {
    detailLoading.value = true
    const response = await fetch(`/api/hands-on/cases/${practice.id}`)
    if (!response.ok) {
      throw new Error('Failed to fetch detail')
    }
    const detail = await response.json()
    selectedPractice.value = {
      ...practice,
      operationHtml: detail.operation_html || '',
      title: detail.title || practice.title,
      description: detail.summary || practice.description,
      tags: detail.tags || practice.tags,
    }
  } catch (err) {
    console.error('Error fetching practice detail:', err)
    selectedPractice.value = practice
  } finally {
    detailLoading.value = false
  }
}

const handleCardClick = (practice: Practice) => {
  fetchPracticeDetail(practice)
  props.onCardClick?.()
}

const handlePracticeSelect = async (practice: Practice) => {
  try {
    detailLoading.value = true
    const response = await fetch(`/api/hands-on/cases/${practice.id}`)
    if (!response.ok) {
      throw new Error('Failed to fetch detail')
    }
    const detail = await response.json()
    const practiceWithHtml: Practice = {
      ...practice,
      operationHtml: detail.operation_html || '',
      title: detail.title || practice.title,
      description: detail.summary || practice.description,
      tags: detail.tags || practice.tags,
    }
    props.onPracticeSelect?.(practiceWithHtml)
  } catch (err) {
    console.error('Error fetching practice detail:', err)
    props.onPracticeSelect?.(practice)
  } finally {
    detailLoading.value = false
  }
}

const handleBack = () => {
  selectedPractice.value = null
}

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return 'bg-green-500/20 text-green-600 dark:bg-green-500/20 dark:text-green-400'
    case 'intermediate':
      return 'bg-yellow-500/20 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400'
    case 'advanced':
      return 'bg-red-500/20 text-red-600 dark:bg-red-500/20 dark:text-red-400'
    default:
      return 'bg-gray-500/20 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400'
  }
}

const getDifficultyText = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return '入门'
    case 'intermediate':
      return '进阶'
    case 'advanced':
      return '高级'
    default:
      return difficulty
  }
}

const getPracticeIcon = (practice: Practice) => {
  const title = practice.title.toLowerCase()
  const tags = practice.tags.map(t => t.toLowerCase())

  if (title.includes('ecs') || tags.includes('ecs') || title.includes('云服务器')) {
    return { icon: Server, color: 'text-orange-500 dark:text-orange-400' }
  }
  if (title.includes('vpc') || tags.includes('vpc') || title.includes('网络')) {
    return { icon: Network, color: 'text-cyan-500 dark:text-cyan-400' }
  }
  if (title.includes('obs') || tags.includes('obs') || title.includes('存储')) {
    return { icon: Database, color: 'text-blue-500 dark:text-blue-400' }
  }
  if (title.includes('docker') || title.includes('kubernetes') || tags.includes('docker') || tags.includes('kubernetes') || title.includes('容器')) {
    return { icon: Container, color: 'text-cyan-500 dark:text-cyan-400' }
  }
  if (title.includes('terraform') || tags.includes('iac') || title.includes('自动化')) {
    return { icon: Code, color: 'text-purple-500 dark:text-purple-400' }
  }
  if (title.includes('serverless') || title.includes('函数')) {
    return { icon: Zap, color: 'text-yellow-500 dark:text-yellow-400' }
  }
  return { icon: Lightbulb, color: 'text-green-500 dark:text-green-400' }
}

const filteredPractices = computed(() => {
  return practices.value.filter(practice => {
    if (!searchTerm.value) return true
    const term = searchTerm.value.toLowerCase()
    return (
      practice.title.toLowerCase().includes(term) ||
      practice.description.toLowerCase().includes(term) ||
      practice.tags.some(tag => tag.toLowerCase().includes(term))
    )
  })
})

const handleCardInteraction = (practice: Practice) => {
  if (props.onPracticeSelect) {
    handlePracticeSelect(practice)
  } else {
    handleCardClick(practice)
  }
}
</script>

<template>
  <!-- 加载中 -->
  <div
    v-if="loading"
    class="h-full flex items-center justify-center bg-white dark:bg-[#0f172a]"
  >
    <div class="flex flex-col items-center gap-3">
      <Loader2 class="w-8 h-8 text-blue-500 animate-spin" />
      <span class="text-sm text-gray-600 dark:text-gray-400">加载最佳实践中...</span>
    </div>
  </div>

  <!-- 详情视图 -->
  <div
    v-else-if="!props.onPracticeSelect && selectedPractice"
    class="h-full flex flex-col bg-white dark:bg-[#0f172a] overflow-hidden"
  >
    <div class="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-[#334155] flex items-center justify-between">
      <button
        class="flex items-center gap-1 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
        @click="handleBack"
      >
        <ArrowLeft class="w-4 h-4" />
        <span class="text-xs">返回列表</span>
      </button>
      <div class="flex items-center gap-2">
        <BookOpen class="w-5 h-5 text-blue-500" />
        <span class="text-sm font-medium text-gray-800 dark:text-gray-200">实践详情</span>
      </div>
      <div class="w-16" />
    </div>

    <div v-if="detailLoading" class="flex-1 flex items-center justify-center">
      <div class="flex flex-col items-center gap-3">
        <Loader2 class="w-8 h-8 text-blue-500 animate-spin" />
        <span class="text-sm text-gray-600 dark:text-gray-400">加载实践详情中...</span>
      </div>
    </div>
    <div v-else class="flex-1 overflow-y-auto">
      <BestPracticesDetail :practice="selectedPractice" :on-close="handleBack" />
    </div>
  </div>

  <!-- 列表视图 -->
  <div
    v-else
    class="h-full flex flex-col bg-white dark:bg-[#0f172a] overflow-hidden"
  >
    <div class="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-[#334155]">
      <div class="flex items-center gap-2 mb-3">
        <BookOpen class="w-5 h-5 text-blue-500" />
        <span class="text-sm font-medium text-gray-800 dark:text-gray-200">最佳实践</span>
      </div>

      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-500" />
        <input
          type="text"
          v-model="searchTerm"
          placeholder="搜索实践..."
          class="w-full pl-9 pr-8 py-2 bg-gray-50 dark:bg-[#1e293b] border border-gray-300 dark:border-[#334155] rounded-lg text-sm text-gray-800 dark:text-gray-200 placeholder:text-gray-500 dark:placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
        />
        <button
          v-if="searchTerm"
          class="absolute right-3 top-1/2 -translate-y-1/2"
          @click="searchTerm = ''"
        >
          <X class="w-4 h-4 text-gray-500 dark:text-gray-500" />
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto p-4">
      <div class="space-y-3">
        <div
          v-for="practice in filteredPractices"
          :key="practice.id"
          class="bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg p-4 hover:border-blue-500/50 hover:bg-gray-100 dark:hover:bg-[#253342] transition-all cursor-pointer group"
          @click="handleCardInteraction(practice)"
        >
          <h3 class="text-sm font-semibold text-gray-800 dark:text-gray-100 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors mb-2">
            {{ practice.title }}
          </h3>
          <p class="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
            {{ practice.description }}
          </p>
          <div v-if="practice.tags.length > 0" class="flex flex-wrap gap-1.5">
            <span
              v-for="(tag, idx) in practice.tags"
              :key="idx"
              class="flex items-center gap-1 px-2.5 py-1 bg-gray-200/80 dark:bg-[#334155]/80 text-gray-700 dark:text-gray-300 text-xs rounded-md"
            >
              <Tag class="w-2 h-2" />
              {{ tag }}
            </span>
          </div>
        </div>
      </div>

      <div
        v-if="filteredPractices.length === 0"
        class="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-500"
      >
        <Search class="w-8 h-8 mb-3 opacity-50" />
        <span class="text-sm">未找到匹配的实践</span>
      </div>
    </div>
  </div>
</template>
