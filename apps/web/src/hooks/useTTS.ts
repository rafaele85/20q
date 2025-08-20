import { useEffect, useRef } from 'react'

/**
 * Simple hook to handle TTS audio playback
 * Converts base64 audio data to playable audio and plays it automatically
 */
export const useTTS = () => {
  const currentAudioRef = useRef<HTMLAudioElement | null>(null)

  const playTTSAudio = async (audioData: string): Promise<void> => {
    try {
      // Stop any currently playing audio
      if (currentAudioRef.current) {
        currentAudioRef.current.pause()
        currentAudioRef.current = null
      }

      // Create audio element from base64 data
      const audioBlob = new Blob([
        new Uint8Array(
          atob(audioData)
            .split('')
            .map(char => char.charCodeAt(0)),
        ),
      ], { type: 'audio/mp3' })

      const audioUrl = URL.createObjectURL(audioBlob)
      const audio = new Audio(audioUrl)

      currentAudioRef.current = audio

      // Play audio
      await audio.play()

      // Clean up when audio ends
      audio.addEventListener('ended', () => {
        URL.revokeObjectURL(audioUrl)
        currentAudioRef.current = null
      })

    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('TTS audio playback failed:', error)
      throw error
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause()
        URL.revokeObjectURL(currentAudioRef.current.src)
      }
    }
  }, [])

  return { playTTSAudio }
}