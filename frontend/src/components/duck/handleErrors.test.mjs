import test from 'node:test'
import assert from 'node:assert/strict'
import handleErrors from './handleErrors.mjs'

// Stub instead of fetch's Response: the Gradle build runs Node 16, which has no global Response.
const response = (status, statusText, body) => ({
    ok: status >= 200 && status < 300,
    status,
    statusText,
    text: () => Promise.resolve(body),
})

// handleErrors logs the failed response; keep test output clean. Node 16 has no t.mock.
const rejectsQuietly = async (call, expected) => {
    const consoleError = console.error
    console.error = () => {}
    try {
        await assert.rejects(call, expected)
    } finally {
        console.error = consoleError
    }
}

test('error shows the message from the server response', async () => {
    const body = JSON.stringify({code: 'DMS-40023', message: "Version '1.0' is published. The version must first be unpublished"})
    await rejectsQuietly(() => handleErrors('Delete artifact')(response(400, 'Bad Request', body)), {
        message: `"Delete artifact" failed with error code 400:Bad Request: Version '1.0' is published. The version must first be unpublished`,
    })
})

test('error without a JSON message keeps the status line only', async () => {
    await rejectsQuietly(() => handleErrors('Delete artifact')(response(502, 'Bad Gateway', '<html>gateway</html>')), {
        message: '"Delete artifact" failed with error code 502:Bad Gateway',
    })
})

test('HTTP/2 error with empty status text has no double colon', async () => {
    await rejectsQuietly(() => handleErrors('Delete artifact')(response(400, '', JSON.stringify({message: 'boom'}))), {
        message: '"Delete artifact" failed with error code 400: boom',
    })
})

test('successful response passes through', async () => {
    const ok = response(200, 'OK', '{}')
    assert.equal(await handleErrors('Get')(ok), ok)
})
