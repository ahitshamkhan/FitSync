using System.Text.Json;
using System.Text.Json.Serialization;

namespace FitSync.Api.Middleware;

/// <summary>Wraps every request, so all errors leave the API in the contract format.</summary>
public class ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull // leave "errors" out when there are none
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (ApiException ex)
        {
            await WriteAsync(context, ex.Error);
        }
        catch (Exception ex) when (!context.Response.HasStarted)
        {
            // Details go to the log only, never to the client.
            logger.LogError(ex, "Unhandled error");
            await WriteAsync(context, new ApiError(500, "server_error", "Something went wrong. Please try again."));
        }
    }

    public static Task WriteAsync(HttpContext context, ApiError error)
    {
        context.Response.StatusCode = error.Status;
        return context.Response.WriteAsJsonAsync(error, Json);
    }
}
