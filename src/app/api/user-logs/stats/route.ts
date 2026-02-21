import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to check authentication
async function isAuthenticated(request: NextRequest) {
  const sessionId = request.cookies.get('session')?.value;

  if (!sessionId) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      username: true,
      role: true,
    },
  });

  return user;
}

// GET: Get user activity statistics
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const user = await isAuthenticated(request);
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not authenticated',
        },
        { status: 401 }
      );
    }

    // Check if user is admin (only admin can view statistics)
    if (user.role !== 'admin') {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden. Only admin can view user log statistics.',
        },
        { status: 403 }
      );
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get total logs
    const totalLogs = await db.userLog.count();

    // Get today's logs
    const todayLogs = await db.userLog.count({
      where: {
        createdAt: {
          gte: todayStart
        }
      }
    });

    // Get this week's logs
    const weekLogs = await db.userLog.count({
      where: {
        createdAt: {
          gte: weekAgo
        }
      }
    });

    // Get this month's logs
    const monthLogs = await db.userLog.count({
      where: {
        createdAt: {
          gte: monthAgo
        }
      }
    });

    // Get unique users who performed actions
    const userLogs = await db.userLog.findMany({
      select: {
        userId: true
      }
    });
    const uniqueUsers = new Set(userLogs.map(log => log.userId)).size;

    // Get most active users
    const userCountsResult = await db.userLog.groupBy({
      by: ['userId'],
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 10
    });

    // Get top actions
    const actionCountsResult = await db.userLog.groupBy({
      by: ['action'],
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 10
    });

    // Get top users with their usernames
    const topUsers = await Promise.all(
      userCountsResult.map(async (item) => {
        const logUser = await db.user.findUnique({
          where: { id: item.userId },
          select: {
            username: true,
            role: true
          }
        });
        return {
          user: logUser || null,
          count: item._count.id,
        };
      })
    );

    const topActions = actionCountsResult.map((item) => ({
      action: item.action,
      count: item._count.id,
    }));

    // Get logs per day for the last 7 days
    const dailyLogs = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dateEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

      const count = await db.userLog.count({
        where: {
          createdAt: {
            gte: dateStart,
            lt: dateEnd
          }
        }
      });

      dailyLogs.push({
        date: dateStart.toISOString().split('T')[0],
        count,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        totalLogs,
        todayLogs,
        weekLogs,
        monthLogs,
        uniqueUsers,
        topActions,
        topUsers,
        dailyLogs,
      },
    });
  } catch (error) {
    console.error('Error fetching user log statistics:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch user log statistics',
      },
      { status: 500 }
    );
  }
}
