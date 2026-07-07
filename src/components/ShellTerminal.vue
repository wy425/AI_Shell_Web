<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Send, Loader2, Bot, Terminal, AlertCircle } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import AIShellLogo from '../../AIShell.b6c836c4.svg'
import { useSessionsStore } from '../store/sessionsStore'
import { useSettingsStore } from '../store/settingsStore'
import MessageBubble from './MessageBubble.vue'

const generateAIResponse = (userMessage: string): { thought: string; commands?: Array<{ cmd: string; desc: string }> } => {
  if (userMessage.includes('ECS') || userMessage.includes('实例') || userMessage.includes('查询')) {
    return {
      thought: '好的，我来帮你查询 ECS 实例列表。我会使用命令获取当前区域所有实例的状态信息。',
      commands: [
        { cmd: 'hcloud ECS ListServers --region cn-north-4 --limit 20', desc: '查询华北-北京四区域的所有ECS实例' }
      ]
    }
  }
  if (userMessage.includes('OBS') || userMessage.includes('桶') || userMessage.includes('存储')) {
    return {
      thought: '我来帮你操作 OBS（对象存储服务）。请确认桶名称、存储类别和区域。',
      commands: [
        { cmd: 'hcloud OBS CreateBucket --bucket my-bucket --region cn-north-4', desc: '创建OBS桶' }
      ]
    }
  }
  if (userMessage.includes('VPC') || userMessage.includes('网络')) {
    return {
      thought: '我来帮你查看 VPC 网络配置信息。',
      commands: [
        { cmd: 'hcloud VPC ListVpcs --region cn-north-4', desc: '查询VPC列表' }
      ]
    }
  }
  if (userMessage.includes('告警') || userMessage.includes('CES')) {
    return {
      thought: '我来帮你配置 CES 告警规则。',
      commands: [
        { cmd: 'hcloud CES ListAlarms --region cn-north-4', desc: '查询现有告警规则' }
      ]
    }
  }
  return {
    thought: '我理解你的需求：「' + userMessage.slice(0, 50) + '」。让我分析一下需要执行的操作...',
    commands: [
      { cmd: '# 请补充更多细节，我会生成精确的命令', desc: '等待更多信息' }
    ]
  }
}

interface CliHistoryItem {
  command: string
  output: string
  timestamp: Date
}

type TerminalMode = 'natural' | 'cli'

const sessionsStore = useSessionsStore()
const { sessions, currentSessionId } = storeToRefs(sessionsStore)
const { addMessage, createSession, updateSessionStatus } = sessionsStore

const settingsStore = useSettingsStore()
const { theme } = storeToRefs(settingsStore)

const input = ref('')
const isLoading = ref(false)
const selectedModel = ref('gpt-4o')
const terminalMode = ref<TerminalMode>('natural')
const cliHistory = ref<CliHistoryItem[]>([])
const cliInput = ref('')
const cliHistoryIndex = ref(-1)
const messagesEndRef = ref<HTMLDivElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const cliInputRef = ref<HTMLInputElement | null>(null)
const cliOutputRef = ref<HTMLDivElement | null>(null)

const models = ['gpt-4o', 'gpt-4', 'claude-3-opus', 'claude-3-sonnet']

const currentSession = computed(() =>
  sessions.value.find(s => s.id === currentSessionId.value)
)
const messages = computed(() => currentSession.value?.messages || [])

watch(messages, () => {
  messagesEndRef.value?.scrollIntoView({ behavior: 'smooth' })
}, { flush: 'post' })

watch(input, () => {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = Math.min(textareaRef.value.scrollHeight, 160) + 'px'
  }
}, { flush: 'post' })

watch(cliHistory, () => {
  cliOutputRef.value?.scrollIntoView({ behavior: 'smooth' })
}, { flush: 'post' })

const simulateCommandExecution = (command: string): string => {
  if (command.startsWith('ls')) {
    return `README.md\npackage.json\nsrc/\n  components/\n  store/\n  App.tsx`
  }
  if (command.startsWith('pwd')) {
    return `/home/developer/Desktop/CUIDANAN/AI_Shell_Web`
  }
  if (command.startsWith('echo')) {
    return command.slice(5).trim()
  }
  if (command.startsWith('cat package.json')) {
    return `{
  "name": "trae-project",
  "version": "0.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build"
  }
}`
  }
  if (command.startsWith('hcloud')) {
    const aiResponse = generateAIResponse(command)
    return aiResponse.thought + '\n\n命令执行完成，结果已保存到资源管理器。'
  }
  if (command.startsWith('clear')) {
    cliHistory.value = []
    return ''
  }
  return `Command: ${command}\n\n执行结果:\n[OK] 命令执行成功\nExit code: 0`
}

