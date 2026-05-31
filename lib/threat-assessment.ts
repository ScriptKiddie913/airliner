/**
 * Threat assessment using free public APIs and basic analysis
 * No paid services, no auth required
 */

interface ThreatIndicator {
  type: string
  severity: 'low' | 'medium' | 'high'
  count: number
}

/**
 * Analyze location using basic heuristics and free data sources
 */
async function analyzeLocationBasics(location: string, lat: number, lng: number): Promise<{
  data: string
  indicators: ThreatIndicator[]
}> {
  const indicators: ThreatIndicator[] = []
  const dataSources: string[] = []

  try {
    // Check geographic coordinates for known high-risk zones
    // (This is basic geographic knowledge, not real-time)
    const geoData = checkGeographicRisks(location, lat, lng)
    if (geoData) {
      dataSources.push(`[Geographic Risk] ${location}: ${geoData.description}`)
      if (geoData.threatLevel) {
        indicators.push({
          type: 'geographic_risk',
          severity: geoData.threatLevel,
          count: 1,
        })
      }
    }
  } catch (e) {
    console.error('[v0] Geographic check error:', e)
  }

  try {
    // Fetch simple location info from free service
    const locInfo = await fetchLocationInfo(lat, lng)
    if (locInfo) {
      dataSources.push(locInfo)
      const riskIndicators = extractRiskIndicators(locInfo)
      indicators.push(...riskIndicators)
    }
  } catch (e) {
    console.error('[v0] Location info error:', e)
  }

  try {
    // Try fetching news headlines
    const news = await fetchNewsHeadlines(location)
    if (news) {
      dataSources.push(news)
      // Analyze headlines for threat keywords
      const threatWords = ['conflict', 'war', 'attack', 'terror', 'explosion', 'crash', 'disaster', 'riot', 'protest', 'strike']
      const lowerNews = news.toLowerCase()
      const threatCount = threatWords.filter(word => lowerNews.includes(word)).length
      if (threatCount > 0) {
        indicators.push({
          type: 'news_threats',
          severity: threatCount > 3 ? 'high' : threatCount > 1 ? 'medium' : 'low',
          count: threatCount,
        })
      }
    }
  } catch (e) {
    console.error('[v0] News fetch error:', e)
  }

  return {
    data: dataSources.join('\n\n'),
    indicators,
  }
}

/**
 * Check basic geographic risk (no API required)
 */
function checkGeographicRisks(location: string, lat: number, lng: number): { description: string; threatLevel: 'low' | 'medium' | 'high' | null } {
  const locLower = location.toLowerCase()
  
  // Basic geographic risk assessment (publicly known information)
  const riskAreas: Record<string, { risk: 'low' | 'medium' | 'high'; description: string }> = {
    'damascus': { risk: 'high', description: 'Active conflict zone' },
    'aleppo': { risk: 'high', description: 'Conflict area' },
    'syria': { risk: 'high', description: 'Active conflict zone' },
    'sanaa': { risk: 'high', description: 'Conflict area' },
    'yemen': { risk: 'high', description: 'Humanitarian crisis' },
    'kabul': { risk: 'high', description: 'Security concerns' },
    'afghanistan': { risk: 'high', description: 'Security concerns' },
    'baghdad': { risk: 'high', description: 'Active conflict' },
    'iraq': { risk: 'high', description: 'Security threats' },
    'caracas': { risk: 'medium', description: 'Political instability' },
    'venezuela': { risk: 'medium', description: 'Political instability' },
    'beirut': { risk: 'medium', description: 'Regional tensions' },
    'lebanon': { risk: 'medium', description: 'Regional tensions' },
    'kyiv': { risk: 'high', description: 'Active conflict' },
    'ukraine': { risk: 'high', description: 'Active conflict' },
    'gaza': { risk: 'high', description: 'Conflict region' },
    'port-au-prince': { risk: 'medium', description: 'Gang violence' },
    'haiti': { risk: 'medium', description: 'Gang violence' },
    'juba': { risk: 'high', description: 'Conflict' },
    'south sudan': { risk: 'high', description: 'Conflict' },
    'mogadishu': { risk: 'high', description: 'Security threats' },
    'somalia': { risk: 'high', description: 'Security threats' },
    'niamey': { risk: 'medium', description: 'Terrorism concerns' },
    'niger': { risk: 'medium', description: 'Terrorism concerns' },
    'bamako': { risk: 'medium', description: 'Security issues' },
    'mali': { risk: 'medium', description: 'Security issues' },
    'puerto rico': { risk: 'low', description: 'Watch for hurricane season' },
    'venezuela': { risk: 'medium', description: 'Unstable' },
  }

  for (const [area, data] of Object.entries(riskAreas)) {
    if (locLower.includes(area)) {
      return { description: data.description, threatLevel: data.risk }
    }
  }

  // Default safe
  return { description: 'No known major security concerns', threatLevel: null }
}

