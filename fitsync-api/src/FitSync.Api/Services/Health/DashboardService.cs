using FitSync.Api.Data;
using FitSync.Api.Services.Dtos;
using Microsoft.EntityFrameworkCore;

namespace FitSync.Api.Services.Health;

public class DashboardService(AppDbContext db, WaterService water)
{
    public async Task<MemberDashboardDto> GetForMemberAsync(Guid memberId)
    {
        var today = await water.GetTodayAsync(memberId);
        var targets = await db.Users
            .Where(u => u.Id == memberId)
            .Select(u => new { u.CalorieTarget, u.StepTarget })
            .SingleAsync();
        var lastSleep = await db.SleepLogs
            .Where(s => s.MemberId == memberId)
            .OrderByDescending(s => s.NightDate)
            .Select(s => new DashboardSleep(s.NightDate, s.DurationMin, s.Quality))
            .FirstOrDefaultAsync();

        return new MemberDashboardDto(
            today.Date,
            new DashboardWater(today.Glasses, today.TargetGlasses),
            new DashboardCalories(Eaten: 0, targets.CalorieTarget), // 0 until food logging is built (UC-12)
            new DashboardSteps(Today: 0, targets.StepTarget),       // 0 until activity logging is built (UC-16)
            lastSleep);
    }
}
