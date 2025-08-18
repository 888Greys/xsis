import { useState, useEffect, useRef } from 'react'

interface SwipeHandlers {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
}

interface SwipeConfig {
  threshold?: number
  preventDefaultTouchmoveEvent?: boolean
  trackMouse?: boolean
  trackTouch?: boolean
  delta?: number
  rotationAngle?: number
}

interface TouchData {
  startX: number
  startY: number
  endX: number
  endY: number
  startTime: number
}

export const useSwipeGesture = (
  handlers: SwipeHandlers,
  config: SwipeConfig = {}
) => {
  const {
    threshold = 50,
    preventDefaultTouchmoveEvent = false,
    trackMouse = false,
    trackTouch = true,
    delta = 10,
  } = config

  const [touchData, setTouchData] = useState<TouchData | null>(null)
  const elementRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const handleTouchStart = (e: TouchEvent) => {
      if (!trackTouch) return
      
      const touch = e.touches[0]
      setTouchData({
        startX: touch.clientX,
        startY: touch.clientY,
        endX: touch.clientX,
        endY: touch.clientY,
        startTime: Date.now(),
      })
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (!trackTouch || !touchData) return
      
      if (preventDefaultTouchmoveEvent) {
        e.preventDefault()
      }
      
      const touch = e.touches[0]
      setTouchData({
        ...touchData,
        endX: touch.clientX,
        endY: touch.clientY,
      })
    }

    const handleTouchEnd = () => {
      if (!trackTouch || !touchData) return
      
      const deltaX = touchData.endX - touchData.startX
      const deltaY = touchData.endY - touchData.startY
      const absX = Math.abs(deltaX)
      const absY = Math.abs(deltaY)
      const timeDiff = Date.now() - touchData.startTime

      // Only trigger if the swipe was fast enough (less than 300ms) and long enough
      if (timeDiff < 300) {
        if (absX > absY && absX > threshold) {
          if (deltaX > 0 && handlers.onSwipeRight) {
            handlers.onSwipeRight()
          } else if (deltaX < 0 && handlers.onSwipeLeft) {
            handlers.onSwipeLeft()
          }
        } else if (absY > absX && absY > threshold) {
          if (deltaY > 0 && handlers.onSwipeDown) {
            handlers.onSwipeDown()
          } else if (deltaY < 0 && handlers.onSwipeUp) {
            handlers.onSwipeUp()
          }
        }
      }
      
      setTouchData(null)
    }

    // Mouse events for desktop testing
    const handleMouseDown = (e: MouseEvent) => {
      if (!trackMouse) return
      
      setTouchData({
        startX: e.clientX,
        startY: e.clientY,
        endX: e.clientX,
        endY: e.clientY,
        startTime: Date.now(),
      })
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!trackMouse || !touchData) return
      
      setTouchData({
        ...touchData,
        endX: e.clientX,
        endY: e.clientY,
      })
    }

    const handleMouseUp = () => {
      if (!trackMouse || !touchData) return
      
      const deltaX = touchData.endX - touchData.startX
      const deltaY = touchData.endY - touchData.startY
      const absX = Math.abs(deltaX)
      const absY = Math.abs(deltaY)

      if (absX > absY && absX > threshold) {
        if (deltaX > 0 && handlers.onSwipeRight) {
          handlers.onSwipeRight()
        } else if (deltaX < 0 && handlers.onSwipeLeft) {
          handlers.onSwipeLeft()
        }
      } else if (absY > absX && absY > threshold) {
        if (deltaY > 0 && handlers.onSwipeDown) {
          handlers.onSwipeDown()
        } else if (deltaY < 0 && handlers.onSwipeUp) {
          handlers.onSwipeUp()
        }
      }
      
      setTouchData(null)
    }

    // Add event listeners
    if (trackTouch) {
      element.addEventListener('touchstart', handleTouchStart, { passive: true })
      element.addEventListener('touchmove', handleTouchMove, { passive: !preventDefaultTouchmoveEvent })
      element.addEventListener('touchend', handleTouchEnd, { passive: true })
    }
    
    if (trackMouse) {
      element.addEventListener('mousedown', handleMouseDown)
      element.addEventListener('mousemove', handleMouseMove)
      element.addEventListener('mouseup', handleMouseUp)
      element.addEventListener('mouseleave', handleMouseUp)
    }

    // Cleanup
    return () => {
      if (trackTouch) {
        element.removeEventListener('touchstart', handleTouchStart)
        element.removeEventListener('touchmove', handleTouchMove)
        element.removeEventListener('touchend', handleTouchEnd)
      }
      
      if (trackMouse) {
        element.removeEventListener('mousedown', handleMouseDown)
        element.removeEventListener('mousemove', handleMouseMove)
        element.removeEventListener('mouseup', handleMouseUp)
        element.removeEventListener('mouseleave', handleMouseUp)
      }
    }
  }, [
    handlers,
    threshold,
    preventDefaultTouchmoveEvent,
    trackMouse,
    trackTouch,
    touchData,
  ])

  return elementRef
}
