using System.Text.Json;
using System.Text.Json.Serialization;

public class TaskStore
{
    private readonly SemaphoreSlim _lock = new(1, 1);
    private readonly string _path;
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    public TaskStore(IHostEnvironment environment)
        => _path = Path.Combine(environment.ContentRootPath, "App_Data", "tasks.json");

    public async Task<List<TaskDto>> ReadAsync()
    {
        await _lock.WaitAsync();
        try
        {
            if (!File.Exists(_path)) return [];
            await using var stream = File.OpenRead(_path);
            return await JsonSerializer.DeserializeAsync<List<TaskDto>>(stream, JsonOptions) ?? [];
        }
        finally { _lock.Release(); }
    }

    public async Task WriteAsync(List<TaskDto> tasks)
    {
        await _lock.WaitAsync();
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(_path)!);
            var tempPath = _path + ".tmp";
            await using (var stream = File.Create(tempPath))
                await JsonSerializer.SerializeAsync(stream, tasks, JsonOptions);
            File.Move(tempPath, _path, true);
        }
        finally { _lock.Release(); }
    }
}
