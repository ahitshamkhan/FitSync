namespace FitSync.Api.Middleware;

/// <summary>The error body from API_CONTRACTS section 2.</summary>
public record ApiError(int Status, string Code, string Message, IDictionary<string, string[]>? Errors = null);

/// <summary>Services throw this; ErrorHandlingMiddleware turns it into the JSON error.</summary>
public class ApiException(int status, string code, string message, IDictionary<string, string[]>? errors = null)
    : Exception(message)
{
    public ApiError Error { get; } = new(status, code, message, errors);

    public static ApiException Validation(IDictionary<string, string[]> errors) =>
        new(400, "validation_failed", "Some fields are invalid.", errors);
}
