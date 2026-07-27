from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.db import connection

from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from apps.tickets.views import RegisterView, MeView


def health_check(request):
    health = {
        "status": "healthy",
        "services": {"backend": "online", "database": "offline"}
    }
    try:
        connection.ensure_connection()
        health["services"]["database"] = "online"
    except Exception as e:
        health["status"] = "degraded"
        health["services"]["database"] = f"error: {str(e)}"
    return JsonResponse(health, status=200 if health["status"] == "healthy" else 503)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('health/', health_check, name='health-check'),

    # Application APIs
    path('api/v1/', include('apps.tickets.urls')),
    path('api/v1/analytics/', include('apps.analytics.urls')),

    # Auth endpoints
    path('api/v1/auth/register/', RegisterView.as_view(), name='register'),
    path('api/v1/auth/me/', MeView.as_view(), name='me'),
    path('api/v1/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]