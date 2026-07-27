from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import Agent, Ticket, Message, AISuggestion


class UserRegisterSerializer(serializers.ModelSerializer):
    """Handles new customer registration with password confirmation."""
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True, label='Confirm Password')
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password2']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({"email": "An account with this email already exists."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user



class AgentSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    
    class Meta:
        model = Agent
        fields = ['id', 'name', 'email', 'role', 'role_display', 'created_at']


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['id', 'ticket', 'sender', 'content', 'created_at']
        read_only_fields = ['id', 'created_at']


class AISuggestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AISuggestion
        fields = ['id', 'ticket', 'suggested_reply', 'confidence_score', 'classification_reason', 'sentiment', 'summary', 'created_at']
        read_only_fields = ['id', 'created_at']


class TicketDetailSerializer(serializers.ModelSerializer):
    """
    Detailed Ticket serializer displaying inline nested conversation messages and AI predictions.
    """
    messages = MessageSerializer(many=True, read_only=True)
    ai_suggestion = AISuggestionSerializer(read_only=True)
    assigned_agent_details = AgentSerializer(source='assigned_agent', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id', 'title', 'description', 'status', 'status_display', 
            'priority', 'priority_display', 'category', 'category_display', 
            'customer_name', 'customer_email', 'assigned_agent', 
            'assigned_agent_details', 'messages', 'ai_suggestion', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'ai_suggestion']


class TicketListSerializer(serializers.ModelSerializer):
    """
    Compact Ticket representation optimized for dashboard rendering.
    """
    assigned_agent_name = serializers.CharField(source='assigned_agent.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    ai_confidence = serializers.FloatField(source='ai_suggestion.confidence_score', read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id', 'title', 'status', 'status_display', 'priority', 'priority_display', 
            'category', 'category_display', 'customer_name', 'customer_email',
            'assigned_agent', 'assigned_agent_name', 'ai_confidence', 'created_at'
        ]
