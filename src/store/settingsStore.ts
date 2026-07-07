import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

interface SettingsStore {
  showSessions: boolean
  showShell: boolean
  showEditor: boolean
  showExplorer: boolean
  showExtendsHub: boolean
  showBestPractices: boolean
  showSkillCenter: boolean
  showMCP: boolean
  showPlugins: boolean
  showChannel: boolean
  theme: 'dark' | 'light'
  font: string
  fontSize: number
  currentModel: string
  availableModels: Array<{ id: string; name: string; provider: string }>
}

// 从 localStorage 恢复持久化字段
const loadPersistedSettings = () => {
  try {
    const saved = localStorage.getItem('ai-shell-settings')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch {
    // ignore
  }
  return {}
}

const persisted = loadPersistedSettings()

export const useSettingsStore = defineStore('settings', () => {
  const showSessions = ref(true)
  const showShell = ref(true)
  const showEditor = ref(true)
  const showExplorer = ref(true)
  const showExtendsHub = ref(true)
  const showBestPractices = ref(false)
  const showSkillCenter = ref(true)
  const showMCP = ref(true)
  const showPlugins = ref(true)
  const showChannel = ref(true)
  const theme = ref<'dark' | 'light'>(persisted.theme || 'dark')
  const font = ref(persisted.font || 'JetBrains Mono')
  const fontSize = ref(persisted.fontSize || 14)
  const currentModel = ref(persisted.currentModel || 'gpt-4o')
  const availableModels = ref([
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
    { id: 'gpt-4', name: 'GPT-4', provider: 'OpenAI' },
    { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'Anthropic' },
    { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', provider: 'Anthropic' },
    { id: 'llama-3-70b', name: 'Llama 3 70B', provider: 'Meta' },
  ])

  // 持久化关键字段到 localStorage
  watch([theme, font, fontSize, currentModel], () => {
    localStorage.setItem('ai-shell-settings', JSON.stringify({
      theme: theme.value,
      font: font.value,
      fontSize: fontSize.value,
      currentModel: currentModel.value,
    }))
  }, { deep: true })

  function updateSetting(key: keyof SettingsStore, value: any) {
    const refMap: Record<string, any> = {
      showSessions, showShell, showEditor, showExplorer, showExtendsHub,
      showBestPractices, showSkillCenter, showMCP, showPlugins, showChannel,
      theme, font, fontSize, currentModel, availableModels,
    }
    if (refMap[key]) {
      refMap[key].value = value
    }
  }

  function toggleComponent(component: 'showSessions' | 'showShell' | 'showEditor' | 'showExplorer' | 'showExtendsHub' | 'showBestPractices' | 'showSkillCenter' | 'showMCP' | 'showPlugins' | 'showChannel') {
    const refMap: Record<string, any> = {
      showSessions, showShell, showEditor, showExplorer, showExtendsHub,
      showBestPractices, showSkillCenter, showMCP, showPlugins, showChannel,
    }
    const allKeys = Object.keys(refMap)
    const hasOtherComponents = allKeys.some((c) => c !== component && refMap[c].value)

    if (!hasOtherComponents && refMap[component].value) {
      return
    }

    refMap[component].value = !refMap[component].value
  }

  function switchModel(modelId: string) {
    currentModel.value = modelId
  }

  return {
    showSessions,
    showShell,
    showEditor,
    showExplorer,
    showExtendsHub,
    showBestPractices,
    showSkillCenter,
    showMCP,
    showPlugins,
    showChannel,
    theme,
    font,
    fontSize,
    currentModel,
    availableModels,
    updateSetting,
    toggleComponent,
    switchModel,
  }
})
