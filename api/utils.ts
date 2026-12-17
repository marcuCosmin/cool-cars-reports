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
    path: "/cars/checks",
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
