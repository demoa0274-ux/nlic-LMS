using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace AuthDemo.Api.Services;

public class EmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendAsync(
        string to,
        string subject,
        string htmlBody,
        CancellationToken cancellationToken = default,
        string? replyTo = null)
    {
        var host = _configuration["EmailSettings:Host"];
        var portValue = _configuration["EmailSettings:Port"];
        var username = _configuration["EmailSettings:UserName"];
        var password = _configuration["EmailSettings:Password"];
        var fromName = _configuration["EmailSettings:FromName"] ?? "Library System";
        var fromEmail = _configuration["EmailSettings:FromEmail"];

        if (string.IsNullOrWhiteSpace(host))
            throw new InvalidOperationException("EmailSettings:Host is missing.");

        if (string.IsNullOrWhiteSpace(fromEmail))
            throw new InvalidOperationException("EmailSettings:FromEmail is missing.");

        if (string.IsNullOrWhiteSpace(username))
            throw new InvalidOperationException("EmailSettings:UserName is missing.");

        if (string.IsNullOrWhiteSpace(password))
            throw new InvalidOperationException("EmailSettings:Password is missing.");

        if (!int.TryParse(portValue, out var port))
            port = 587;

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(fromName, fromEmail));
        message.To.Add(MailboxAddress.Parse(to));
        message.Subject = subject;

        if (!string.IsNullOrWhiteSpace(replyTo))
        {
            message.ReplyTo.Add(MailboxAddress.Parse(replyTo));
        }

        message.Body = new BodyBuilder
        {
            HtmlBody = htmlBody
        }.ToMessageBody();

        using var client = new SmtpClient();

        _logger.LogInformation("Connecting to SMTP server {Host}:{Port}", host, port);

        await client.ConnectAsync(host, port, SecureSocketOptions.StartTls, cancellationToken);

        _logger.LogInformation("Authenticating SMTP user {UserName}", username);

        await client.AuthenticateAsync(username, password, cancellationToken);

        await client.SendAsync(message, cancellationToken);
        await client.DisconnectAsync(true, cancellationToken);

        _logger.LogInformation("Email sent successfully to {To}", to);
    }
}
