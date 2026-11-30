using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

/// <summary>
/// Provides multilingual translations for dynamic emergency content via Google Gemini.
/// </summary>
public interface IGeminiTranslationService
{
    Task<List<string>> TranslateBatchAsync(List<string> texts, string targetLanguage, CancellationToken ct = default);
    Task<string> TranslateAsync(string text, string targetLanguage, CancellationToken ct = default);
}
