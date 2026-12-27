import { useEffect, useReducer, useRef, useState } from "react"

import {
  getNotifications,
  type GetNotificationsQuery,
  type Notification,
} from "@/api/utils"

import { useAsyncRequestHandler } from "@/hooks/useAsyncRequestHandler"

import {
  filtersReducer,
  getNotificationsQuery,
} from "./NotificationsList.utils"

import type {
  FiltersAction,
  NotificationsFilters,
} from "./NotificationsList.model"

const filtersInitialState: NotificationsFilters = {
  type: "all",
  startDate: null,
  endDate: null,
  carId: "all",
}

export const useInfiniteNotificationsList = () => {
  const [filters, dispatchFilters] = useReducer<
    NotificationsFilters,
    FiltersAction
  >(filtersReducer, filtersInitialState)
  const [nextCursor, setNextCursor] = useState<number | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const isFirstTimeLoadingRef = useRef(true)
  const latestQueryRef = useRef<GetNotificationsQuery>(null)

  const { isLoading, handleAsyncRequest: handleInitialNotificationsLoad } =
    useAsyncRequestHandler({
      request: getNotifications,
      isLoadingByDefault: true,
    })
  const { handleAsyncRequest: handleNextNotificationsLoad } =
    useAsyncRequestHandler({
      request: getNotifications,
    })

  const loadInitialChunk = async () => {
    const query = getNotificationsQuery(filters)
    latestQueryRef.current = query
    setNextCursor(null)

    const page = await handleInitialNotificationsLoad(query)
    isFirstTimeLoadingRef.current = false

    if (!page || query !== latestQueryRef.current) {
      return
    }

    setNotifications(page.data)
    setNextCursor(page.nextCursor)
  }

  const loadNextNotificationsChunk = async () => {
    if (nextCursor === null) {
      return
    }

    const query = { ...getNotificationsQuery(filters), cursor: nextCursor }
    latestQueryRef.current = query

    const page = await handleNextNotificationsLoad(query)

    if (!page || query !== latestQueryRef.current) {
      return
    }

    setNotifications((prev) => [...prev, ...page.data])
    setNextCursor(page.nextCursor)
  }

  useEffect(() => {
    loadInitialChunk()
  }, [filters])

  return {
    filters,
    dispatchFilters,
    notifications,
    isInitLoading: isLoading,
    isFirstTimeLoading: isFirstTimeLoadingRef.current && isLoading,
    loadNextNotificationsChunk,
  }
}
