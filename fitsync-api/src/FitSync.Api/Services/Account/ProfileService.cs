using FitSync.Api.Data;
using FitSync.Api.Middleware;
using FitSync.Api.Services.Dtos;
using Microsoft.EntityFrameworkCore;

namespace FitSync.Api.Services.Account;

public class ProfileService(AppDbContext db)
{
    public async Task<ProfileDto> GetAsync(Guid userId) =>
        await db.Users
            .Where(u => u.Id == userId)
            .Select(u => new ProfileDto(u.Id, u.FullName, u.Email, u.Role, u.HeightCm, u.CurrentWeightKg,
                u.CalorieTarget, u.WaterTargetGlasses, u.StepTarget, u.CreatedAt))
            .SingleOrDefaultAsync()
        ?? throw new ApiException(404, "not_found", "User not found.");
}
