import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { assessThreatLevel } from '@/lib/threat-assessment'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET() {
  try {
    console.log('[v0] Starting threat level update cron job')

    // Fetch all places
    const { data: places, error } = await supabase
      .from('places')
      .select('*')

    if (error) throw error

    if (!places || places.length === 0) {
      return NextResponse.json({ message: 'No places to update' })
    }

    console.log(`[v0] Updating threat levels for ${places.length} places`)

    // Update threat level for each place
    const results = await Promise.allSettled(
      places.map(async (place) => {
        try {
          const threat = await assessThreatLevel(place.name, place.lat, place.lng)

          const { error: updateError } = await supabase
            .from('places')
            .update({
              threat_level: threat.level,
              threat_description: threat.description,
              threat_updated_at: new Date().toISOString(),
            })
            .eq('id', place.id)

          if (updateError) throw updateError

          return {
            place: place.name,
            status: 'success',
            threat_level: threat.level,
          }
        } catch (err) {
          console.error(`[v0] Error updating ${place.name}:`, err)
          return {
            place: place.name,
            status: 'error',
            error: String(err),
          }
        }
      })
    )

    const successful = results.filter(r => r.status === 'fulfilled').length
    console.log(`[v0] Threat update completed: ${successful}/${places.length} successful`)

    return NextResponse.json({
      message: 'Threat levels updated',
      updated: successful,
      total: places.length,
      results: results.map(r => r.status === 'fulfilled' ? r.value : { status: 'error' }),
    })
  } catch (error) {
    console.error('[v0] Cron job error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
