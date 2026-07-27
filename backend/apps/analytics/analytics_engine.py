import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from apps.tickets.models import Ticket, Message, Agent
from django.db.models import F

class TicketAnalyticsEngine:
    """
    Data analysis service powered by Pandas.
    Extracts tickets and messaging records to compute support operational metrics,
    queue volumes, agent workloads, and response time performance.
    """
    
    @staticmethod
    def get_dashboard_metrics() -> dict:
        """
        Compiles all metrics into a comprehensive analytical report.
        """
        # Fetch ticket records
        tickets_queryset = Ticket.objects.all().values(
            'id', 'title', 'status', 'priority', 'category', 
            'assigned_agent__name', 'created_at', 'updated_at'
        )
        
        if not tickets_queryset.exists():
            return {
                "total_tickets": 0,
                "category_distribution": {},
                "priority_distribution": {},
                "status_distribution": {},
                "daily_volume_trends": [],
                "agent_workloads": {},
                "average_response_time_hours": 0.0
            }
            
        # Convert queryset to Pandas DataFrame
        df_tickets = pd.DataFrame(list(tickets_queryset))
        
        # Parse timezone-aware datetime columns
        df_tickets['created_at'] = pd.to_datetime(df_tickets['created_at'])
        df_tickets['updated_at'] = pd.to_datetime(df_tickets['updated_at'])
        
        # 1. Basic distribution metrics
        total_tickets = int(df_tickets.shape[0])
        
        category_counts = df_tickets['category'].value_counts().to_dict()
        category_dist = {k: int(v) for k, v in category_counts.items()}
        
        priority_counts = df_tickets['priority'].value_counts().to_dict()
        priority_dist = {k: int(v) for k, v in priority_counts.items()}
        
        status_counts = df_tickets['status'].value_counts().to_dict()
        status_dist = {k: int(v) for k, v in status_counts.items()}
        
        # 2. Daily volume trends (group by day)
        # Create a date column (without time)
        df_tickets['date'] = df_tickets['created_at'].dt.strftime('%Y-%m-%d')
        daily_trends = df_tickets.groupby('date').size().reset_index(name='count')
        daily_trends_list = daily_trends.to_dict(orient='records')
        
        # 3. Agent workload distribution
        # Fill missing agent names with "Unassigned"
        df_tickets['assigned_agent__name'] = df_tickets['assigned_agent__name'].fillna('Unassigned')
        agent_counts = df_tickets['assigned_agent__name'].value_counts().to_dict()
        agent_workloads = {k: int(v) for k, v in agent_counts.items()}
        
        # 4. Compute Average Response Time
        avg_response_hours = TicketAnalyticsEngine._calculate_average_response_time(df_tickets)
        
        return {
            "total_tickets": total_tickets,
            "category_distribution": category_dist,
            "priority_distribution": priority_dist,
            "status_distribution": status_dist,
            "daily_volume_trends": daily_trends_list,
            "agent_workloads": agent_workloads,
            "average_response_time_hours": float(np.round(avg_response_hours, 2))
        }

    @staticmethod
    def _calculate_average_response_time(df_tickets: pd.DataFrame) -> float:
        """
        Calculates average response time in hours from ticket creation to first Agent message.
        """
        # Fetch all messages sent by support Agents
        agent_messages = Message.objects.filter(sender='AGENT').values('ticket_id', 'created_at')
        
        if not agent_messages.exists():
            return 0.0
            
        df_messages = pd.DataFrame(list(agent_messages))
        df_messages['created_at'] = pd.to_datetime(df_messages['created_at'])
        
        # Group messages by ticket_id and extract the earliest created_at (first reply)
        df_first_reply = df_messages.groupby('ticket_id')['created_at'].min().reset_index()
        df_first_reply.columns = ['id', 'first_reply_at']
        
        # Merge ticket creation timestamps with first reply timestamps
        df_merged = pd.merge(df_tickets[['id', 'created_at']], df_first_reply, on='id', how='inner')
        
        # Compute time difference in hours
        duration_seconds = (df_merged['first_reply_at'] - df_merged['created_at']).dt.total_seconds()
        duration_hours = duration_seconds / 3600.0
        
        # Return mean response time
        if len(duration_hours) > 0:
            return float(duration_hours.mean())
        return 0.0