const handleNaturalSend = async () => {
  if (!input.value.trim()) return
  if (isLoading.value) return

  let sessionId = currentSessionId.value
  if (!sessionId) {
    const newSession = createSession()
    sessionId = newSession.id
  }

  updateSessionStatus(sessionId, 'running')

  const userMessage = input.value
  addMessage(sessionId, {
    role: 'user',
    content: userMessage,
  })

  input.value = ''
  isLoading.value = true

  setTimeout(() => {
    const aiResponse = generateAIResponse(userMessage)
    addMessage(sessionId, {
      role: 'assistant',
      content: aiResponse.thought,
    })
    updateSessionStatus(sessionId, 'completed')
    isLoading.value = false
  }, 1500)
}

const handleCliSend = () => {
  if (!cliInput.value.trim()) return

  const output = simulateCommandExecution(cliInput.value)

  if (cliInput.value !== 'clear') {
    cliHistory.value = [...cliHistory.value, {
      command: cliInput.value,
      output,
      timestamp: new Date()
    }]
  }

  cliInput.value = ''
  cliHistoryIndex.value = -1
}

const handleCliKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    handleCliSend()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (cliHistory.value.length > 0) {
      const newIndex = cliHistoryIndex.value < cliHistory.value.length - 1 ? cliHistoryIndex.value + 1 : cliHistoryIndex.value
      cliHistoryIndex.value = newIndex
      cliInput.value = cliHistory.value[cliHistory.value.length - 1 - newIndex]?.command || ''
    }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (cliHistoryIndex.value > 0) {
      const newIndex = cliHistoryIndex.value - 1
      cliHistoryIndex.value = newIndex
      cliInput.value = cliHistory.value[cliHistory.value.length - 1 - newIndex]?.command || ''
    } else if (cliHistoryIndex.value === 0) {
      cliHistoryIndex.value = -1
      cliInput.value = ''
    }
  }
}

const handleNaturalKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleNaturalSend()
  }
}

const suggestions = [
  { icon: '🖥️', text: '查询ECS实例' },
  { icon: '🪣', text: '创建OBS桶' },
  { icon: '🌐', text: '查看VPC配置' },
  { icon: '🔔', text: '配置告警' },
]

const handleModeChange = (mode: TerminalMode) => {
  terminalMode.value = mode
  if (mode === 'cli') {
    setTimeout(() => cliInputRef.value?.focus(), 100)
  }
}
</script>

