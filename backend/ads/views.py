from rest_framework import viewsets

from external_services.AmazonAds.campaigns import AmazonAdsCampaigns

from .models import Campaign
from .serializers import CampaignSerializer

class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all()
    serializer_class = CampaignSerializer

    def perform_create(self, serializer):
        try:
            response = AmazonAdsCampaigns().create(serializer.validated_data)
        except Exception as e:
            raise Exception(str(e))
        serializer.save(external_id=response['id'], status=response['status'])
        