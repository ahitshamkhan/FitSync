using FitSync.Api.Services.Dtos;
using FitSync.Api.Services.Health;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitSync.Api.Controllers;

[ApiController]
[Route("api/sleep-logs")]
[Authorize(Roles = "Member")]
public class SleepLogsController(SleepService sleep) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<SleepLogDto>>> List() => await sleep.ListAsync(User.GetUserId());

    [HttpPost]
    [ProducesResponseType<SleepLogDto>(StatusCodes.Status201Created)]
    public async Task<IActionResult> Create(CreateSleepLogRequest request) =>
        StatusCode(StatusCodes.Status201Created, await sleep.CreateAsync(User.GetUserId(), request));
}
