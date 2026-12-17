import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit"

import { getCarsOptions, type CarOption } from "@/api/utils"

type SelectedCarState = {
  isLoading: boolean
  selectedCar: CarOption
  carsList: CarOption[]
  error: string
}

const initialState: SelectedCarState = {
  isLoading: true,
  selectedCar: {
    id: "",
    isRental: false,
    council: "PSV",
  },
  carsList: [],
  error: "",
}

export const fetchCars = createAsyncThunk("cars/fetch", getCarsOptions)

const carsSlice = createSlice({
  name: "selectedCar",
  initialState,
  reducers: {
    setSelectedCar: (state, action: PayloadAction<string>) => {
      const car = state.carsList.find((car) => car.id === action.payload)
      state.selectedCar = car || initialState.selectedCar
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCars.pending, (state) => {
      state.isLoading = true
    })
    builder.addCase(fetchCars.fulfilled, (state, action) => {
      state.isLoading = false
      state.carsList = action.payload
      state.error = ""
    })
    builder.addCase(fetchCars.rejected, (state) => {
      state.isLoading = false
      state.carsList = []
      state.error = "Failed to fetch cars details"
      state.selectedCar = initialState.selectedCar
    })
  },
})

export const { setSelectedCar } = carsSlice.actions
export const { reducer: cars } = carsSlice