/**
 * Fetch location info from free OpenCage service
 */
async function fetchLocationInfo(lat: number, lng: number): Promise<string | null> {
  try {
    const response = await fetch(
      `https://geocode.xyz/${lat},${lng}?json=1`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(3000),
      }
    )

    if (!response.ok) return null

    const data = (await response.json()) as any
    return `[Location] Country: ${data.country || 'unknown'}, Region: ${data.state || 'unknown'}, City: ${data.city || 'unknown'}`
  } catch (error) {
    return null
  }
}

/**
 * Extract risk indicators from text
 */
function extractRiskIndicators(text: string): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = []
  const riskWords = {
    high: ['war', 'conflict', 'attack', 'crisis', 'emergency'],
    medium: ['tension', 'protest', 'incident', 'alert'],
    low: ['caution', 'advisory', 'monitor'],
  }

  const lower = text.toLowerCase()
  
  for (const [severity, words] of Object.entries(riskWords)) {
    const count = words.filter(word => lower.includes(word)).length
    if (count > 0) {
      indicators.push({
        type: 'keywords',
        severity: severity as 'low' | 'medium' | 'high',
        count,
      })
    }
  }

  return indicators
}

/**
 * Fetch news headlines from free source
 */
async function fetchNewsHeadlines(location: string): Promise<string | null> {
  try {
    // Try GNews free API (no auth required, limited calls)
    const response = await fetch(
      `https://gnews.io/api/v4/search?q=${encodeURIComponent(location)}%20news&max=5`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(3000),
      }
    )

    if (!response.ok) return null

    const data = (await response.json()) as any
    const articles = data.articles || []

    if (articles.length === 0) return null

    const headlines = articles
      .map((a: any) => `- ${a.title}`)
      .join('\n')

    return `[News Headlines]\n${headlines}`
  } catch (error) {
    return null
  }
}

/**
 * Calculate threat level from indicators
 */
function calculateThreatLevel(indicators: ThreatIndicator[]): string {
  if (indicators.length === 0) return 'safe'

  const highCount = indicators.filter(i => i.severity === 'high').length
  const mediumCount = indicators.filter(i => i.severity === 'medium').length
  const lowCount = indicators.filter(i => i.severity === 'low').length

  // Any high-severity indicator makes it high risk
  if (highCount >= 1) return 'high'
  
  // Multiple medium indicators or 2+ medium
  if (mediumCount >= 2) return 'medium'
  if (mediumCount === 1 && lowCount > 0) return 'medium'
  if (mediumCount === 1) return 'medium'
  
  // Only low indicators
  if (lowCount > 0) return 'low'

  return 'safe'
}

/**
 * Generate threat description from indicators
 */
function generateDescription(location: string, indicators: ThreatIndicator[]): string {
  if (indicators.length === 0) {
    return `${location} appears to be safe with no major security concerns identified.`
  }

  const severity = indicators[0].severity
  const descriptions: Record<string, string> = {
    high: `${location} has significant security concerns. Exercise extreme caution and check official travel advisories.`,
    medium: `${location} has some security concerns. Review travel advisories and maintain awareness.`,
    low: `${location} has minor security concerns. Generally safe with normal precautions recommended.`,
  }

  return descriptions[severity] || `${location} assessment completed.`
}

/**
 * Main threat assessment - lightweight and reliable
 */
export async function assessThreatLevel(
  location: string,
  latitude: number,
  longitude: number
): Promise<{ level: string; description: string }> {
  try {
    console.log(`[v0] Assessing ${location} at (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`)

    // Analyze using basic methods + free APIs
    const { data, indicators } = await analyzeLocationBasics(location, latitude, longitude)

    // Calculate threat level
    const threatLevel = calculateThreatLevel(indicators)
    const description = generateDescription(location, indicators)

    console.log(`[v0] Assessment: ${threatLevel} - ${indicators.length} indicators`)

    return {
      level: threatLevel,
      description,
    }
  } catch (error) {
    console.error('[v0] Threat assessment error:', error)
    
    // Safe default fallback
    return {
      level: 'safe',
      description: 'Location assessment unavailable. Consult official travel advisories.',
    }
  }
}
