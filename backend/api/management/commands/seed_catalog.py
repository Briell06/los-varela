from pathlib import Path

from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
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
        for source in sorted(SEED_DIR.rglob("*")):
            if not source.is_file() or source == FIXTURE_PATH:
                continue
            relative_path = source.relative_to(SEED_DIR).as_posix()
            data = source.read_bytes()

            try:
                if default_storage.exists(relative_path) and default_storage.size(
                    relative_path
                ) == len(data):
                    continue
                if default_storage.exists(relative_path):
                    default_storage.delete(relative_path)
            except NotImplementedError, OSError:
                pass

            saved_name = default_storage.save(relative_path, ContentFile(data))
            if saved_name != relative_path:
                raise CommandError(
                    "Storage saved seed media under an unexpected name: "
                    f"{saved_name} (expected {relative_path})"
                )
