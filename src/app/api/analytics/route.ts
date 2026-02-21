import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  console.log('Analytics API called - checking models...')
  try {
    // Check if contentClick is available (for backward compatibility)
    const hasContentClick = 'contentClick' in db && typeof (db as any).contentClick !== 'undefined'

    // Get visitor statistics
    const totalVisitors = await db.visitorLog.count()

    // Get today's visitors
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayVisitors = await db.visitorLog.count({
      where: {
        visitedAt: {
          gte: today
        }
      }
    })

    // Get this month's visitors
    const thisMonth = new Date()
    thisMonth.setDate(1)
    thisMonth.setHours(0, 0, 0, 0)
    const monthVisitors = await db.visitorLog.count({
      where: {
        visitedAt: {
          gte: thisMonth
        }
      }
    })

    // Get total clicks (if contentClick is available)
    let totalClicks = 0
    let clicksByType: any[] = []
    let topContent: any[] = []
    let programClicks: any[] = []

    if (hasContentClick) {
      try {
        totalClicks = await (db as any).contentClick.count()

        // Get clicks by content type
        const clicksByTypeRaw = await (db as any).contentClick.groupBy({
          by: ['contentType'],
          _count: {
            id: true
          }
        })
        clicksByType = clicksByTypeRaw.map((item: any) => ({
          type: item.contentType,
          count: item._count.id
        }))

        // Get clicks by specific content (top 10)
        const topContentRaw = await (db as any).contentClick.groupBy({
          by: ['contentType', 'contentName'],
          _count: {
            id: true
          },
          orderBy: {
            _count: {
              id: 'desc'
            }
          },
          take: 10
        })
        topContent = topContentRaw.map((item: any) => ({
          type: item.contentType,
          name: item.contentName || item.contentType,
          count: item._count.id
        }))

        // Get program clicks specifically
        const programClicksRaw = await (db as any).contentClick.groupBy({
          by: ['contentName'],
          where: {
            contentType: 'program'
          },
          _count: {
            id: true
          }
        })
        programClicks = programClicksRaw.map((item: any) => ({
          name: item.contentName || 'Unknown',
          count: item._count.id
        }))
      } catch (error) {
        console.error('Error fetching click data:', error)
        // Use empty arrays if there's an error fetching click data
      }
    }

    return NextResponse.json({
      visitors: {
        total: totalVisitors,
        today: todayVisitors,
        month: monthVisitors
      },
      clicks: {
        total: totalClicks,
        byType: clicksByType,
        topContent: topContent,
        byProgram: programClicks
      }
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
