from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from .analytics_engine import TicketAnalyticsEngine

class SupportDashboardAnalyticsView(APIView):
    """
    API endpoint returning aggregates and metrics computed by Pandas.
    """
    permission_classes = [AllowAny]

    def get(self, request, *args, **kwargs):
        try:
            metrics = TicketAnalyticsEngine.get_dashboard_metrics()
            return Response(metrics, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"Failed to compute ticket analytics: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
