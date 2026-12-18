import { type CheckFault } from "@/api/utils"
import { type CheckAnswer } from "@/firebase/utils"

import type { AnswerWithFault } from "./CheckView.model"

type MapAnswersToFaultsProps = {
  answers: CheckAnswer[]
  faults: CheckFault[]
}

export const mapAnswersToFaults = ({
  answers,
  faults,
}: MapAnswersToFaultsProps): AnswerWithFault[] =>
  answers.map((answer) => {
    const { label } = answer

    const fault = faults.find(({ question }) => question === label)

    if (!fault) {
      return answer
    }

    return {
      ...answer,
      fault: {
        status: fault.status,
      },
    }
  })
