import { FirebaseError } from "firebase/app"
import { signInWithCustomToken } from "firebase/auth"
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore"

import { type Council } from "@/api/utils"

import { firebaseAuth, firestore } from "./config"

const withErrorPropagation =
  <T extends (...args: any[]) => Promise<unknown>>(request: T) =>
  async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
    try {
      const data = await request(...args)

      return data as Awaited<ReturnType<T>>
    } catch (error) {
      console.log(error)
      if (error instanceof FirebaseError) {
        throw new Error(error.message)
      }

      if (error instanceof Error) {
        throw new Error(error.message)
      }

      throw new Error(`An unknown error occurred`)
    }
  }

export const QUESTION_SECTIONS = ["interior", "exterior", "driver"] as const

export type QuestionSection = (typeof QUESTION_SECTIONS)[number]

export type  CheckAnswer = {
  label: string
  section: QuestionSection
  value: boolean | "not-applicable"
  details?: string
  isBlocking?: boolean
}

export type OdoReadingUnit = "km" | "miles"

export type OdoReading = {
  unit: OdoReadingUnit
  value: string
}

export type CheckDoc = {
  council: Council
  carId: string
  creationTimestamp: number
  startTimestamp: number
  endTimestamp: number
  driverId: string
  odoReading: OdoReading
  answers: CheckAnswer[]
  faultsCount?: number
  hasUnresolvedFaults?: boolean
  incidentsCount?: number
  hasUnresolvedIncidents?: boolean
}

export type IncidentDoc = {
  description: string
  creationTimestamp: number
  driverId: string
  status: "pending" | "resolved"
}

export const getIncident = withErrorPropagation(async (incidentId: string) => {
  const incidentRef = doc(firestore, "incidents", incidentId)
  const incidentSnapshot = await getDoc(incidentRef)

  if (!incidentSnapshot.exists()) {
    return
  }

  const incident = incidentSnapshot.data() as IncidentDoc

  return incident
})

export const signIn = withErrorPropagation((authToken: string) =>
  signInWithCustomToken(firebaseAuth, authToken),
)

type GetCheckSubmittedTodayProps = {
  carId: string
  uid: string
}

export const getCheckSubmittedToday = withErrorPropagation(
  async ({ carId, uid }: GetCheckSubmittedTodayProps) => {
    const checksRef = collection(firestore, "checks")

    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    const startTimestamp = startOfToday.getTime()

    const endOfToday = new Date(startOfToday)
    endOfToday.setHours(23, 59, 59, 999)
    const endTimestamp = endOfToday.getTime()

    const checksQuery = query(
      checksRef,
      where("carId", "==", carId),
      where("driverId", "==", uid),
      where("creationTimestamp", ">=", startTimestamp),
      where("creationTimestamp", "<=", endTimestamp),
    )

    const checksSnapshot = await getDocs(checksQuery)

    if (checksSnapshot.empty) {
      return
    }

    const [todaySubmittedCheck] = checksSnapshot.docs.map((doc) => {
      const data = doc.data() as CheckDoc

      return {
        ...data,
        id: doc.id,
      }
    })

    return todaySubmittedCheck
  },
)

export const getHighestOdoReading = withErrorPropagation(
  async (carId: string) => {
    const checksRef = collection(firestore, "checks")
    const checksQuery = query(
      checksRef,
      where("carId", "==", carId),
      orderBy("odoReading.value", "desc"),
      limit(1),
    )

    const checksSnapshot = await getDocs(checksQuery)

    if (checksSnapshot.empty) {
      return 0
    }

    const [highestOdoReadingDoc] = checksSnapshot.docs.map(
      (doc) => doc.data() as CheckDoc,
    )

    return Number(highestOdoReadingDoc.odoReading.value)
  },
)
