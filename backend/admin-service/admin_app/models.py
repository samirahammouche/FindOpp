from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager


class AdminManager(BaseUserManager):
    """Custom manager to handle user creation using email instead of username."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class Admin(AbstractUser):
    username = None
    email = models.EmailField(unique=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    objects = AdminManager()

    def __str__(self):
        return self.email

    class Meta:
        db_table = 'admins'


class JournalActivite(models.Model):
    """Audit log for all moderation actions."""

    ACTION_CHOICES = (
        ('VALIDATE_ORGANIZER', 'Validate Organizer'),
        ('REJECT_ORGANIZER', 'Reject Organizer'),
        ('SUSPEND_ORGANIZER', 'Suspend Organizer'),
        ('REACTIVATE_ORGANIZER', 'Reactivate Organizer'),
        ('APPROVE_EVENT', 'Approve Event'),
        ('REJECT_EVENT', 'Reject Event'),
    )

    TARGET_CHOICES = (
        ('ORGANIZER', 'Organizer'),
        ('EVENT', 'Event'),
    )

    # The admin lives in auth-service, so we store its id and email
    # (copied from the JWT) instead of a ForeignKey.
    admin_user_id = models.IntegerField(default=0)
    admin_email = models.EmailField(blank=True, default='')

    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    target_type = models.CharField(max_length=20, choices=TARGET_CHOICES)

    # ID of the Organizer or Event in another service (no ForeignKey)
    target_id = models.IntegerField()

    details = models.TextField(blank=True, null=True)
    date_action = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.admin_email} - {self.action} - {self.target_type} {self.target_id}"

    class Meta:
        db_table = 'journal_activite'
        ordering = ['-date_action']