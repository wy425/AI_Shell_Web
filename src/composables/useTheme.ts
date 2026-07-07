import { ref, watch } from 'vue'
import { useSettingsStore } from '@/store/settingsStore'

export function useTheme() {
  const settingsStore = useSettingsStore()

  const theme = ref<'light' | 'dark'>(settingsStore.theme)
  const isDark = ref(theme.value === 'dark')

  watch(() => settingsStore.theme, (newTheme) => {
    theme.value = newTheme
    isDark.value = newTheme === 'dark'
    document.documentElement.className = newTheme === 'dark' ? 'dark' : ''
  }, { immediate: true })

  const toggleTheme = () => {
    const newTheme = theme.value === 'light' ? 'dark' : 'light'
    settingsStore.updateSetting('theme', newTheme)
  }

  return {
    theme,
    toggleTheme,
    isDark
  }
}
