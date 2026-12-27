import { useSegments } from "expo-router"
import { useEffect, useState } from "react"

import { getUnreadNotificationsCount } from "@/api/utils"

import { useAsyncRequestHandler } from "@/hooks/useAsyncRequestHandler"

export const useUnreadNotificationsCount = () => {
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0)
  const [currentScreen] = useSegments()
  const { handleAsyncRequest: handleGetUnreadNotificationsCount } =
    useAsyncRequestHandler({
      request: getUnreadNotificationsCount,
    })

  useEffect(() => {
    ;(async () => {
      const response = await handleGetUnreadNotificationsCount()

      if (!response) {
        return
      }

      setUnreadNotificationsCount(response.count)
    })()
  }, [currentScreen, handleGetUnreadNotificationsCount])

  return { unreadNotificationsCount }
}
