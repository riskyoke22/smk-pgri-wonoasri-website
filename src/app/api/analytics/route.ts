import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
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
    
    // Get total clicks
    const totalClicks = await db.contentClick.count()
    
    // Get clicks by content type
    const clicksByType = await db.contentClick.groupBy({
      by: ['contentType'],
      _count: {
        id: true
      }
    })
    
    // Get clicks by specific content (top 10)
    const topContent = await db.contentClick.groupBy({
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
    
    // Get program clicks specifically
    const programClicks = await db.contentClick.groupBy({
      by: ['contentName'],
      where: {
        contentType: 'program'
      },
      _count: {
        id: true
      }
    })
    
    return NextResponse.json({
      visitors: {
        total: totalVisitors,
        today: todayVisitors,
        month: monthVisitors
      },
      clicks: {
        total: totalClicks,
        byType: clicksByType.map(item => ({
          type: item.contentType,
          count: item._count.id
        })),
        topContent: topContent.map(item => ({
          type: item.contentType,
          name: item.contentName || item.contentType,
          count: item._count.id
        })),
        byProgram: programClicks.map(item => ({
          name: item.contentName || 'Unknown',
          count: item._count.id
        }))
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
