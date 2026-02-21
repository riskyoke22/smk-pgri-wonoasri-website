import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST: Log a visitor visit
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ip, userAgent } = body;

    // Create visitor log using Prisma (safe from SQL injection)
    await db.visitorLog.create({
      data: {
        ip: ip || null,
        userAgent: userAgent || null,
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Visitor logged successfully',
    });
  } catch (error) {
    console.error('Error logging visitor:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to log visitor',
      },
      { status: 500 }
    );
  }
}

// GET: Get visitor statistics
export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get total visits
    const totalVisits = await db.visitorLog.count();

    // Get today's visits
    const todayVisits = await db.visitorLog.count({
      where: {
        visitedAt: {
          gte: todayStart
        }
      }
    });

    // Get this week's visits
    const weekVisits = await db.visitorLog.count({
      where: {
        visitedAt: {
          gte: weekAgo
        }
      }
    });

    // Get this month's visits
    const monthVisits = await db.visitorLog.count({
      where: {
        visitedAt: {
          gte: monthAgo
        }
      }
    });

    // Get unique visitors
    const visitors = await db.visitorLog.findMany({
      where: {
        ip: {
          not: null
        }
      },
      select: {
        ip: true
      }
    });
    const uniqueVisitors = new Set(visitors.map(v => v.ip)).size;

    // Get visits per day for the last 7 days
    const dailyVisits = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dateEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

      const count = await db.visitorLog.count({
        where: {
          visitedAt: {
            gte: dateStart,
            lt: dateEnd
          }
        }
      });

      dailyVisits.push({
        date: dateStart.toISOString().split('T')[0],
        count,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        totalVisits,
        todayVisits,
        weekVisits,
        monthVisits,
        uniqueVisitors,
        dailyVisits,
      },
    });
  } catch (error) {
    console.error('Error fetching visitor statistics:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch visitor statistics',
      },
      { status: 500 }
    );
  }
}
