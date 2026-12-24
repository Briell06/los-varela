import shutil
from pathlib import Path

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from api.models import Category, Product

SEED_DIR = Path(__file__).resolve().parents[2] / "seed"
FIXTURE_PATH = SEED_DIR / "catalog.json"


class Command(BaseCommand):
    help = (
        "Seed the catalog from the bundled fixture and media when the database "
        "is empty. Safe to run on every start."
    )

    def handle(self, *args, **options):
        if not FIXTURE_PATH.is_file():
            raise CommandError(f"Seed fixture not found: {FIXTURE_PATH}")

        self._copy_media()

        if Category.objects.exists() or Product.objects.exists():
            self.stdout.write("Catalog already has data; skipping seed.")
            return

        with transaction.atomic():
            call_command("loaddata", str(FIXTURE_PATH), verbosity=0)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {Category.objects.count()} categories and "
                f"{Product.objects.count()} products."
            )
        )

    def _copy_media(self):
        media_root = Path(settings.MEDIA_ROOT)
        for source in sorted(SEED_DIR.rglob("*")):
            if not source.is_file() or source == FIXTURE_PATH:
                continue
            destination = media_root / source.relative_to(SEED_DIR)
            destination.parent.mkdir(parents=True, exist_ok=True)
            if (
                not destination.exists()
                or destination.stat().st_size != source.stat().st_size
            ):
                shutil.copy2(source, destination)
