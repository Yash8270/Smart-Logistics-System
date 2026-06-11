package com.logistics.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    public void sendPasswordResetEmail(String to, String resetUrl) {
        if (mailSender == null || fromEmail == null || fromEmail.isEmpty()) {
            // Fallback to console if SMTP is not configured properly
            logger.warn("SMTP is not configured. Falling back to console logging.");
            logger.info("==========================================================");
            logger.info("MOCK EMAIL SENT TO: {}", to);
            logger.info("SUBJECT: Reset Your Password");
            logger.info("Click the link below to reset your password:");
            logger.info(resetUrl);
            logger.info("==========================================================");
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            // Use true to indicate multipart/html message
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject("LogiRoute: Reset Your Password");
            
            String htmlContent = buildHtmlEmail(resetUrl);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            logger.info("Password reset email successfully sent to {}", to);
        } catch (Exception e) {
            logger.error("Failed to send password reset email to {}: {}", to, e.getMessage());
            throw new RuntimeException("Failed to send email. Please check your SMTP configuration.");
        }
    }

    private String buildHtmlEmail(String resetUrl) {
        return "<!DOCTYPE html>"
             + "<html>"
             + "<head>"
             + "<style>"
             + "  body { font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; }"
             + "  .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0; }"
             + "  .header { background-color: #0369a1; padding: 30px 20px; text-align: center; }"
             + "  .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; }"
             + "  .content { padding: 40px 30px; color: #334155; line-height: 1.6; font-size: 16px; }"
             + "  .content p { margin-bottom: 20px; }"
             + "  .button-container { text-align: center; margin: 35px 0; }"
             + "  .button { display: inline-block; background-color: #0284c7; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px -1px rgba(2, 132, 199, 0.4); transition: background-color 0.2s; }"
             + "  .button:hover { background-color: #0369a1; }"
             + "  .warning { font-size: 14px; color: #64748b; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; }"
             + "  .footer { background-color: #f1f5f9; padding: 20px; text-align: center; color: #94a3b8; font-size: 13px; }"
             + "</style>"
             + "</head>"
             + "<body>"
             + "  <div class='container'>"
             + "    <div class='header'>"
             + "      <h1>LogiRoute</h1>"
             + "    </div>"
             + "    <div class='content'>"
             + "      <p>Hello,</p>"
             + "      <p>We received a request to reset the password for your LogiRoute account. If you made this request, please click the button below to securely set a new password:</p>"
             + "      <div class='button-container'>"
             + "        <a href='" + resetUrl + "' class='button'>Reset Password</a>"
             + "      </div>"
             + "      <p class='warning'>If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>"
             + "      <p>Best regards,<br><strong>The LogiRoute Team</strong></p>"
             + "    </div>"
             + "    <div class='footer'>"
             + "      &copy; " + java.time.Year.now().getValue() + " Smart Logistics System. All rights reserved."
             + "    </div>"
             + "  </div>"
             + "</body>"
             + "</html>";
    }
}
