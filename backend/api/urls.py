from django.urls import path
from . import views

urlpatterns = [
    path('stats/',          views.dataset_stats,     name='dataset-stats'),
    path('models/',         views.model_comparison,  name='model-comparison'),
    path('features/',       views.feature_importance,name='feature-importance'),
    path('correlation/',    views.correlation_matrix, name='correlation-matrix'),
    path('ranges/',         views.feature_ranges,    name='feature-ranges'),
    path('predict/',        views.predict,           name='predict'),
]
