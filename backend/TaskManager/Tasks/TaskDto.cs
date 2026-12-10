using System.ComponentModel.DataAnnotations;

public class TaskDto
{
    public Guid Id { get; set; }

    [Required, StringLength(120, MinimumLength = 1)]
    public string Title { get; set; } = "";

    [StringLength(1000)]
    public string Notes { get; set; } = "";

    public DateOnly? DueDate { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime CreationTime { get; set; }
}

public class CreateTaskDto
{
    [Required, StringLength(120, MinimumLength = 1)]
    public string Title { get; set; } = "";

    [StringLength(1000)]
    public string Notes { get; set; } = "";

    public DateOnly? DueDate { get; set; }
}

public class UpdateTaskDto : CreateTaskDto
{
    public bool IsCompleted { get; set; }
}
