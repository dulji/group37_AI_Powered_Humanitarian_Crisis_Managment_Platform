using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;

public class GeminiTranslationService : IGeminiTranslationService
{
    private readonly HttpClient _http;
    private readonly GeminiOptions _options;
    private readonly ILogger<GeminiTranslationService> _logger;

    public GeminiTranslationService(HttpClient http, GeminiOptions options, ILogger<GeminiTranslationService> logger)
    {
        _http = http;
        _options = options;
        _logger = logger;
    }

    public async Task<string> TranslateAsync(string text, string targetLanguage, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(text)) return text;
        var batch = await TranslateBatchAsync(new List<string> { text }, targetLanguage, ct);
        return batch.FirstOrDefault() ?? text;
    }

    public async Task<List<string>> TranslateBatchAsync(List<string> texts, string targetLanguage, CancellationToken ct = default)
    {
        if (texts == null || texts.Count == 0) return new List<string>();

        var normalizedLang = targetLanguage.Trim().ToLowerInvariant();
        if (normalizedLang == "en" || normalizedLang == "english")
        {
            return texts;
        }

        var targetLangName = normalizedLang switch
        {
            "si" or "sinhala" => "Sinhala (සිංහල)",
            "ta" or "tamil" => "Tamil (தமிழ்)",
            _ => normalizedLang
        };

        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            _logger.LogWarning("Gemini API key is not configured; returning original untranslated texts.");
            return texts;
        }

        try
        {
            var prompt = $"You are an expert humanitarian emergency translator for Sri Lanka disaster management operations.\n" +
                         $"Translate each string in the provided JSON string array accurately and faithfully into {targetLangName}.\n" +
                         $"Maintain emergency context, official location names, acronyms (DMC, UN, Red Cross), numbers, and technical terms.\n" +
                         $"Do not add explanations or notes. Return strictly a JSON object with this exact schema:\n" +
                         $"{{\"translations\": [\"string\", ...]}}\n\n" +
                         $"Input texts to translate:\n{JsonSerializer.Serialize(texts)}";

            var body = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = prompt }
                        }
                    }
                },
                generationConfig = new
                {
                    responseMimeType = "application/json",
                    temperature = 0.1
                }
            };

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_options.Model}:generateContent";
            using var request = new HttpRequestMessage(HttpMethod.Post, url)
            {
                Content = JsonContent.Create(body)
            };
            request.Headers.Add("x-goog-api-key", _options.ApiKey);

            using var response = await _http.SendAsync(request, ct);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("Gemini translation API returned HTTP {StatusCode}; falling back to original texts.", response.StatusCode);
                return texts;
            }

            var jsonString = await response.Content.ReadAsStringAsync(ct);
            using var envelope = JsonDocument.Parse(jsonString);
            var contentPart = envelope.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            if (string.IsNullOrWhiteSpace(contentPart))
            {
                return texts;
            }

            using var resultDoc = JsonDocument.Parse(contentPart);
            if (resultDoc.RootElement.TryGetProperty("translations", out var translationsElement) &&
                translationsElement.ValueKind == JsonValueKind.Array)
            {
                var translatedList = new List<string>();
                foreach (var item in translationsElement.EnumerateArray())
                {
                    translatedList.Add(item.GetString() ?? string.Empty);
                }

                // If count matches, return translated list
                if (translatedList.Count == texts.Count)
                {
                    return translatedList;
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Gemini translation failed unexpectedly; falling back to original texts.");
        }

        return texts;
    }
}
