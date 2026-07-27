from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AgentViewSet, TicketViewSet, MessageViewSet, MyTicketsViewSet

router = DefaultRouter()
router.register(r'agents', AgentViewSet, basename='agent')
router.register(r'tickets', TicketViewSet, basename='ticket')
router.register(r'messages', MessageViewSet, basename='message')
router.register(r'my-tickets', MyTicketsViewSet, basename='my-ticket')

urlpatterns = [
    path('', include(router.urls)),
]
