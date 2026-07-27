from django.test import TestCase
from apps.tickets.models import Agent, Ticket, Message, AISuggestion
from apps.tickets.ai import BedrockAIService
from apps.analytics.analytics_engine import TicketAnalyticsEngine

class AISupportPortalTests(TestCase):
    """
    Test suite verifying AI classifications and Pandas analytics computations.
    """

    def setUp(self):
        # Create an Agent
        self.agent = Agent.objects.create(
            name="Alice Johnson", 
            email="alice@support.com", 
            role="TIER_1"
        )
        
        # Create a billing ticket
        self.ticket_billing = Ticket.objects.create(
            title="Subscription upgrade payment issue",
            description="I tried to charge my card to upgrade my subscription, but it was declined.",
            status="OPEN",
            priority="HIGH",
            category="UNCLASSIFIED",
            customer_name="Sarah Connor",
            customer_email="sarah@sky.net",
            assigned_agent=self.agent
        )
        
        # Create a customer message
        Message.objects.create(
            ticket=self.ticket_billing,
            sender="CUSTOMER",
            content="I tried to charge my card to upgrade my subscription, but it was declined."
        )

    def test_ai_mock_classification(self):
        """
        Verify that BedrockAIService correctly tags billing keywords as BILLING.
        """
        ai_service = BedrockAIService()
        result = ai_service.analyze_ticket(
            self.ticket_billing.title, 
            self.ticket_billing.description
        )
        
        self.assertEqual(result["category"], "BILLING")
        self.assertEqual(result["priority"], "HIGH")
        self.assertTrue("billing" in result["suggested_reply"].lower() or "subscription" in result["suggested_reply"].lower())

    def test_analytics_metrics_calculation(self):
        """
        Verify that TicketAnalyticsEngine compiles counts and daily trends.
        """
        # Run analytics calculations
        metrics = TicketAnalyticsEngine.get_dashboard_metrics()
        
        self.assertEqual(metrics["total_tickets"], 1)
        self.assertEqual(metrics["priority_distribution"]["HIGH"], 1)
        self.assertEqual(metrics["status_distribution"]["OPEN"], 1)
        self.assertEqual(metrics["agent_workloads"]["Alice Johnson"], 1)
        
        # Check average response time when no agent response exists
        self.assertEqual(metrics["average_response_time_hours"], 0.0)

    def test_analytics_response_time_calculation(self):
        """
        Verify that TicketAnalyticsEngine calculates response times when agent replies.
        """
        # Create an agent message 1 hour later
        import datetime
        from django.utils import timezone
        
        # Fetch ticket and message to simulate time delay
        ticket = self.ticket_billing
        
        # Add an agent response message
        msg = Message.objects.create(
            ticket=ticket,
            sender="AGENT",
            content="Hi Sarah, I have verified your card details."
        )
        
        # Overwrite timestamps directly in database to simulate a 2-hour delay
        created_time = timezone.now() - datetime.timedelta(hours=2)
        Ticket.objects.filter(id=ticket.id).update(created_at=created_time)
        Message.objects.filter(id=ticket.messages.first().id).update(created_at=created_time)
        
        # Verify average response time calculates as ~2 hours
        metrics = TicketAnalyticsEngine.get_dashboard_metrics()
        self.assertAlmostEqual(metrics["average_response_time_hours"], 2.0, places=1)


class AISupportAPIEndpointTests(TestCase):
    """
    Integration tests validating Version 1 REST API endpoint transactions.
    """

    def setUp(self):
        self.agent = Agent.objects.create(
            name="Alice Johnson", 
            email="alice@support.com", 
            role="TIER_1"
        )

    def test_create_ticket_triggers_ai(self):
        """
        Verify that creating a ticket via REST API automatically triggers 
        message generation and Bedrock mock analysis.
        """
        from django.urls import reverse
        import json

        url = reverse('ticket-list')
        data = {
            "title": "API returns 500 server error",
            "description": "We are getting HTTP 500 error when querying endpoints.",
            "customer_name": "Bob Miller",
            "customer_email": "bob@miller.com",
            "assigned_agent": str(self.agent.id)
        }
        
        response = self.client.post(url, data=json.dumps(data), content_type='application/json')
        self.assertEqual(response.status_code, 201)
        
        ticket_id = response.data["id"]
        ticket = Ticket.objects.get(id=ticket_id)
        
        # Verify ticket details auto-classified
        self.assertEqual(ticket.category, "TECHNICAL")
        self.assertEqual(ticket.priority, "URGENT")
        self.assertEqual(ticket.messages.count(), 1)
        self.assertEqual(ticket.messages.first().content, data["description"])
        
        # Verify AI suggested reply is attached
        self.assertTrue(hasattr(ticket, 'ai_suggestion'))
        self.assertEqual(ticket.ai_suggestion.confidence_score, 0.95)

    def test_dashboard_analytics_api(self):
        """
        Verify that the analytics endpoint returns compiled metrics.
        """
        from django.urls import reverse
        
        url = reverse('analytics-dashboard')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, 200)
        self.assertIn("total_tickets", response.data)
        self.assertIn("category_distribution", response.data)
        self.assertIn("average_response_time_hours", response.data)

