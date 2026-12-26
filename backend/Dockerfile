FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

ENV DJANGO_SETTINGS_MODULE=config.settings.production

COPY requirements/base.txt /app/requirements/base.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r /app/requirements/base.txt

COPY . /app

RUN addgroup --system exploremw \
    && adduser --system --ingroup exploremw exploremw \
    && DJANGO_SETTINGS_MODULE=config.settings.development python manage.py collectstatic --noinput \
    && chown -R exploremw:exploremw /app

USER exploremw

EXPOSE 8000

# Keep the curated catalogue seed idempotent so a fresh production database
# receives the reviewed starter listing, and restarts safely reconcile it.
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed_blue_zebra_lodge && exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers ${WEB_CONCURRENCY:-2} --timeout 120"]
