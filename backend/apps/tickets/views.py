from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import viewsets, status, generics, mixins
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.contrib.auth.models import User
from .models import Agent, Ticket, Message, AISuggestion
from .serializers import (
    AgentSerializer, TicketListSerializer, TicketDetailSerializer,
    MessageSerializer, AISuggestionSerializer, UserRegisterSerializer
)
from .ai import BedrockAIService


class RegisterView(generics.CreateAPIView):
    """Customer self-registration endpoint — open to all."""
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = UserRegisterSerializer


class MeView(generics.RetrieveAPIView):
    """Return the authenticated user's profile info."""
    permission_classes = [IsAuthenticated]

    def retrieve(self, request, *args, **kwargs):
        user = request.user
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
        })


class AgentViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Agent.objects.all()
    serializer_class = AgentSerializer


class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all().order_by('-created_at')
    permission_classes = [AllowAny]

    def get_serializer_class(self):
        if self.action == 'list':
            return TicketListSerializer
        return TicketDetailSerializer

    def perform_create(self, serializer):
        """Save ticket and auto-link to authenticated customer user if present."""
        customer_user = self.request.user if self.request.user.is_authenticated else None
        ticket = serializer.save(customer_user=customer_user)

        # Auto-generate the initial CUSTOMER message from the description
        Message.objects.create(
            ticket=ticket,
            sender='CUSTOMER',
            content=ticket.description
        )

        # Trigger Bedrock AI enrichment
        try:
            ai_service = BedrockAIService()
            ai_result = ai_service.analyze_ticket(ticket.title, ticket.description)
            ticket.category = ai_result.get("category", "UNCLASSIFIED")
            ticket.priority = ai_result.get("priority", "MEDIUM")
            ticket.save()
            AISuggestion.objects.create(
                ticket=ticket,
                suggested_reply=ai_result.get("suggested_reply", ""),
                confidence_score=ai_result.get("confidence_score", 0.0),
                classification_reason=ai_result.get("classification_reason", ""),
                sentiment=ai_result.get("sentiment", "NEUTRAL"),
                summary=ai_result.get("summary", "")
            )
        except Exception as e:
            AISuggestion.objects.create(
                ticket=ticket,
                suggested_reply="AI suggestions are temporarily unavailable.",
                confidence_score=0.0,
                classification_reason=f"Failed to execute Bedrock analysis: {str(e)}",
                sentiment="NEUTRAL",
                summary="Fallback applied due to Bedrock failure."
            )

    @action(detail=True, methods=['post'], url_path='suggest-reply')
    def suggest_reply(self, request, pk=None):
        """Manually regenerate an AWS Bedrock AI suggested reply."""
        ticket = self.get_object()
        conversation = ticket.messages.all()
        history = "\n".join([f"{msg.sender}: {msg.content}" for msg in conversation])
        context = f"Ticket Title: {ticket.title}\nConversation History:\n{history}"
        tone = request.data.get('tone', 'PROFESSIONAL').upper()
        try:
            ai_service = BedrockAIService()
            ai_result = ai_service.analyze_ticket(ticket.title, context, tone=tone)
            suggestion, _ = AISuggestion.objects.update_or_create(
                ticket=ticket,
                defaults={
                    "suggested_reply": ai_result.get("suggested_reply", ""),
                    "confidence_score": ai_result.get("confidence_score", 0.95),
                    "classification_reason": f"Manually updated ({tone}) at {timezone.now().strftime('%Y-%m-%d %H:%M:%S')}",
                    "sentiment": ai_result.get("sentiment", "NEUTRAL"),
                    "summary": ai_result.get("summary", "")
                }
            )
            return Response(AISuggestionSerializer(suggestion).data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"Failed to regenerate suggested response: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], url_path='update-status')
    def update_status(self, request, pk=None):
        """Convenience action to update ticket status."""
        ticket = self.get_object()
        new_status = request.data.get('status')
        valid = [s[0] for s in Ticket.STATUS_CHOICES]
        if not new_status or new_status not in valid:
            return Response(
                {"error": f"Invalid status. Choose from: {valid}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        ticket.status = new_status
        ticket.save()
        return Response(TicketDetailSerializer(ticket).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='assign')
    def assign_agent(self, request, pk=None):
        """Assign or unassign a support agent to this ticket."""
        ticket = self.get_object()
        agent_id = request.data.get('agent_id')
        if agent_id:
            try:
                agent = Agent.objects.get(pk=agent_id)
                ticket.assigned_agent = agent
            except Agent.DoesNotExist:
                return Response({"error": "Agent not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            ticket.assigned_agent = None
        ticket.save()
        return Response(TicketDetailSerializer(ticket).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['get', 'post'], url_path='messages')
    def messages_action(self, request, pk=None):
        """List or create messages for a specific ticket."""
        ticket = self.get_object()
        if request.method == 'GET':
            msgs = ticket.messages.all().order_by('created_at')
            return Response(MessageSerializer(msgs, many=True).data)
        serializer = MessageSerializer(data={**request.data, 'ticket': str(ticket.id)})
        if serializer.is_valid():
            msg = serializer.save(ticket=ticket)
            ticket.updated_at = timezone.now()
            ticket.save()
            return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MyTicketsViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet
):
    """
    Customer-scoped endpoint: only returns tickets belonging to the
    authenticated customer. POST creates a ticket linked to their account.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = TicketListSerializer

    def get_queryset(self):
        return Ticket.objects.filter(
            customer_user=self.request.user
        ).order_by('-created_at')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return TicketDetailSerializer
        return TicketListSerializer

    def create(self, request, *args, **kwargs):
        """Customer submits a new ticket — auto-links to their account."""
        title = request.data.get('title', '').strip()
        description = request.data.get('description', '').strip()
        if not title or not description:
            return Response(
                {'error': 'title and description are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        # Build ticket directly so we control all fields
        ticket = Ticket.objects.create(
            title=title,
            description=description,
            customer_name=request.user.get_full_name() or request.user.username,
            customer_email=request.user.email,
            customer_user=request.user,
            status='OPEN',
            priority='MEDIUM',
            category='UNCLASSIFIED',
        )
        # Initial customer message
        Message.objects.create(
            ticket=ticket, sender='CUSTOMER', content=description
        )
        # AI enrichment
        try:
            ai_service = BedrockAIService()
            ai_result = ai_service.analyze_ticket(ticket.title, ticket.description)
            ticket.category = ai_result.get('category', 'UNCLASSIFIED')
            ticket.priority = ai_result.get('priority', 'MEDIUM')
            ticket.save()
            AISuggestion.objects.create(
                ticket=ticket,
                suggested_reply=ai_result.get('suggested_reply', ''),
                confidence_score=ai_result.get('confidence_score', 0.0),
                classification_reason=ai_result.get('classification_reason', ''),
                sentiment=ai_result.get('sentiment', 'NEUTRAL'),
                summary=ai_result.get('summary', '')
            )
        except Exception as e:
            AISuggestion.objects.create(
                ticket=ticket,
                suggested_reply='Our team will review your ticket shortly.',
                confidence_score=0.0,
                classification_reason=str(e),
                sentiment='NEUTRAL',
                summary='Fallback applied due to Bedrock failure.'
            )
        return Response(TicketDetailSerializer(ticket).data, status=status.HTTP_201_CREATED)


class MessageViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Message.objects.all()
    serializer_class = MessageSerializer

    def perform_create(self, serializer):
        message = serializer.save()
        ticket = message.ticket
        ticket.updated_at = timezone.now()
        ticket.save()
