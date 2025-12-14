using BlogAPI.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.RegularExpressions;

namespace BlogAPI.Services
{
    public class SlugService
    {
        public static string Slugify(string phrase)
        {
            string str = phrase.ToLowerInvariant();

            // Remove invalid chars
            str = Regex.Replace(str, @"[^a-z0-9\s-]", "");

            // Convert spaces to hyphens
            str = Regex.Replace(str, @"\s+", "-").Trim('-');

            // Ensure not too long
            str = str[..Math.Min(80, str.Length)];

            return str;
        }

        // Generates unique slug with increments
        public static async Task<string> GenerateUniqueSlug(string title, AppDbContext context)
        {
            string baseSlug = Slugify(title);
            string slug = baseSlug;
            int counter = 1;

            while (await context.Posts.AnyAsync(p => p.Slug == slug))
            {
                slug = $"{baseSlug}-{counter}";
                counter++;
            }

            return slug;
        }
    }
}
