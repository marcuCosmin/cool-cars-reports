import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit"

import { getCheckSubmittedToday } from "@/api/utils"

type SubmittedCheckState = {
  isLoading: boolean
  id: string
  error: string
  latestRequestId: string
}

const initialState: SubmittedCheckState = {
  isLoading: false,
  id: "",
  error: "",
  latestRequestId: "",
}

export const fetchCheckSubmittedToday = createAsyncThunk(
  "submittedCheck/fetch",
  getCheckSubmittedToday
)

const submittedCheckSlice = createSlice({
  name: "submittedCheck",
  initialState,
  reducers: {
    setSubmittedCheckId: (state, action: PayloadAction<string>) => {
      state.id = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCheckSubmittedToday.pending, (state, action) => {
      state.isLoading = true
      state.latestRequestId = action.meta.requestId
    })
    builder.addCase(fetchCheckSubmittedToday.fulfilled, (state, action) => {
      if (action.meta.requestId !== state.latestRequestId) {
        return
      }

      state.isLoading = false
      state.error = ""
      state.id = action.payload.checkId ?? ""
    })
    builder.addCase(fetchCheckSubmittedToday.rejected, (state, action) => {
      if (action.meta.requestId !== state.latestRequestId) {
        return
      }

      state.isLoading = false
      state.error = "Failed to execute the daily check verification"
      state.id = ""
    })
  },
})

export const { setSubmittedCheckId } = submittedCheckSlice.actions
export const { reducer: submittedCheck } = submittedCheckSlice
