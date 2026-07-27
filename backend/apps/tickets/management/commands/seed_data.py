from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from apps.tickets.models import Agent, Ticket, Message, AISuggestion
import uuid

class Command(BaseCommand):
    help = 'Seeds initial support agents, customer tickets, messages, and mock AI suggestions.'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.WARNING("Clearing database..."))
        AISuggestion.objects.all().delete()
        Message.objects.all().delete()
        Ticket.objects.all().delete()
        Agent.objects.all().delete()
        
        # Clear superuser if exists
        User.objects.filter(username="admin").delete()

        self.stdout.write(self.style.SUCCESS("Creating Django superuser..."))
        User.objects.create_superuser(
            username="admin", 
            email="admin@support.com", 
            password="admin_secure_123"
        )
        self.stdout.write(self.style.SUCCESS("Superuser created (admin / admin_secure_123)"))

        self.stdout.write(self.style.WARNING("Seeding agents..."))
        agents = [
            Agent(name="Alice Johnson", email="alice@support.com", role="TIER_1"),
            Agent(name="Bob Miller", email="bob@support.com", role="TIER_2"),
            Agent(name="Charlie Davis", email="charlie@support.com", role="MANAGER"),
        ]
        Agent.objects.bulk_create(agents)
        
        # Reload agents to get their generated UUIDs
        alice = Agent.objects.get(email="alice@support.com")
        bob = Agent.objects.get(email="bob@support.com")
        charlie = Agent.objects.get(email="charlie@support.com")

        self.stdout.write(self.style.SUCCESS(f"Seeded {Agent.objects.count()} agents."))

        self.stdout.write(self.style.WARNING("Seeding tickets & conversations..."))
        
        # Ticket 1 (Billing)
        t1 = Ticket.objects.create(
            title="Unable to process subscription payment for upgraded tier",
            description="Hello, I tried upgrading to the Professional plan using my Visa card ending in 4242, but the transaction was declined. I have confirmed funds are available. Please help ASAP.",
            status="OPEN",
            priority="HIGH",
            category="BILLING",
            customer_name="Sarah Connor",
            customer_email="sarah.connor@sky.net",
            assigned_agent=alice
        )
        
        Message.objects.create(
            ticket=t1,
            sender="CUSTOMER",
            content="Hello, I tried upgrading to the Professional plan using my Visa card ending in 4242, but the transaction was declined. I have confirmed funds are available. Please help ASAP."
        )
        
        AISuggestion.objects.create(
            ticket=t1,
            suggested_reply="Hi Sarah, thank you for reaching out. We apologize for the inconvenience. I have reviewed your account and it appears our payment gateway flagged the transaction as potentially out of country. I have whitelisted your account for the next 24 hours. Could you please attempt the transaction again?",
            confidence_score=0.92,
            classification_reason="Ticket references payment decline, credit card details, and upgrade subscription. Categorized as BILLING with high priority."
        )

        # Ticket 2 (Technical)
        t2 = Ticket.objects.create(
            title="REST API returning 500 error on customer endpoint",
            description="We are experiencing a 500 Internal Server Error when firing GET requests to /api/v1/customers/f3b89. The payload works for other IDs. Below is our stack trace...",
            status="IN_PROGRESS",
            priority="URGENT",
            category="TECHNICAL",
            customer_name="John Doe",
            customer_email="john.doe@techcorp.io",
            assigned_agent=bob
        )
        
        Message.objects.create(
            ticket=t2,
            sender="CUSTOMER",
            content="We are experiencing a 500 Internal Server Error when firing GET requests to /api/v1/customers/f3b89. The payload works for other IDs. Below is our stack trace..."
        )
        
        Message.objects.create(
            ticket=t2,
            sender="AGENT",
            content="Hi John, I am investigating this. It looks like a database integrity issue with customer ID f3b89 having null values in a required billing column. Let me update the DB and verify."
        )
        
        AISuggestion.objects.create(
            ticket=t2,
            suggested_reply="Dear John, we are investigating the 500 server error on the endpoint. It appears that customer resource f3b89 is missing a corresponding entry in the account table, throwing a NullPointerException in our backend handler. Our engineering team is currently fixing the migration anomaly.",
            confidence_score=0.88,
            classification_reason="Ticket contains API HTTP 500, endpoint URLs, Stacktrace, and database references. Categorized as TECHNICAL with urgent priority."
        )

        # Ticket 3 (Account Management)
        t3 = Ticket.objects.create(
            title="Change primary account owner request",
            description="Our CEO has departed. We need to transfer ownership of the organization account from ceo@oldcorp.com to our new executive owner exec@newcorp.com. Please let me know what documents are required.",
            status="OPEN",
            priority="MEDIUM",
            category="ACCOUNT",
            customer_name="Emma Watson",
            customer_email="emma.watson@newcorp.com",
            assigned_agent=charlie
        )
        
        Message.objects.create(
            ticket=t3,
            sender="CUSTOMER",
            content="Our CEO has departed. We need to transfer ownership of the organization account from ceo@oldcorp.com to our new executive owner exec@newcorp.com. Please let me know what documents are required."
        )
        
        AISuggestion.objects.create(
            ticket=t3,
            suggested_reply="Hi Emma, to verify security credentials and process an account ownership transfer, we require a written request on your official company letterhead signed by a company director or executive. Please attach the signed document to this ticket.",
            confidence_score=0.95,
            classification_reason="Ticket requests transfer of owner credentials, account logins, and email changes. Categorized as ACCOUNT with medium priority."
        )

        # Ticket 4 (General Inquiry)
        t4 = Ticket.objects.create(
            title="Inquiry on API rate limiting rules",
            description="Quick question: What is the maximum number of requests allowed per minute on the free tier vs the startup tier? I couldn't find a clear table in your documentation site.",
            status="RESOLVED",
            priority="LOW",
            category="GENERAL",
            customer_name="David Brown",
            customer_email="david@devshop.net",
            assigned_agent=alice
        )
        
        Message.objects.create(
            ticket=t4,
            sender="CUSTOMER",
            content="Quick question: What is the maximum number of requests allowed per minute on the free tier vs the startup tier? I couldn't find a clear table in your documentation site."
        )
        
        Message.objects.create(
            ticket=t4,
            sender="AGENT",
            content="Hi David, the free tier limits requests to 60 per minute. The Startup tier allows up to 1000 requests per minute. You can read more about rate limits at https://docs.supportportal.com/rate-limiting."
        )
        
        AISuggestion.objects.create(
            ticket=t4,
            suggested_reply="Hi David, our rate limiting guidelines are as follows: Free tier has a burst capacity of 60 RPM, and Startup tier has a limit of 1,000 RPM. Let us know if you require custom enterprise plan metrics.",
            confidence_score=0.97,
            classification_reason="Ticket consists of general documentation request and non-breaking question. Categorized as GENERAL with low priority."
        )

        self.stdout.write(self.style.SUCCESS(f"Seeded {Ticket.objects.count()} tickets and {Message.objects.count()} messages."))
        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
