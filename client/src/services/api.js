async function request(path, options) {
  let response
  try {
    response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } })
  } catch {
    throw new Error('We couldn’t reach Coy. Check your connection and try again.')
  }
  let data
  try { data = await response.json() } catch { data = {} }
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
  return data
}

export const getFeed = () => request('/feed')
export const getMatches = () => request('/matches')
export const sendSwipe = (profileId, action) => request('/swipe', { method: 'POST', body: JSON.stringify({ profileId, action }) })
