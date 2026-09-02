import os
import smtplib
from email.message import EmailMessage


def send_password_reset_email(recipient: str, reset_url: str) -> bool:
    """使用环境变量中的 SMTP 配置发送密码重置邮件。"""
    host = os.getenv("SMTP_HOST")
    port = int(os.getenv("SMTP_PORT", "587"))
    username = os.getenv("SMTP_USERNAME")
    password = os.getenv("SMTP_PASSWORD")
    sender = os.getenv("SMTP_FROM", username)

    # 本地开发未配置 SMTP 时交由接口返回调试链接
    if not all([host, username, password, sender]):
        return False

    message = EmailMessage()
    message["Subject"] = "Reset your KidneyCare AI password"
    message["From"] = sender
    message["To"] = recipient
    message.set_content(
        "Use the link below to reset your password. "
        "This link expires in 15 minutes.\n\n"
        f"{reset_url}\n"
    )

    with smtplib.SMTP(host, port, timeout=10) as smtp:
        smtp.starttls()
        smtp.login(username, password)
        smtp.send_message(message)

    return True
