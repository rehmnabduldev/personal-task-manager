using Microsoft.AspNetCore.Hosting;
using Volo.Abp;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddApplication<TaskManagerModule>();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins("http://localhost:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();
app.InitializeApplication();
app.UseRouting();
app.UseCors();
app.UseConfiguredEndpoints();
app.Run();
