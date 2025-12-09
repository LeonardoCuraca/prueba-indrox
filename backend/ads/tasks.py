from celery import shared_task
from .models import Campaign
from external_services.AmazonAds.campaigns import AmazonAdsCampaigns

@shared_task
def update_campaign_statuses():
    campaigns = Campaign.objects.filter(external_id__isnull=False, status=Campaign.StatusChoices.PROCESSING)

    count = 0
    for campaign in campaigns:
        try:
            response = AmazonAdsCampaigns().get(campaign.external_id)
            
            campaign.status = response.get('status')
            campaign.save()

            count += 1
        except Exception as e:
            campaign.status = Campaign.StatusChoices.FAILED
            campaign.save()

    return f'Updated {count} campaigns'