import { defineStore } from 'pinia'
import { ref } from 'vue'

interface CommandSuggestion {
  command: string
  description: string
  confidence: number
}

export const useShellStore = defineStore('shell', () => {
  const commandHistory = ref<string[]>([])
  const currentCommand = ref<string>('')
  const isExecuting = ref<boolean>(false)
  const commandSuggestions = ref<CommandSuggestion[]>([])

  function addCommand(command: string) {
    commandHistory.value = [...commandHistory.value, command].slice(-100)
  }

  function setCurrentCommand(command: string) {
    currentCommand.value = command
  }

  function setIsExecuting(executing: boolean) {
    isExecuting.value = executing
  }

  function setCommandSuggestions(suggestions: CommandSuggestion[]) {
    commandSuggestions.value = suggestions
  }

  function clearSuggestions() {
    commandSuggestions.value = []
  }

  return {
    commandHistory,
    currentCommand,
    isExecuting,
    commandSuggestions,
    addCommand,
    setCurrentCommand,
    setIsExecuting,
    setCommandSuggestions,
    clearSuggestions,
  }
})
