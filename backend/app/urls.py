from django.contrib import admin
from django.urls import path, include

from ads.routers import router as router_ads

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/ads/', include(router_ads.urls)),
]
