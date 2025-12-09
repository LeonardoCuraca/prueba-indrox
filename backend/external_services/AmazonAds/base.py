from django.conf import settings

from requests import Session

class AmazonAdsBase:
    def __init__(self, region: str = "na"):
        self.base_url = f'https://advertising-api.amazon.com' if region == 'na' else f'https://advertising-api-{region}.amazon.com'
        self.headers = {
            'Amazon-Advertising-API-ClientId': settings.AMAZON_ADS_CLIENT_ID,
            'Authorization': f'Bearer {settings.AMAZON_ADS_TOKEN}',
            'Amazon-Advertising-API-Scope': settings.AMAZON_ADS_SCOPE,
        }
        self.session = Session()
        self.session.headers.update(self.headers)