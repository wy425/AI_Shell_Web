import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const generateAIResponse = (userMessage: string): string => {
  if (userMessage.includes('安装技能')) {
    const skillName = userMessage.replace('安装技能：', '').trim()
    return `正在安装技能「${skillName}」...\n\n1. 检查技能依赖\n2. 下载技能包\n3. 安装技能组件\n4. 配置技能参数\n\n✅ 技能「${skillName}」安装完成！`
  }
  if (userMessage.includes('卸载技能')) {
    const skillName = userMessage.replace('卸载技能：', '').trim()
    return `正在卸载技能「${skillName}」...\n\n1. 停止技能服务\n2. 清理技能文件\n3. 移除技能配置\n\n✅ 技能「${skillName}」卸载完成！`
  }
  if (userMessage.includes('实验')) {
    const practiceName = userMessage.replace('开始实验：', '').trim()
    return `正在启动实验「${practiceName}」...\n\n我将为您生成实验所需的命令和步骤，请按照提示执行。\n\n📋 实验准备中...\n\n1. 检查环境配置\n2. 初始化实验资源\n3. 生成执行命令\n\n✅ 实验「${practiceName}」已准备就绪！`
  }
  if (userMessage.includes('ECS') || userMessage.includes('实例') || userMessage.includes('查询')) {
    return '好的，我来帮你查询 ECS 实例列表。我会使用命令获取当前区域所有实例的状态信息。'
  }
  if (userMessage.includes('OBS') || userMessage.includes('桶') || userMessage.includes('存储')) {
    return '我来帮你操作 OBS（对象存储服务）。请确认桶名称、存储类别和区域。'
  }
  if (userMessage.includes('VPC') || userMessage.includes('网络')) {
    return '我来帮你查看 VPC 网络配置信息。'
  }
  if (userMessage.includes('告警') || userMessage.includes('CES')) {
    return '我来帮你配置 CES 告警规则。'
  }
  return '我理解你的需求：「' + userMessage.slice(0, 50) + '」。让我分析一下需要执行的操作...'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  images?: string[]
  files?: Array<{ name: string; size: string; type: string }>
}

export interface Session {
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
  messages: ChatMessage[]
  model: string
  summary?: string
  status: 'idle' | 'running' | 'completed'
}

const generateId = () => Math.random().toString(36).substring(2, 15)

const generateTitleFromMessage = (content: string): string => {
  const title = content.trim().slice(0, 30)
  return title.length < content.trim().length ? title + '...' : title
}

export const useSessionsStore = defineStore('sessions', () => {
  const sessions = ref<Session[]>([])
  const currentSessionId = ref<string | null>(null)

  const currentSession = computed(() =>
    sessions.value.find(s => s.id === currentSessionId.value)
  )

  function createSession(name?: string, model: string = 'gpt-4o'): Session {
    const newSession: Session = {
      id: generateId(),
      name: name || '新会话',
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
      model,
      status: 'idle',
    }
    sessions.value = [...sessions.value, newSession]
    currentSessionId.value = newSession.id
    return newSession
  }

  function switchSession(id: string) {
    currentSessionId.value = id
  }

  function deleteSession(id: string) {
    sessions.value = sessions.value.filter((s) => s.id !== id)
    if (currentSessionId.value === id) {
      currentSessionId.value = sessions.value.find(s => s.id !== id)?.id || null
    }
  }

  function updateSession(id: string, updates: Partial<Session>) {
    sessions.value = sessions.value.map((s) =>
      s.id === id ? { ...s, ...updates, updatedAt: new Date() } : s
    )
  }

  function updateSessionStatus(id: string, status: Session['status']) {
    sessions.value = sessions.value.map((s) =>
      s.id === id ? { ...s, status, updatedAt: new Date() } : s
    )
  }

  function addMessage(sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) {
    const newMessage: ChatMessage = {
      ...message,
      id: generateId(),
      timestamp: new Date(),
    }

    const session = sessions.value.find(s => s.id === sessionId)

    if (session && session.messages.length === 0 && message.role === 'user') {
      const autoTitle = generateTitleFromMessage(message.content)
      sessions.value = sessions.value.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              name: autoTitle,
              messages: [...s.messages, newMessage],
              updatedAt: new Date()
            }
          : s
      )
    } else {
      sessions.value = sessions.value.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              messages: [...s.messages, newMessage],
              updatedAt: new Date()
            }
          : s
      )
    }
  }

  function updateSessionTitle(sessionId: string, title: string) {
    sessions.value = sessions.value.map((s) =>
      s.id === sessionId ? { ...s, name: title, updatedAt: new Date() } : s
    )
  }

  function autoGenerateTitle(sessionId: string) {
    const session = sessions.value.find(s => s.id === sessionId)
    if (session && session.messages.length > 0) {
      const firstUserMessage = session.messages.find(m => m.role === 'user')
      if (firstUserMessage) {
        const title = generateTitleFromMessage(firstUserMessage.content)
        updateSessionTitle(sessionId, title)
      }
    }
  }

  function sendMessageAndReply(content: string) {
    let sessionId = currentSessionId.value
    if (!sessionId) {
      const newSession = createSession()
      sessionId = newSession.id
    }

    updateSessionStatus(sessionId, 'running')

    addMessage(sessionId, {
      role: 'user',
      content,
    })

    setTimeout(() => {
      const aiResponse = generateAIResponse(content)
      addMessage(sessionId, {
        role: 'assistant',
        content: aiResponse,
      })
      updateSessionStatus(sessionId, 'completed')
    }, 1000)
  }

  return {
    sessions,
    currentSessionId,
    currentSession,
    createSession,
    switchSession,
    deleteSession,
    updateSession,
    updateSessionStatus,
    addMessage,
    updateSessionTitle,
    autoGenerateTitle,
    sendMessageAndReply,
  }
})
