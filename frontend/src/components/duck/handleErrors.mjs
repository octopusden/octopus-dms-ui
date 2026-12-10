// Server errors carry the reason in the JSON body ({code, message}); show it instead of a bare status line.
const serverMessage = (body) => {
    try {
        return JSON.parse(body).message || ''
    } catch (e) {
        return ''
    }
}

const handleErrors = (operation) => (response) => {
    if (response.ok) {
        return Promise.resolve(response)
    }
    console.error(response)
    return response.text()
        .catch(() => '')
        .then((body) => {
            const message = serverMessage(body)
            const status = [response.status, response.statusText].filter(Boolean).join(':')
            throw new Error(`"${operation}" failed with error code ${status}${message ? `: ${message}` : ''}`)
        })
}

export default handleErrors
