using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Worker;

/// <summary>
/// The "postman": polls the outbox table for Pending events, processes each one,
/// and marks it Done, retries it, or moves it to DeadLetter after too many failures.
/// </summary>
public class OutboxWorker : BackgroundService
{
    private const int BatchSize = 10;
    private const int MaxRetries = 5;
    private static readonly TimeSpan PollInterval = TimeSpan.FromSeconds(5);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OutboxWorker> _logger;

    public OutboxWorker(IServiceScopeFactory scopeFactory, ILogger<OutboxWorker> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Outbox worker started");

        while (!stoppingToken.IsCancellationRequested)
        {
            var handled = 0;

            try
            {
                handled = await ProcessBatchAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                // e.g. database temporarily down: log it and try again next round
                _logger.LogError(ex, "Outbox polling failed; will retry");
            }

            if (handled == 0)
            {
                await Task.Delay(PollInterval, stoppingToken);
            }
        }
    }

    private async Task<int> ProcessBatchAsync(CancellationToken ct)
    {
        // A fresh scope per batch, because the DbContext is "scoped" and the worker lives forever
        using var scope = _scopeFactory.CreateScope();
        var repository = scope.ServiceProvider.GetRequiredService<IOutboxMessageRepository>();
        var processor = scope.ServiceProvider.GetRequiredService<IOutboxEventProcessor>();

        var batch = await repository.GetPendingAsync(BatchSize, ct);

        foreach (var message in batch)
        {
            try
            {
                await processor.ProcessAsync(message, ct);
                message.Status = "Done";
                message.ProcessedAt = DateTime.UtcNow;
                message.LastError = null;
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                message.RetryCount++;
                message.LastError = ex.Message.Length <= 2000 ? ex.Message : ex.Message[..2000];
                message.Status = message.RetryCount >= MaxRetries ? "DeadLetter" : "Pending";

                _logger.LogWarning(ex, "Event {Id} failed (attempt {Attempt}/{Max}) -> {Status}",
                    message.Id, message.RetryCount, MaxRetries, message.Status);
            }

            message.UpdatedAt = DateTime.UtcNow;
            await repository.SaveChangesAsync(ct); // save one by one so a failure doesn't lose the others
        }

        return batch.Count;
    }
}
