namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public record GeoPoint(double Latitude, double Longitude, string Provider);

public interface IGeocodingService
{
    Task<GeoPoint?> GeocodeAsync(string address, Guid? requestId = null, CancellationToken ct = default);
}
