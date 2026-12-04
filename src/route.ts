import { useSyncExternalStore } from 'react'

/*
  Найпростіший маршрутизатор: сайт один, а Privacy Policy живе за адресою #privacy.
  Решта адрес (#home, #contact, #booking…) — якорі лендінгу.
*/
export type Route = 'landing' | 'privacy'

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}
const read = (): Route => (window.location.hash === '#privacy' ? 'privacy' : 'landing')

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, read, () => 'landing')
}