<template>
  <div class="h-full flex flex-col bg-white dark:bg-[#0d1117]">
    <div class="flex-shrink-0 flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-[#334155] bg-gray-50 dark:bg-[#161b22]">
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-1.5">
          <button
            :class="`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${terminalMode === 'natural' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-800 dark:bg-[#334155] dark:text-gray-400 dark:hover:text-gray-300'}`"
            title="AI对话模式"
            @click="handleModeChange('natural')"
          >
            <Bot class="w-3.5 h-3.5" />
            AI对话
          </button>

          <button
            :class="`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${terminalMode === 'cli' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-800 dark:bg-[#334155] dark:text-gray-400 dark:hover:text-gray-300'}`"
            title="命令行模式"
            @click="handleModeChange('cli')"
          >
            <Terminal class="w-3.5 h-3.5" />
            命令行
          </button>
        </div>
      </div>

      <div v-if="terminalMode === 'natural'" class="flex items-center gap-3">
        <div class="relative">
          <select
            v-model="selectedModel"
            class="appearance-none bg-gray-200 dark:bg-[#334155] text-xs text-gray-700 dark:text-gray-300 px-3 py-1.5 pr-8 rounded-lg border border-transparent hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option v-for="model in models" :key="model" :value="model">
              {{ model }}
            </option>
          </select>
          <div class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg class="w-4 h-4 text-gray-500 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <template v-if="terminalMode === 'natural'">
      <div class="flex-1 overflow-y-auto p-6">
        <div class="max-w-[820px] mx-auto">
          <div v-if="messages.length === 0" class="text-center py-16">
            <div class="w-16 h-16 mx-auto mb-6">
              <img :src="AIShellLogo" alt="AI Shell" class="w-full h-full" />
            </div>
            <h2 class="text-xl font-bold text-gray-800 dark:text-gray-200 mb-3">
              你好，我是 AI Shell
            </h2>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
              用自然语言描述你想做的事，我会帮你生成命令并执行。
              支持资源查询、创建、运维等全流程操作。
            </p>

            <div class="flex flex-wrap gap-3 justify-center">
              <button
                v-for="(s, idx) in suggestions"
                :key="idx"
                class="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-[#1e293b] dark:hover:bg-[#2d3748] border border-gray-200 dark:border-[#334155] rounded-lg text-sm text-gray-700 dark:text-gray-300 transition-all hover:border-blue-500 hover:-translate-y-0.5"
                @click="input = s.text"
              >
                <span>{{ s.icon }}</span>
                <span>{{ s.text }}</span>
              </button>
            </div>
          </div>

          <MessageBubble
            v-for="msg in messages"
            :key="msg.id"
            :message="msg"
          />

          <div v-if="isLoading" class="flex items-center gap-3 mb-6">
            <div class="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Bot class="w-4 h-4 text-purple-400" />
            </div>
            <div class="flex gap-1">
              <span class="w-2 h-2 rounded-full bg-gray-600 dark:bg-gray-400 animate-bounce" :style="{ animationDelay: '0ms' }" />
              <span class="w-2 h-2 rounded-full bg-gray-600 dark:bg-gray-400 animate-bounce" :style="{ animationDelay: '150ms' }" />
              <span class="w-2 h-2 rounded-full bg-gray-600 dark:bg-gray-400 animate-bounce" :style="{ animationDelay: '300ms' }" />
            </div>
          </div>

          <div ref="messagesEndRef" />
        </div>
      </div>

      <div class="border-t border-gray-200 dark:border-[#334155] p-4">
        <div class="max-w-[820px] mx-auto">
          <div :class="`bg-gray-100 dark:bg-[#1e293b] border rounded-lg overflow-hidden transition-all ${input.length > 0 ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-200 dark:border-[#334155]'}`">
            <textarea
              ref="textareaRef"
              v-model="input"
              placeholder="用自然语言描述你的需求，例如：查询所有运行中的ECS实例..."
              class="w-full min-h-[44px] max-h-[160px] p-4 bg-transparent text-sm text-gray-800 dark:text-gray-200 resize-none outline-none placeholder:text-gray-500 dark:placeholder:text-gray-500"
              rows="1"
              @keydown="handleNaturalKeyDown"
            />

            <div class="flex items-center justify-between px-3 py-2 border-t border-gray-200 dark:border-[#334155]">
              <div class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
                <span>Enter 发送</span>
                <span class="text-gray-600 dark:text-gray-600">|</span>
                <span>Shift+Enter 换行</span>
              </div>

              <button
                :disabled="isLoading || !input.trim()"
                :class="`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${input.trim() ? 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105' : 'bg-gray-300 text-gray-500 dark:bg-gray-600 dark:text-gray-400 cursor-not-allowed'}`"
                @click="handleNaturalSend"
              >
                <Loader2 v-if="isLoading" class="w-5 h-5 animate-spin" />
                <Send v-else class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
            <AlertCircle class="w-3.5 h-3.5 flex-shrink-0 text-amber-500" />
            <span class="flex-1">
              当前 AI Shell 提供的是免费临时环境，环境不操作时长达到 1 小时会释放，释放后数据会同步清理
            </span>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="flex-1 overflow-y-auto p-4 font-mono text-sm">
        <div class="text-gray-500 dark:text-gray-500 mb-4">
          <div class="text-gray-600 dark:text-gray-400">AI Shell CLI v1.0.0</div>
          <div class="text-gray-600 dark:text-gray-400">Type 'help' for available commands.</div>
          <div class="text-gray-600 dark:text-gray-600 mt-1">-----------------------------------</div>
        </div>

        <div v-for="(item, index) in cliHistory" :key="index" class="mb-4">
          <div class="flex items-center gap-2">
            <span class="text-green-400">developer@ai-shell</span>
            <span class="text-gray-500 dark:text-gray-500">:</span>
            <span class="text-blue-400">~/AI_Shell_Web</span>
            <span class="text-gray-500 dark:text-gray-500">$</span>
            <span class="text-gray-800 dark:text-gray-200">{{ item.command }}</span>
          </div>
          <div v-if="item.output" class="ml-4 mt-1 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
            {{ item.output }}
          </div>
        </div>

        <div ref="cliOutputRef" />
      </div>

      <div class="border-t border-gray-200 dark:border-[#334155] px-4 py-3 bg-gray-50 dark:bg-[#161b22]">
        <div class="flex items-center gap-2 font-mono text-sm">
          <span class="text-green-400">developer@ai-shell</span>
          <span class="text-gray-500 dark:text-gray-500">:</span>
          <span class="text-blue-400">~/AI_Shell_Web</span>
          <span class="text-gray-500 dark:text-gray-500">$</span>
          <input
            ref="cliInputRef"
            v-model="cliInput"
            type="text"
            placeholder="输入命令..."
            class="flex-1 bg-transparent text-gray-800 dark:text-gray-200 outline-none placeholder:text-gray-500 dark:placeholder:text-gray-500"
            autofocus
            @keydown="handleCliKeyDown"
          />
        </div>
      </div>
    </template>
  </div>
</template>
