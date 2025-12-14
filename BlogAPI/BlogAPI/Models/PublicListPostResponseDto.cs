namespace BlogAPI.Models
{
    public class PublicListPostResponseDto
    {
        public Guid Id { get; set; }
        public string Slug { get; set; }
        public string Title { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
