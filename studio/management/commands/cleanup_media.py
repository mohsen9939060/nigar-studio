"""manage.py cleanup_media: list unused media; delete it only with --delete."""
from django.core.management.base import BaseCommand, CommandError

from ...services import cleanup


def mb(size):
    return f"{size / 1048576:.1f} MB"


class Command(BaseCommand):
    help = "List media that no project or saved version uses. Nothing is deleted without --delete."

    def add_arguments(self, parser):
        parser.add_argument("--delete", action="store_true", help="delete what is listed (cannot be undone)")
        parser.add_argument("--min-age-days", type=float, default=1.0, help="skip newer items (default: 1)")

    def handle(self, *args, **options):
        if options["min_age_days"] < 0:
            raise CommandError("--min-age-days cannot be negative")
        try:
            unused, orphans = cleanup.scan(options["min_age_days"])
        except cleanup.UnreadableData as error:
            raise CommandError(f"Stopped, nothing deleted: the data of {error} cannot be read.")
        for a in unused:
            self.stdout.write(f"unused  #{a.pk}  {a.kind}  {mb(a.size)}  {a.name}")
        for path in orphans:
            self.stdout.write(f"orphan  {mb(path.stat().st_size)}  {path}")
        total = sum(a.size for a in unused) + sum(p.stat().st_size for p in orphans)
        self.stdout.write(f"{len(unused)} unused media, {len(orphans)} orphan files, {mb(total)} in total.")
        if options["delete"]:
            cleanup.delete(unused, orphans)
            self.stdout.write(self.style.SUCCESS("Deleted."))
        elif unused or orphans:
            self.stdout.write("Nothing was deleted. Check the list, take a backup, then run again with --delete.")
