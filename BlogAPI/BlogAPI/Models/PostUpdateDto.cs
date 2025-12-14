namespace BlogAPI.Models
{
    public class PostUpdateDto
    {
        public string Title { get; set; } = default!;
        public string Content { get; set; } = default!;
        public bool IsPublished { get; set; }
    }
}
