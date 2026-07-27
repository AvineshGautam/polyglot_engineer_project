from django.contrib import admin
from .models import Agent, Ticket, Message, AISuggestion

class MessageInline(admin.TabularInline):
    model = Message
    extra = 1
    readonly_fields = ('created_at',)

class AISuggestionInline(admin.StackedInline):
    model = AISuggestion
    extra = 0
    readonly_fields = ('created_at',)

@admin.register(Agent)
class AgentAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'email', 'role', 'created_at')
    list_filter = ('role',)
    search_fields = ('name', 'email')

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'status', 'priority', 'category', 'customer_name', 'assigned_agent', 'created_at')
    list_filter = ('status', 'priority', 'category', 'created_at')
    search_fields = ('title', 'description', 'customer_name', 'customer_email')
    inlines = [MessageInline, AISuggestionInline]

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'ticket', 'sender', 'created_at')
    list_filter = ('sender', 'created_at')
    search_fields = ('content', 'ticket__title')

@admin.register(AISuggestion)
class AISuggestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'ticket', 'confidence_score', 'created_at')
    list_filter = ('confidence_score', 'created_at')
    search_fields = ('suggested_reply', 'classification_reason')
