import {
  checkForUpdateAsync,
  fetchUpdateAsync,
  reloadAsync,
} from "expo-updates"
import { useEffect } from "react"
import { AppState } from "react-native"

import { useAsyncRequestHandler } from "@/hooks/useAsyncRequestHandler"

const applyUpdate = async () => {
  await fetchUpdateAsync()
  await reloadAsync()
}

export const useAppUpdate = () => {
  const {
    isLoading: isCheckingForUpdate,
    handleAsyncRequest: handleUpdateCheck,
  } = useAsyncRequestHandler({
    request: checkForUpdateAsync,
    isLoadingByDefault: !__DEV__,
  })
  const { isLoading: isUpdating, handleAsyncRequest: handleUpdate } =
    useAsyncRequestHandler({ request: applyUpdate })

  const checkAndApplyUpdates = async () => {
    const update = await handleUpdateCheck()

    if (!update?.isAvailable) {
      return
    }

    await handleUpdate()
  }

  useEffect(() => {
    if (__DEV__) {
      return
    }

    checkAndApplyUpdates()

    const subscription = AppState.addEventListener("change", (appStatus) => {
      if (appStatus !== "active") {
        return
      }

      checkAndApplyUpdates()
    })

    return () => subscription.remove()
  }, [])

  return { isCheckingForUpdate, isUpdating }
}
