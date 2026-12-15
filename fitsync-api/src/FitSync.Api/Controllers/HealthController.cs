using FitSync.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitSync.Api.Controllers;

[ApiController]
[Route("api/health")]
[AllowAnonymous]
public class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        if (await db.Database.CanConnectAsync())
        {
            return Ok(new { status = "ok", db = "ok" });
        }

        return StatusCode(503, new { status = "error", db = "down" });
    }
}
