namespace BlogAPI.Models
{
    public class PostCreateDto
    {
        public string Title { get; set; } = default!;
        public string Content { get; set; } = default!;
        public bool IsPublished { get; set; }
    }
}
