using FitSync.Api.Data;
using FitSync.Api.Domain.Entities.Health;
using FitSync.Api.Services.Dtos;
using Microsoft.EntityFrameworkCore;

namespace FitSync.Api.Services.Health;

public class WaterService(AppDbContext db, KarachiCalendar calendar)
{
    public async Task<WaterTodayDto> GetTodayAsync(Guid memberId)
    {
        var today = calendar.Today;
        var glasses = await db.WaterLogs
            .Where(w => w.MemberId == memberId && w.Date == today)
            .Select(w => w.Glasses)
            .SingleOrDefaultAsync(); // 0 when there is no row yet; nothing is created
        var target = await db.Users
            .Where(u => u.Id == memberId)
            .Select(u => u.WaterTargetGlasses)
            .SingleAsync();

        return new WaterTodayDto(today, glasses, target);
    }

    public async Task<WaterTodayDto> IncrementTodayAsync(Guid memberId)
    {
        var today = calendar.Today;

        if (!await TryAddGlassAsync(memberId, today))
        {
            db.WaterLogs.Add(new WaterLog { Id = Guid.NewGuid(), MemberId = memberId, Date = today, Glasses = 1 });
            try
            {
                await db.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (AppDbContext.IsUniqueViolation(ex))
            {
                await TryAddGlassAsync(memberId, today); // a fast second click created the row first
            }
        }

        return await GetTodayAsync(memberId);
    }

    // TODO(human): DecrementTodayAsync for POST /api/water-logs/today/decrement (UC-13 1.a).
    // Same idea as TryAddGlassAsync, but only update rows where Glasses > 0, so it never goes below 0.

    /// <summary>Adds 1 inside the database, so two quick clicks are both counted. False when there is no row yet.</summary>
    private async Task<bool> TryAddGlassAsync(Guid memberId, DateOnly date) =>
        await db.WaterLogs
            .Where(w => w.MemberId == memberId && w.Date == date)
            .ExecuteUpdateAsync(s => s.SetProperty(w => w.Glasses, w => w.Glasses + 1)) > 0;
}
