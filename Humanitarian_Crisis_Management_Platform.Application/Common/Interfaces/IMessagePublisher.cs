using System;
using System.Collections.Generic;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IMessagePublisher
{
    Task PublishAsync<T>(string eventType, T payload, CancellationToken cancellationToken = default,
        Guid? eventId = null) where T : class;
}
