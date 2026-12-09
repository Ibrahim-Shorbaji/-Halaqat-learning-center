import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

/** const toast = useToast(); toast('Roll saved') */
export const useToast = () => useContext(ToastContext)
