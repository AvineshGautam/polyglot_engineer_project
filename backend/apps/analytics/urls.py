from django.urls import path
from .views import SupportDashboardAnalyticsView

urlpatterns = [
    path('dashboard/', SupportDashboardAnalyticsView.as_view(), name='analytics-dashboard'),
]
