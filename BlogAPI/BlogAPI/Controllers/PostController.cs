using BlogAPI.Data;
using BlogAPI.Entities;
using BlogAPI.Models;
using BlogAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security.Claims;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace BlogAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PostController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PostController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Post
        [Authorize]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Post>>> GetPosts()
        {
            return await _context.Posts.ToListAsync();

            

        }

        // GET: api/Post/5
        [Authorize]
        [HttpGet("{id}")]
        public async Task<ActionResult<Post>> GetPost(Guid id)
        {
            var post = await _context.Posts.FindAsync(id);

            if (post == null)
            {
                return NotFound();
            }

            return post;
        }

        [Authorize]
        [HttpGet("list")]
        public async Task<ActionResult<IEnumerable<ListPostResponseDto>>> GetPostsList()
        {
            var posts = await _context.Posts
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new ListPostResponseDto
                {
                    Id = p.Id,
                    Slug = p.Slug,
                    Title = p.Title,
                    IsPublished = p.IsPublished,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }


        // PUT: api/Post/5
        [Authorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> PutPost(Guid id, PostUpdateDto request)
        {
            // Load the existing post from the database
            var post = await _context.Posts.FindAsync(id);

            if (post == null)
            {
                return NotFound();
            }

            string autoSlug = Regex.Replace(request.Title.Trim().ToLower(), @"\s+", "-");

            // Map allowed fields from DTO to entity
            post.Title = request.Title;
            post.Slug = autoSlug;
            post.Content = request.Content;
            post.IsPublished = request.IsPublished;
            post.UpdatedAt = DateTime.UtcNow;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                // Double-check if the post still exists
                if (!PostExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }
            return NoContent();
        }

        
        // POST: api/Post
        [Authorize]
        [HttpPost]
        public async Task<ActionResult<Post>> PostPost(PostCreateDto request)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (userId == null)
            {
                return Unauthorized("Invalid token");
            }

            string autoSlug = await SlugService.GenerateUniqueSlug(request.Title, _context);

            var post = new Post
            {
                Title = request.Title,
                Slug = autoSlug,
                Content = request.Content,
                IsPublished = request.IsPublished,
                AuthorId = Guid.Parse(userId),
                CreatedAt = DateTime.UtcNow
            };

            

            
            _context.Posts.Add(post);
            await _context.SaveChangesAsync();
            return CreatedAtAction("GetPost", new { id = post.Id }, post);
        }

        // DELETE: api/Post/5
        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePost(Guid id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null)
            {
                return NotFound();
            }

            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("public/list")]
        public async Task<ActionResult<IEnumerable<ListPostResponseDto>>> GetPublicPostsList()
        {
            var posts = await _context.Posts
                .Where(p => p.IsPublished == true)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PublicListPostResponseDto
                {
                    Id = p.Id,
                    Slug = p.Slug,
                    Title = p.Title,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }

        //Get Public Post by Slug
        [HttpGet("public/{slug}")]
        public async Task<ActionResult<IEnumerable<PublicPostResponseDto>>> GetPublicPost(string slug)
        {

            var post = await _context.Posts
           .Where(p => p.Slug == slug && p.IsPublished)
           .Select(p => new PublicPostResponseDto
           {
               Id = p.Id,
               Slug = p.Slug,
               Title = p.Title,
               Content = p.Content,
               CreatedAt = p.CreatedAt
           })
           .FirstOrDefaultAsync();

            return Ok(post);
        }

        private bool PostExists(Guid id)
        {
            return _context.Posts.Any(e => e.Id == id);
        }
    }
}
