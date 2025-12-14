using BlogAPI.Entities;
using BlogAPI.Models;
using BlogAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BlogAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController(IAuthService authService) : ControllerBase
    {
        [HttpPost("register")]
        public async Task<ActionResult<User>> Register(UserDto request)
        {
            var user = await authService.RegisterAsync(request);
            if (user is null)
                return BadRequest("Username already exists.");

            return Ok(user);
        }

        [HttpPost("login")]
        public async Task<ActionResult<TokenResponseDto>> Login(UserDto request)
        {
            var result = await authService.LoginAsync(request);
            if (result is null)
                return BadRequest("Invalid username or password.");

            // Put refresh token into HttpOnly cookie
            SetRefreshTokenCookie(result.RefreshToken);

            // Only send access token to the frontend
            return Ok(new
            {
                accessToken = result.AccessToken
            });
        }

        [HttpPost("refresh-token")]
        public async Task<IActionResult> Refresh()
        {
            // 1. Get refresh token from HttpOnly cookie
            var refreshToken = Request.Cookies["refreshToken"];

            if (string.IsNullOrEmpty(refreshToken))
            {
                return Unauthorized("Refresh token missing");
            }

            // 2. Call service with DTO containing only refreshToken
            var tokens = await authService.RefreshTokensAsync(
                new RefreshTokenRequestDto { RefreshToken = refreshToken }
            );

            if (tokens is null)
            {
                // invalid or expired refresh token
                ClearRefreshTokenCookie();
                return Unauthorized("Invalid or expired refresh token");
            }

            // 3. Rotate refresh token cookie
            SetRefreshTokenCookie(tokens.RefreshToken);

            // 4. Return new access token (only)
            return Ok(new
            {
                accessToken = tokens.AccessToken
            });
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            ClearRefreshTokenCookie();
            // optional: also remove refresh token from DB through service
            return NoContent();
        }

        private void SetRefreshTokenCookie(string refreshToken)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,                       // require HTTPS in real deployment
                SameSite = SameSiteMode.None,      // or Lax depending on your setup
                Expires = DateTime.UtcNow.AddDays(1),
                Path = "/",
            };

            Response.Cookies.Append("refreshToken", refreshToken, cookieOptions);
        }

        private void ClearRefreshTokenCookie()
        {
            Response.Cookies.Delete("refreshToken", new CookieOptions
            {
                Path = "/"
            });
        }

        [Authorize]
        [HttpGet]
        public IActionResult AuthenticatedOnlyEndpoint()
        {
            return Ok("You are authenticated!");
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin-only")]
        public IActionResult AdminOnlyEndpoint()
        {
            return Ok("You are and admin!");
        }
    }
}
