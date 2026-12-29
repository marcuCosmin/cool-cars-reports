import {
  type CheckAnswer,
  type OdoReading,
  type QuestionSection,
} from "@/firebase/utils"

import { executeApiRequest } from "./config"

export type Council = "PSV" | "Cornwall"

export type CarOption = {
  id: string
  council: Council
  isRental: boolean
}

export const getCarsOptions = () =>
  executeApiRequest<CarOption[]>({
    path: "/cars/options",
    method: "GET",
  })

export type QuestionsCategory =
  | "psv-questions"
  | "non-psv-questions"
  | "rental-questions"

export type Question = {
  label: string
  section: QuestionSection
  showNotApplicable?: boolean
  isBlocking?: boolean
}

type QuestionDoc = {
  questions: Question[]
}

export const getQuestions = (category: QuestionsCategory) =>
  executeApiRequest<QuestionDoc>({
    path: `/reports-config/${category}`,
    method: "GET",
  })

export type CheckFault = {
  question: string
  status: "pending" | "resolved"
}

export type FullCheck = {
  creationTimestamp: number
  odoReading: OdoReading
  answers: CheckAnswer[]
  faults: CheckFault[]
}

export const getCheck = (checkId: string) =>
  executeApiRequest<FullCheck>({
    path: `/checks/${checkId}`,
    method: "GET",
  })

type GetCheckSubmittedTodayResponse = {
  checkId: string | null
}

export const getCheckSubmittedToday = (carId: string) =>
  executeApiRequest<GetCheckSubmittedTodayResponse>({
    path: `/checks/mine/today?carId=${encodeURIComponent(carId)}`,
    method: "GET",
  })

type GetLatestOdoReadingResponse = {
  odoReading: OdoReading | null
}

export const getLatestOdoReading = (carId: string) =>
  executeApiRequest<GetLatestOdoReadingResponse>({
    path: `/checks/latest-odo?carId=${encodeURIComponent(carId)}`,
    method: "GET",
  })

type PostCheckAnswersPayload = {
  answers: CheckAnswer[]
  odoReading: OdoReading
  carId: string
  startTimestamp: number
  endTimestamp: number
}
export type PostCheckAnswersResponse = {
  checkId: string
}
export const postCheckAnswers = (payload: PostCheckAnswersPayload) =>
  executeApiRequest<PostCheckAnswersResponse>({
    path: "/checks",
    method: "POST",
    payload,
  })

type PostIncidentPayload = {
  description: string
  carId: string
  checkId: string
}

export const postIncident = (payload: PostIncidentPayload) =>
  executeApiRequest({
    path: "/cars/incidents",
    method: "POST",
    payload,
  })

export type IncidentDoc = {
  description: string
  creationTimestamp: number
  status: "pending" | "resolved"
}

export const getIncident = (incidentId: string) =>
  executeApiRequest<IncidentDoc>({
    path: `/incidents/${incidentId}`,
    method: "GET",
  })

export type Notification = {
  id: string
  creationTimestamp: number
  viewed: boolean
  carId: string
  bulkCount?: number
  type: "check" | "fault" | "fault-resolved" | "incident" | "incident-resolved"
  reference: {
    id: string
    path: "check" | "incident"
  }
}

export type GetNotificationsQuery = {
  carId?: string
  type?: Notification["type"][]
  from?: number
  to?: number
  cursor?: number
}

type GetNotificationsResponse = {
  data: Notification[]
  nextCursor: number | null
}

export const getNotifications = (query: GetNotificationsQuery) => {
  const searchParams = new URLSearchParams(
    Object.entries(query).flatMap(([param, value]) =>
      [value]
        .flat()
        .filter((paramValue) => paramValue !== undefined)
        .map((paramValue) => [param, String(paramValue)]),
    ),
  )

  return executeApiRequest<GetNotificationsResponse>({
    path: `/users/me/notifications?${searchParams.toString()}`,
    method: "GET",
  })
}

type GetUnreadNotificationsCountResponse = {
  count: number
}

export const getUnreadNotificationsCount = () =>
  executeApiRequest<GetUnreadNotificationsCountResponse>({
    path: "/users/me/notifications/unread-count",
    method: "GET",
  })

export const markNotificationAsViewed = (notificationId: string) =>
  executeApiRequest({
    path: `/users/me/notifications/${notificationId}`,
    method: "PATCH",
    payload: { viewed: true },
  })
