import uuid
from django.db import models
from django.contrib.auth.models import User

class Agent(models.Model):
    """
    Support Agent handling customer tickets.
    """
    ROLE_CHOICES = [
        ('TIER_1', 'Tier 1 Support'),
        ('TIER_2', 'Tier 2 Support'),
        ('MANAGER', 'Support Manager'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='TIER_1')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_role_display()})"


class Ticket(models.Model):
    """
    Customer support ticket capturing request detail, category, priority, status, and assignment.
    """
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('IN_PROGRESS', 'In Progress'),
        ('RESOLVED', 'Resolved'),
        ('CLOSED', 'Closed'),
    ]

    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]

    CATEGORY_CHOICES = [
        ('BILLING', 'Billing/Invoicing'),
        ('TECHNICAL', 'Technical Support'),
        ('ACCOUNT', 'Account Management'),
        ('GENERAL', 'General Inquiry'),
        ('UNCLASSIFIED', 'Unclassified'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OPEN')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='MEDIUM')
    category = models.CharField(max_length=25, choices=CATEGORY_CHOICES, default='UNCLASSIFIED')
    customer_name = models.CharField(max_length=100)
    customer_email = models.EmailField()
    customer_user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tickets'
    )
    assigned_agent = models.ForeignKey(
        Agent, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='assigned_tickets'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Ticket #{str(self.id)[:8]} - {self.title} ({self.status})"


class Message(models.Model):
    """
    Individual chat bubble/comment within a support ticket conversation.
    """
    SENDER_CHOICES = [
        ('CUSTOMER', 'Customer'),
        ('AGENT', 'Agent'),
        ('SYSTEM', 'System/AI'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name='messages')
    sender = models.CharField(max_length=20, choices=SENDER_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender} on Ticket #{str(self.ticket.id)[:8]} at {self.created_at}"


class AISuggestion(models.Model):
    """
    AI-generated analysis for a Ticket including priority classifications, suggested responses, and explanation logic.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ticket = models.OneToOneField(Ticket, on_delete=models.CASCADE, related_name='ai_suggestion')
    suggested_reply = models.TextField()
    confidence_score = models.FloatField(default=0.0)
    classification_reason = models.TextField(blank=True, null=True)
    sentiment = models.CharField(max_length=20, default='NEUTRAL')
    summary = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"AI Suggestion on Ticket #{str(self.ticket.id)[:8]} (Confidence: {self.confidence_score})"
