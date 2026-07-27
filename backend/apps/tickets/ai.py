import os
import json
import boto3
from botocore.exceptions import ClientError
from django.conf import settings

class BedrockAIService:
    """
    AWS Bedrock integration client.
    Handles support ticket auto-classification, prioritization, and suggested responses.
    Provides offline deterministic mocking for local development when Bedrock is unavailable.
    """
    def __init__(self):
        self.mock_mode = os.getenv("AWS_BEDROCK_MOCK_MODE", "True") == "True"
        self.model_id = os.getenv("AWS_BEDROCK_MODEL_ID", "anthropic.claude-3-haiku-20240307-v1:0")
        self.region = os.getenv("AWS_DEFAULT_REGION", "us-east-1")
        self.endpoint_url = os.getenv("AWS_ENDPOINT_URL", None)

        if not self.mock_mode:
            # Create boto3 client for Bedrock runtime
            params = {
                "region_name": self.region
            }
            if self.endpoint_url:
                params["endpoint_url"] = self.endpoint_url
                
            self.client = boto3.client("bedrock-runtime", **params)
        else:
            self.client = None

    def analyze_ticket(self, title: str, description: str, tone: str = "PROFESSIONAL") -> dict:
        """
        Analyzes a support ticket and returns category, priority, confidence score,
        suggested response, sentiment, summary, and reasoning.
        """
        if self.mock_mode:
            return self._mock_analysis(title, description, tone)
        
        return self._live_analysis(title, description, tone)

    def _live_analysis(self, title: str, description: str, tone: str = "PROFESSIONAL") -> dict:
        """
        Invokes Claude 3 via AWS Bedrock to extract structural ticket metadata and response drafts.
        """
        system_prompt = (
            "You are an AI Customer Support Specialist. You analyze incoming tickets and respond in JSON format. "
            f"Your suggested response MUST be written in a {tone.upper()} tone. "
            "The tone choices are:\n"
            "- PROFESSIONAL: Polite, clear, objective, standard customer support tone.\n"
            "- EMPATHETIC: Highly supportive, warm, validating customer frustrations, understanding.\n"
            "- TECHNICAL: Detailed, precise, focus on troubleshooting details, logs, API details, instructions.\n"
            "- CONCISE: Direct, short, to the point, no fluff.\n\n"
            "Your output MUST be a valid JSON object matching this schema exactly:\n"
            "{\n"
            '  "category": "BILLING" | "TECHNICAL" | "ACCOUNT" | "GENERAL",\n'
            '  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",\n'
            '  "suggested_reply": "text...",\n'
            '  "confidence_score": 0.0 to 1.0,\n'
            '  "classification_reason": "text...",\n'
            '  "sentiment": "PLEASED" | "NEUTRAL" | "FRUSTRATED",\n'
            '  "summary": "concise 1-2 sentence TL;DR summarizing the ticket conversation so far."\n'
            "}\n"
            "Do not include any extra text, markup, or markdown wrapper blocks (like ```json). Return ONLY the raw JSON string."
        )

        user_content = f"Ticket Title: {title}\nTicket Description: {description}"
        
        # Payload for Anthropic Claude 3 models
        payload = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 1000,
            "system": system_prompt,
            "messages": [
                {
                    "role": "user",
                    "content": user_content
                }
            ],
            "temperature": 0.1
        }

        try:
            response = self.client.invoke_model(
                modelId=self.model_id,
                contentType="application/json",
                accept="application/json",
                body=json.dumps(payload)
            )
            
            response_body = json.loads(response.get("body").read().decode("utf-8"))
            content_text = response_body["content"][0]["text"].strip()
            
            # Clean possible model outputs formatting anomalies
            if content_text.startswith("```json"):
                content_text = content_text.split("```json")[1].split("```")[0].strip()
            elif content_text.startswith("```"):
                content_text = content_text.split("```")[1].split("```")[0].strip()

            return json.loads(content_text)
            
        except Exception as e:
            # Safe fallback if network issues or parsing fails
            return {
                "category": "GENERAL",
                "priority": "MEDIUM",
                "suggested_reply": f"Thank you for contacting us. We have received your query regarding '{title}' and our support team will get back to you shortly.",
                "confidence_score": 0.50,
                "classification_reason": f"Fallback applied due to Live Bedrock execution failure: {str(e)}",
                "sentiment": "NEUTRAL",
                "summary": "Fallback applied due to Bedrock failure."
            }

    def _mock_analysis(self, title: str, description: str, tone: str = "PROFESSIONAL") -> dict:
        """
        Executes local mock analysis to support quick offline validation.
        """
        text = (title + " " + description).lower()
        
        # 1. Detect Sentiment
        if any(w in text for w in ["angry", "terrible", "worst", "broken", "fail", "crash", "error", "horrible", "cannot", "issue", "bug", "urgent"]):
            sentiment = "FRUSTRATED"
        elif any(w in text for w in ["thanks", "thank you", "great", "awesome", "solved", "fixed", "perfect"]):
            sentiment = "PLEASED"
        else:
            sentiment = "NEUTRAL"

        # 2. Classify Category and draft basic response text
        if any(keyword in text for keyword in ["payment", "invoice", "charge", "billing", "card", "price", "refund", "subscription", "upgrade"]):
            category = "BILLING"
            priority = "HIGH"
            reason = "Detected payment, upgrade, or invoicing keywords."
            base_reply = f"your query regarding billing for '{title}'."
            summary = "Customer is inquiring about a billing mismatch, subscription upgrade, or payment charge issue."
        elif any(keyword in text for keyword in ["api", "bug", "crash", "error", "server", "code", "integration", "broken", "endpoint", "500", "exception"]):
            category = "TECHNICAL"
            priority = "URGENT"
            reason = "Detected engineering, API endpoints, or database error keywords."
            base_reply = f"the technical anomaly or crash you described in '{title}'."
            summary = "Customer is reporting a technical issue, bug, or endpoint failure on the platform."
        elif any(keyword in text for keyword in ["password", "login", "auth", "token", "permissions", "user", "account", "profile"]):
            category = "ACCOUNT"
            priority = "MEDIUM"
            reason = "Detected login authentication, authorization, or account ownership keywords."
            base_reply = f"your account login credentials and profile query for '{title}'."
            summary = "Customer requires assistance with account authentication, password reset, or profile permissions."
        else:
            category = "GENERAL"
            priority = "LOW"
            reason = "No specific technical or billing triggers. Categorized as general inquiry."
            base_reply = f"your support ticket regarding '{title}'."
            summary = "Customer sent a general request or query regarding SupportAI features."

        # 3. Shape response based on TONE
        tone_val = tone.upper()
        if tone_val == "EMPATHETIC":
            reply = (
                f"I completely understand how frustrating this must be, and I want to apologize for any inconvenience. "
                f"I am here to help you resolve {base_reply} as quickly as possible. "
                "I've verified your recent records. Please let me know if the billing card details are correct or if you'd like us to troubleshoot together."
            )
        elif tone_val == "TECHNICAL":
            reply = (
                f"SYSTEM DIAGNOSTIC UPDATE: Regarding {base_reply}. "
                "Our backend telemetry logs indicate a state error matching your description. "
                "Please verify your request headers, client API build version, and provide a tracer ID from your developers console."
            )
        elif tone_val == "CONCISE":
            reply = f"Received your ticket regarding {base_reply}. We are looking into this and will follow up shortly."
        else: # PROFESSIONAL or default
            reply = (
                f"Thank you for contacting SupportAI. I have retrieved the details regarding {base_reply}. "
                "Our team is currently reviewing your account configuration to resolve this. "
                "Could you please confirm if you have attempted a hard refresh, or if this happens across multiple browsers?"
            )
            
        return {
            "category": category,
            "priority": priority,
            "suggested_reply": reply,
            "confidence_score": 0.95,
            "classification_reason": f"Mock engine auto-classification: {reason}",
            "sentiment": sentiment,
            "summary": summary
        }
