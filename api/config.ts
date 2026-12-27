import { firebaseAuth } from "@/firebase/config"

import { type QuestionsCategory } from "./utils"

const baseUrl = process.env.EXPO_PUBLIC_API_URL

type ApiErrorResponse = {
  error: string
}

type ApiDataResponse = {
  message: string
}

type ExecuteApiRequestProps =
  | {
      path:
        | "/cars/options"
        | `/reports-config/${QuestionsCategory}`
        | `/checks/${string}`
        | `/incidents/${string}`
        | `/users/me/notifications?${string}`
        | "/users/me/notifications/unread-count"
      method: "GET"
    }
  | {
      path: "/cars/incidents" | "/checks"
      method: "POST"
      payload: Record<string, unknown>
    }
  | {
      path: `/users/me/notifications/${string}`
      method: "PATCH"
      payload: { viewed: true }
    }

export const executeApiRequest = async <Response = ApiDataResponse>(
  props: ExecuteApiRequestProps,
) => {
  const request = async () => {
    const idToken = await firebaseAuth.currentUser?.getIdToken()

    const response = await fetch(`${baseUrl}${props.path}`, {
      method: props.method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: "payload" in props ? JSON.stringify(props.payload) : undefined,
    })

    const data: Response | ApiErrorResponse = await response.json()

    if (!response.ok) {
      throw new Error((data as ApiErrorResponse).error)
    }

    return data as Response
  }

  const result = await request()

  return result
}
