using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace LfgWt.Api.Services;

// Wynik utworzenia pokoju głosowego na serwerze Discord
public record DiscordRoomResult(string ChannelId, string InviteUrl);

public class DiscordService {
    private readonly HttpClient _http;
    private readonly string _botToken;
    private readonly string _guildId;

    public DiscordService(HttpClient http, IConfiguration config) {
        _http = http;
        _botToken = config["Discord:BotToken"] ?? string.Empty;
        _guildId = config["Discord:GuildId"] ?? string.Empty;

        // Konfiguracja nagłówka autoryzacji dla Discord API v10
        _http.BaseAddress = new Uri("https://discord.com/api/v10/");
        if (!string.IsNullOrWhiteSpace(_botToken)) {
            _http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bot", _botToken);
        }
    }

    // Tworzy tymczasowy kanał głosowy oraz generuje link zaproszenia
    public async Task<DiscordRoomResult> CreateVoiceRoomAsync(string roomName, int maxPlayers) {
        if (string.IsNullOrWhiteSpace(_botToken) || string.IsNullOrWhiteSpace(_guildId)) {
            throw new InvalidOperationException("Brak konfiguracji Discord (BotToken lub GuildId) w appsettings.");
        }

        // 1. Utworzenie kanału głosowego (type = 2 oznacza GUILD_VOICE)
        var channelPayload = JsonSerializer.Serialize(new {
            name = roomName,
            type = 2,
            user_limit = maxPlayers
        });

        var channelResponse = await _http.PostAsync(
            $"guilds/{_guildId}/channels",
            new StringContent(channelPayload, Encoding.UTF8, "application/json")
        );

        if (!channelResponse.IsSuccessStatusCode) {
            var error = await channelResponse.Content.ReadAsStringAsync();
            throw new Exception($"Błąd tworzenia kanału Discord ({channelResponse.StatusCode}): {error}");
        }

        using var channelDoc = JsonDocument.Parse(await channelResponse.Content.ReadAsStringAsync());
        var channelId = channelDoc.RootElement.GetProperty("id").GetString()!;

        // 2. Wygenerowanie zaproszenia do nowo utworzonego kanału (ważne przez 4 godziny)
        var invitePayload = JsonSerializer.Serialize(new {
            max_age = 14400,
            max_uses = maxPlayers + 2
        });

        var inviteResponse = await _http.PostAsync(
            $"channels/{channelId}/invites",
            new StringContent(invitePayload, Encoding.UTF8, "application/json")
        );

        if (!inviteResponse.IsSuccessStatusCode) {
            var error = await inviteResponse.Content.ReadAsStringAsync();
            throw new Exception($"Błąd generowania zaproszenia Discord ({inviteResponse.StatusCode}): {error}");
        }

        using var inviteDoc = JsonDocument.Parse(await inviteResponse.Content.ReadAsStringAsync());
        var inviteCode = inviteDoc.RootElement.GetProperty("code").GetString()!;

        return new DiscordRoomResult(channelId, $"https://discord.gg/{inviteCode}");
    }

    // Usuwa kanał głosowy po zakończeniu wspólnej sesji gry
    public async Task DeleteVoiceRoomAsync(string channelId) {
        if (string.IsNullOrWhiteSpace(_botToken) || string.IsNullOrWhiteSpace(channelId)) {
            return;
        }

        await _http.DeleteAsync($"channels/{channelId}");
    }
}