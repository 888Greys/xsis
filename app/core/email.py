"""
Email utilities for sending verification and notification emails
"""
import asyncio
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from jinja2 import Template

from app.config import settings


class EmailService:
    """Email service for sending various types of emails"""
    
    def __init__(self):
        self.smtp_host = settings.smtp_host
        self.smtp_port = settings.smtp_port
        self.smtp_username = settings.smtp_username
        self.smtp_password = settings.smtp_password
        self.from_email = settings.from_email
    
    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """
        Send an email using SMTP
        """
        try:
            # Create message
            message = MIMEMultipart("alternative")
            message["Subject"] = subject
            message["From"] = self.from_email
            message["To"] = to_email
            
            # Add text content if provided
            if text_content:
                text_part = MIMEText(text_content, "plain")
                message.attach(text_part)
            
            # Add HTML content
            html_part = MIMEText(html_content, "html")
            message.attach(html_part)
            
            # Send email
            await aiosmtplib.send(
                message,
                hostname=self.smtp_host,
                port=self.smtp_port,
                start_tls=True,
                username=self.smtp_username,
                password=self.smtp_password,
            )
            
            return True
            
        except Exception as e:
            print(f"Failed to send email: {e}")
            return False
    
    async def send_verification_email(self, to_email: str, username: str, token: str) -> bool:
        """
        Send email verification email
        """
        verification_url = f"http://{settings.domain}/verify-email?token={token}"
        
        html_template = Template("""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Verify Your Email - Anonymous Forum</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2c3e50; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f8f9fa; }
                .button { 
                    display: inline-block; 
                    padding: 12px 24px; 
                    background: #3498db; 
                    color: white; 
                    text-decoration: none; 
                    border-radius: 5px; 
                    margin: 20px 0;
                }
                .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to Anonymous Forum</h1>
                </div>
                <div class="content">
                    <h2>Hello {{ username }}!</h2>
                    <p>Thank you for registering with our anonymous forum. To complete your registration and activate your account, please verify your email address by clicking the button below:</p>
                    
                    <a href="{{ verification_url }}" class="button">Verify Email Address</a>
                    
                    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                    <p><a href="{{ verification_url }}">{{ verification_url }}</a></p>
                    
                    <p><strong>Important:</strong> This verification link will expire in 24 hours for security reasons.</p>
                    
                    <p>If you didn't create an account with us, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                    <p>&copy; 2024 Anonymous Forum. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """)
        
        text_template = Template("""
        Welcome to Anonymous Forum!
        
        Hello {{ username }}!
        
        Thank you for registering with our anonymous forum. To complete your registration and activate your account, please verify your email address by visiting this link:
        
        {{ verification_url }}
        
        Important: This verification link will expire in 24 hours for security reasons.
        
        If you didn't create an account with us, please ignore this email.
        
        ---
        This is an automated message. Please do not reply to this email.
        © 2024 Anonymous Forum. All rights reserved.
        """)
        
        html_content = html_template.render(
            username=username,
            verification_url=verification_url
        )
        
        text_content = text_template.render(
            username=username,
            verification_url=verification_url
        )
        
        return await self.send_email(
            to_email=to_email,
            subject="Verify Your Email - Anonymous Forum",
            html_content=html_content,
            text_content=text_content
        )
    
    async def send_password_reset_email(self, to_email: str, username: str, token: str) -> bool:
        """
        Send password reset email
        """
        reset_url = f"http://{settings.domain}/reset-password?token={token}"
        
        html_template = Template("""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Password Reset - Anonymous Forum</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #e74c3c; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f8f9fa; }
                .button { 
                    display: inline-block; 
                    padding: 12px 24px; 
                    background: #e74c3c; 
                    color: white; 
                    text-decoration: none; 
                    border-radius: 5px; 
                    margin: 20px 0;
                }
                .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
                .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Password Reset Request</h1>
                </div>
                <div class="content">
                    <h2>Hello {{ username }}!</h2>
                    <p>We received a request to reset your password for your Anonymous Forum account.</p>
                    
                    <div class="warning">
                        <strong>Security Notice:</strong> If you didn't request this password reset, please ignore this email. Your account is still secure.
                    </div>
                    
                    <p>To reset your password, click the button below:</p>
                    
                    <a href="{{ reset_url }}" class="button">Reset Password</a>
                    
                    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                    <p><a href="{{ reset_url }}">{{ reset_url }}</a></p>
                    
                    <p><strong>Important:</strong> This password reset link will expire in 1 hour for security reasons.</p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                    <p>&copy; 2024 Anonymous Forum. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """)
        
        html_content = html_template.render(
            username=username,
            reset_url=reset_url
        )
        
        return await self.send_email(
            to_email=to_email,
            subject="Password Reset - Anonymous Forum",
            html_content=html_content
        )


# Global email service instance
email_service = EmailService()