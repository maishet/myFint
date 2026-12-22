// El navegador no tiene llavero: la sesión y las preferencias van a `localStorage`, como hace Supabase en web.
export const getItemAsync = async (key) => localStorage.getItem(key)
export const setItemAsync = async (key, value) => localStorage.setItem(key, value)
export const deleteItemAsync = async (key) => localStorage.removeItem(key)
