from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .ml_model import (
    get_dataset_stats,
    get_model_comparison,
    get_feature_importance,
    get_correlation_matrix,
    predict_single,
    get_feature_ranges,
    FEATURE_NAMES,
)


@api_view(['GET'])
def dataset_stats(request):
    """Overall dataset statistics."""
    return Response(get_dataset_stats())


@api_view(['GET'])
def model_comparison(request):
    """Accuracy, confusion matrix and report for all 5 classifiers."""
    return Response(get_model_comparison())


@api_view(['GET'])
def feature_importance(request):
    """Top-15 features by Random Forest importance."""
    return Response(get_feature_importance())


@api_view(['GET'])
def correlation_matrix(request):
    """Correlation matrix for the top 6 features + diagnosis."""
    return Response(get_correlation_matrix())


@api_view(['GET'])
def feature_ranges(request):
    """Min / max / mean / std for every feature (used to power sliders)."""
    return Response(get_feature_ranges())


@api_view(['POST'])
def predict(request):
    """
    POST body: { "features": { "mean radius": 14.5, ... } }
    Returns prediction + probability breakdown.
    """
    feature_values = request.data.get('features', {})
    if not feature_values:
        return Response(
            {'error': 'No features provided. Send {"features": {"mean radius": 14.5, ...}}'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Validate that all provided keys are real feature names
    unknown = [k for k in feature_values if k not in FEATURE_NAMES]
    if unknown:
        return Response(
            {'error': f'Unknown features: {unknown}. Valid names: {FEATURE_NAMES}'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        result = predict_single(feature_values)
        return Response(result)
    except Exception as exc:
        return Response({'error': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
