using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class GeocodedLocation : BaseEntity
{
    public Guid? RequestId { get; set; }       
    public string Address { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string Provider { get; set; } = string.Empty;
}
