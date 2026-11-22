using System.Globalization;
using System.Text.Json;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;

public class NominatimGeocodingService : IGeocodingService
{
    private const string ProviderName = "Nominatim";

    private readonly HttpClient _http;
    private readonly AppDbContext _db;
    private readonly ILogger<NominatimGeocodingService> _logger;

    public NominatimGeocodingService(HttpClient http, AppDbContext db, ILogger<NominatimGeocodingService> logger)
    {
        _http = http;
        _db = db;
        _logger = logger;
    }

    public async Task<GeoPoint?> GeocodeAsync(string address, Guid? requestId = null, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(address))
        {
            return null;
        }

        var normalized = address.Trim();

        var cached = await _db.GeocodedLocations
            .AsNoTracking()
            .FirstOrDefaultAsync(g => g.Address == normalized, ct);
        if (cached is not null)
        {
            _logger.LogInformation("Geocode cache hit for '{Address}': {Lat}, {Lon}", normalized, cached.Latitude, cached.Longitude);
            return new GeoPoint(cached.Latitude, cached.Longitude, cached.Provider);
        }

        try
        {
            var url = $"search?q={Uri.EscapeDataString(normalized)}&format=jsonv2&limit=1";
            using var response = await _http.GetAsync(url, ct);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync(ct);
            using var doc = JsonDocument.Parse(json);

            if (doc.RootElement.ValueKind != JsonValueKind.Array || doc.RootElement.GetArrayLength() == 0)
            {
                _logger.LogWarning("Geocoding found no match for '{Address}'", normalized);
                return null;
            }

            var first = doc.RootElement[0];
            var lat = double.Parse(first.GetProperty("lat").GetString()!, CultureInfo.InvariantCulture);
            var lon = double.Parse(first.GetProperty("lon").GetString()!, CultureInfo.InvariantCulture);

            _db.GeocodedLocations.Add(new GeocodedLocation
            {
                RequestId = requestId,
                Address = normalized,
                Latitude = lat,
                Longitude = lon,
                Provider = ProviderName
            });
            await _db.SaveChangesAsync(ct);

            _logger.LogInformation("Geocoded '{Address}' via {Provider}: {Lat}, {Lon}", normalized, ProviderName, lat, lon);
            return new GeoPoint(lat, lon, ProviderName);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "Geocoding failed for '{Address}'; location unknown", normalized);
            return null;
        }
    }
}
