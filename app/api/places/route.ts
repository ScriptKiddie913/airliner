import { NextResponse } from 'next/server'
import { assessThreatLevel } from '@/lib/threat-assessment'

let supabase: any = null

// Initialize Supabase if credentials are available
if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  const { createClient } = require('@supabase/supabase-js')
  supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
}

export async function GET() {
  try {
    // If Supabase is not configured, return empty
    if (!supabase) {
      console.log('[v0] Supabase not configured - returning empty')
      return NextResponse.json([])
    }

    const { data, error } = await supabase
      .from('places')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('[v0] GET error:', error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const { name, lat, lng } = await request.json()

    if (!name || lat === undefined || lng === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: name, lat, lng' },
        { status: 400 }
      )
    }

    // Create place object
    const place = {
      id: `place-${Date.now()}`,
      name,
      lat,
      lng,
      threat_level: 'unknown',
      threat_description: 'Assessing threat level...',
      threat_updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    // If Supabase is configured, try to save it
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('places')
          .insert([place])
          .select()

        if (!error && data && data.length > 0) {
          place.id = data[0].id
        }
      } catch (dbError) {
        console.error('[v0] DB insert error:', dbError)
        // Continue with local place object
      }
    }

    // Assess threat level asynchronously (fire and forget)
    assessThreatLevel(name, lat, lng)
      .then(threat => {
        console.log(`[v0] Threat assessment for ${name}: ${threat.level}`)
        
        if (supabase) {
          supabase
            .from('places')
            .update({
              threat_level: threat.level,
              threat_description: threat.description,
              threat_updated_at: new Date().toISOString(),
            })
            .eq('id', place.id)
            .catch((e: any) => console.error('[v0] Threat update error:', e))
        }
      })
      .catch(e => console.error('[v0] Threat assessment error:', e))

    return NextResponse.json(place)
  } catch (error) {
    console.error('[v0] POST error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Missing id parameter' },
        { status: 400 }
      )
    }

    // If Supabase is configured, delete from DB
    if (supabase) {
      try {
        const { error } = await supabase
          .from('places')
          .delete()
          .eq('id', id)

        if (error) throw error
      } catch (dbError) {
        console.error('[v0] DB delete error:', dbError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] DELETE error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
