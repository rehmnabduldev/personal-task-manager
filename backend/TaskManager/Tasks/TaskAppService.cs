using Volo.Abp.Application.Services;

public class TasksAppService : ApplicationService
{
    private readonly TaskStore _store;

    public TasksAppService(TaskStore store) => _store = store;

    public async Task<List<TaskDto>> GetListAsync()
        => (await _store.ReadAsync()).OrderBy(task => task.IsCompleted).ThenBy(task => task.DueDate).ThenByDescending(task => task.CreationTime).ToList();

    public async Task<TaskDto> CreateAsync(CreateTaskDto input)
    {
        var tasks = await _store.ReadAsync();
        var task = new TaskDto
        {
            Id = Guid.NewGuid(),
            Title = input.Title.Trim(),
            Notes = input.Notes.Trim(),
            DueDate = input.DueDate,
            CreationTime = DateTime.UtcNow
        };
        tasks.Add(task);
        await _store.WriteAsync(tasks);
        return task;
    }

    public async Task<TaskDto> UpdateAsync(Guid id, UpdateTaskDto input)
    {
        var tasks = await _store.ReadAsync();
        var task = tasks.FirstOrDefault(item => item.Id == id);
        if (task is null) throw new Volo.Abp.Domain.Entities.EntityNotFoundException(typeof(TaskDto), id);
        task.Title = input.Title.Trim();
        task.Notes = input.Notes.Trim();
        task.DueDate = input.DueDate;
        task.IsCompleted = input.IsCompleted;
        await _store.WriteAsync(tasks);
        return task;
    }

    public async Task DeleteAsync(Guid id)
    {
        var tasks = await _store.ReadAsync();
        if (tasks.RemoveAll(item => item.Id == id) == 0)
            throw new Volo.Abp.Domain.Entities.EntityNotFoundException(typeof(TaskDto), id);
        await _store.WriteAsync(tasks);
    }

    public async Task<TaskDto> SetCompletedAsync(Guid id, bool completed)
    {
        var tasks = await _store.ReadAsync();
        var task = tasks.FirstOrDefault(item => item.Id == id);
        if (task is null) throw new Volo.Abp.Domain.Entities.EntityNotFoundException(typeof(TaskDto), id);
        task.IsCompleted = completed;
        await _store.WriteAsync(tasks);
        return task;
    }
}
