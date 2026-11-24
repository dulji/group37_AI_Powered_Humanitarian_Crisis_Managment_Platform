using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api/metrics")]
[Authorize(Roles = "SuperAdmin,CrisisManager")]
public class MetricsController : ControllerBase
{
    private readonly IMetricsService _service;

    public MetricsController(IMetricsService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<MetricsDto>> Get(CancellationToken ct)
        => Ok(await _service.GetMetricsAsync(ct));
}
