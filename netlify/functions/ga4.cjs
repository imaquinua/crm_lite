// Netlify Function: GA4 proxy
// Requires env vars: GA4_CLIENT_EMAIL, GA4_PRIVATE_KEY
// Usage: POST with JSON { propertyId, startDate, endDate }

const { BetaAnalyticsDataClient } = require('@google-analytics/data');

exports.handler = async function(event) {
  try {
    if (event.httpMethod !== 'POST') {
      return { statusCode: 405, body: 'Method Not Allowed' }
    }
    const body = JSON.parse(event.body || '{}')
    const { propertyId, startDate, endDate, eventName } = body
    if (!propertyId || !startDate || !endDate) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Faltan params: propertyId, startDate, endDate' }) }
    }
    const reserveEventName = (eventName && String(eventName)) || process.env.RESERVE_EVENT_NAME || 'reserve_submit'

    const clientEmail = process.env.GA4_CLIENT_EMAIL
    const privateKeyRaw = process.env.GA4_PRIVATE_KEY
    if (!clientEmail || !privateKeyRaw) {
      return { statusCode: 500, body: JSON.stringify({ error: 'Faltan credenciales GA4 en variables de entorno' }) }
    }
    const privateKey = privateKeyRaw.replace(/\\n/g, '\n')

    const client = new BetaAnalyticsDataClient({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
    })

    const property = `properties/${propertyId}`

    // 1) Trend: sessions by date
    const [sessionsResp] = await client.runReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'date' }],
      metrics: [{ name: 'sessions' }],
    })

    // 2) Trend: reserve_submit by date (eventCount filtered)
    const [reservesResp] = await client.runReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'date' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          stringFilter: { matchType: 'EXACT', value: reserveEventName }
        }
      }
    })

    const sessionsByDate = new Map()
    for (const row of sessionsResp.rows || []) {
      const date = row.dimensionValues?.[0]?.value
      const sessions = Number(row.metricValues?.[0]?.value || 0)
      if (date) sessionsByDate.set(date, sessions)
    }
    const reservesByDate = new Map()
    for (const row of reservesResp.rows || []) {
      const date = row.dimensionValues?.[0]?.value
      const ev = Number(row.metricValues?.[0]?.value || 0)
      if (date) reservesByDate.set(date, ev)
    }
    const trendDates = Array.from(new Set([...sessionsByDate.keys(), ...reservesByDate.keys()])).sort()
    const trend = trendDates.map(d => {
      const sessions = sessionsByDate.get(d) || 0
      const reserve_submit = reservesByDate.get(d) || 0
      return { date: d.slice(4, 6) + '-' + d.slice(6, 8), sessions, reserve_submit, conv: reserve_submit / Math.max(1, sessions) }
    })

    // 3) Channels: sessions by default channel group
    const [channelsSessions] = await client.runReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'sessions' }],
    })
    const [channelsReserves] = await client.runReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: reserveEventName } } }
    })
    const sessByCh = new Map()
    for (const row of channelsSessions.rows || []) {
      const ch = row.dimensionValues?.[0]?.value || 'Other'
      const v = Number(row.metricValues?.[0]?.value || 0)
      sessByCh.set(ch, v)
    }
    const resByCh = new Map()
    for (const row of channelsReserves.rows || []) {
      const ch = row.dimensionValues?.[0]?.value || 'Other'
      const v = Number(row.metricValues?.[0]?.value || 0)
      resByCh.set(ch, v)
    }
    const channelsSet = new Set([...sessByCh.keys(), ...resByCh.keys()])
    const channels = Array.from(channelsSet).map(ch => {
      const s = sessByCh.get(ch) || 0
      const r = resByCh.get(ch) || 0
      return { channel: ch, sessions: s, reserves: r, convC: r / Math.max(1, s) }
    })

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trend, channels })
    }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err && err.message || err) }) }
  }
}

