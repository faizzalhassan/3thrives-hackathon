using Microsoft.AspNetCore.Mvc;
using SmartFinance.Api.DTOs.Auth;
using SmartFinance.Core.Interfaces;
using SmartFinance.Core.Services;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IJwtTokenService _tokenService;

    public AuthController(
        IAuthService authService,
        IJwtTokenService tokenService)
    {
        _authService = authService;
        _tokenService = tokenService;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var user = await _authService.RegisterAsync(
                request.FullName,
                request.Email,
                request.Password,
                cancellationToken);

            var (token, expiresAt) = _tokenService.GenerateToken(user);

            return Ok(new AuthResponse(
                token,
                expiresAt,
                new UserResponse(user.Id, user.FullName, user.Email, user.Role)));
        }
        catch (DuplicateEmailException)
        {
            return Conflict(new { message = "An account with this email already exists." });
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var user = await _authService.LoginAsync(
            request.Email,
            request.Password,
            cancellationToken);

        if (user is null)
            return Unauthorized(new { message = "Invalid email or password." });

        var (token, expiresAt) = _tokenService.GenerateToken(user);

        return Ok(new AuthResponse(
            token,
            expiresAt,
            new UserResponse(user.Id, user.FullName, user.Email, user.Role)));
    }
}
