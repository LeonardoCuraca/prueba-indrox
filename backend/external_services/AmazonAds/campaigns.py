import random
import uuid
import time

from .base import AmazonAdsBase

class AmazonAdsCampaigns(AmazonAdsBase):
    def create(self, data):
        # response = self.session.post(f'{self.base_url}/sp/campaigns', json=data)
        time.sleep(1)

        if random.random() < 0.2: # 20% chance of failure
            raise Exception('429 Too Many Requests')

        return {
            'id': f'AMZ-{uuid.uuid4()}',
            'status': random.choice(['PROCESSING', 'ACTIVE']),
        }
    
    def get(self, id):
        # response = self.session.get(f'{self.base_url}/sp/campaigns/{id}')
        response = {
            'id': id,
            'status': 'ACTIVE',
        }
        return response