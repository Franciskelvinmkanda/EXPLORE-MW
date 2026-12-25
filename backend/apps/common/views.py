from django.db import DatabaseError, connection
from django.http import JsonResponse
from django.views.decorators.http import require_GET

@require_GET
def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
    except DatabaseError:
        return JsonResponse({'status':'unavailable','service':'explore-mw-api','dependency':'database'},status=503)
    return JsonResponse({'status':'ok','service':'explore-mw-api','version':'v1','database':'ok'})
