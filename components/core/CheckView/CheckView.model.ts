import { type CheckFault } from "@/api/utils"
import { type CheckAnswer } from "@/firebase/utils"

export type AnswerWithFault = CheckAnswer & {
  fault?: Pick<CheckFault, "status">
}
