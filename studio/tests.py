import io
import json
import re
import shutil
import tempfile
import zipfile
from datetime import timedelta
from pathlib import Path
from django.utils import timezone
from unittest import mock

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import CommandError, call_command
from django.test import TestCase, override_settings

from .models import Asset, Project, ProjectVersion
from .services import ai, bundle

PNG = (b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89"
       b"\x00\x00\x00\rIDATx\x9cc\xf8\xff\xff?\x00\x05\xfe\x02\xfe\xa7\x9a\xa0\xa0\x00\x00\x00\x00IEND\xaeB`\x82")


_MEDIA = tempfile.mkdtemp(prefix="nigar-test-media-")


def tearDownModule():
    shutil.rmtree(_MEDIA, ignore_errors=True)


def js(r):
    return json.loads(r.content.decode("utf-8"))


@override_settings(MEDIA_ROOT=_MEDIA)
class ProjectAPI(TestCase):
    def test_crud_and_duplicate(self):
        r = self.client.post("/api/projects/", json.dumps({"title": "درس ۱", "data": {"scenes": [{"id": "a", "type": "title"}], "lang": "ku"}}), "application/json")
        self.assertEqual(r.status_code, 200)
        pid = js(r)["id"]
        self.assertEqual(js(r)["scenes"], 1)
        self.assertEqual(js(self.client.get(f"/api/projects/{pid}/"))["data"]["lang"], "ku")
        r = self.client.put(f"/api/projects/{pid}/", json.dumps({"title": "x", "data": {"scenes": []}, "duration": 12.5}), "application/json")
        self.assertTrue(js(r)["ok"])
        p = Project.objects.get(pk=pid)
        self.assertEqual((p.title, p.scenes_count, p.duration), ("x", 0, 12.5))
        d = js(self.client.post(f"/api/projects/{pid}/"))
        self.assertNotEqual(d["id"], pid)
        self.assertEqual(Project.objects.count(), 2)
        self.assertTrue(js(self.client.delete(f"/api/projects/{pid}/"))["ok"])

    def test_rejects_bad_data(self):
        r = self.client.post("/api/projects/", "not json", "application/json")
        self.assertEqual(r.status_code, 400)
        r = self.client.post("/api/projects/", json.dumps({"data": {"scenes": "nope"}}), "application/json")
        self.assertEqual(r.status_code, 400)

    def test_version_history(self):
        p = Project.objects.create(title="t", data=json.dumps({"scenes": [{"id": "1"}]}))
        self.client.put(f"/api/projects/{p.pk}/", json.dumps({"data": {"scenes": [{"id": "1"}, {"id": "2"}]}}), "application/json")
        self.assertEqual(ProjectVersion.objects.filter(project=p).count(), 1)   # previous state saved
        self.client.post(f"/api/projects/{p.pk}/versions/", json.dumps({"note": "milestone"}), "application/json")
        vs = js(self.client.get(f"/api/projects/{p.pk}/versions/"))["versions"]
        self.assertEqual(len(vs), 2)
        old = [v for v in vs if v["auto"]][0]
        r = self.client.post(f"/api/projects/{p.pk}/versions/{old['id']}/restore/")
        self.assertEqual(len(js(r)["data"]["scenes"]), 1)


@override_settings(MEDIA_ROOT=_MEDIA)
class AssetAPI(TestCase):
    def up(self, name="a.png", data=PNG, mime="image/png", kind="image", **extra):
        return self.client.post("/api/assets/", {"file": SimpleUploadedFile(name, data, content_type=mime), "kind": kind, **extra})

    def test_upload_dedupe_serve_delete(self):
        r = self.up(w="1", h="1")
        self.assertEqual(r.status_code, 200)
        a = js(r)
        self.assertEqual(a["w"], 1)
        r2 = self.up(name="copy.png")
        self.assertTrue(js(r2)["dedup"])
        self.assertEqual(Asset.objects.count(), 1)
        f = self.client.get(a["url"])
        self.assertEqual(f.status_code, 200)
        self.assertEqual(b"".join(f.streaming_content), PNG)
        self.assertEqual(f["Content-Type"], "image/png")
        self.assertTrue(js(self.client.delete(f"/api/assets/{a['id']}/"))["ok"])

    def test_delete_of_a_used_asset_needs_force(self):
        a = js(self.up(w="1", h="1"))
        url = f"/api/assets/{a['id']}/"
        used = json.dumps({"scenes": [{"data": {"img": {"asset": a["id"]}}}]})
        p = Project.objects.create(title="uses it", data=used)
        old = Project.objects.create(title="used it before", data='{"scenes":[]}')
        ProjectVersion.objects.create(project=old, data=used)
        r = self.client.delete(url)
        self.assertEqual(r.status_code, 409)
        self.assertEqual((js(r)["projects"], js(r)["history"]), ([p.title], [old.title]))
        self.assertTrue(Asset.objects.filter(pk=a["id"]).exists())
        self.assertEqual(self.client.delete(url + "?force=1").status_code, 200)
        self.assertFalse(Asset.objects.filter(pk=a["id"]).exists())

    def test_rejects_wrong_type(self):
        self.assertEqual(self.up(name="x.exe", data=b"MZ", mime="application/x-msdownload").status_code, 415)
        self.assertEqual(self.up(kind="nonsense").status_code, 400)
        self.assertEqual(self.up(kind="video").status_code, 415)      # a PNG is not a video

    MP4 = b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom" + b"\x00" * 64

    def test_video_upload_list_filter_and_serve(self):
        r = self.up(name="clip.mp4", data=self.MP4, mime="video/mp4", kind="video", dur="4.5", w="1280", h="720")
        self.assertEqual(r.status_code, 200, r.content)
        a = js(r)
        self.assertEqual((a["kind"], a["mime"]), ("video", "video/mp4"))
        self.assertAlmostEqual(Asset.objects.get(pk=a["id"]).duration, 4.5)
        self.up()                                                   # one image as well
        self.assertEqual([x["id"] for x in js(self.client.get("/api/assets/?kind=video"))["assets"]], [a["id"]])
        self.assertEqual(len(js(self.client.get("/api/assets/"))["assets"]), 2)
        f = self.client.get(a["url"])
        self.assertEqual((f.status_code, f["Content-Type"]), (200, "video/mp4"))
        self.assertEqual(b"".join(f.streaming_content), self.MP4)
        self.assertEqual(self.up(name="c.mov", data=self.MP4, mime="video/quicktime", kind="video").status_code, 200)
        self.assertEqual(self.up(name="c.exe", data=b"MZ", mime="application/x-msdownload", kind="video").status_code, 415)
        self.assertEqual(self.up(name="m.mp4", data=self.MP4 + b"x", mime="video/mp4", kind="audio").status_code, 200)   # old behaviour kept: mp4/webm still accepted as audio
    @override_settings()
    def test_too_large(self):
        from . import views
        with mock.patch.object(views, "MAX_ASSET_BYTES", 10):
            self.assertEqual(self.up().status_code, 413)


@override_settings(MEDIA_ROOT=_MEDIA)
class BundleTests(TestCase):
    def test_roundtrip_remaps_assets(self):
        a = bundle.store(PNG, "pic.png", "image", "image/png", 1, 1)
        data = {"scenes": [{"id": "s", "type": "image", "data": {"asset": a.pk}}], "audio": {"music": {"asset": None}}}
        p = Project.objects.create(title="باندل", data=json.dumps(data))
        r = self.client.get(f"/api/projects/{p.pk}/bundle/")
        self.assertEqual(r.status_code, 200)
        z = zipfile.ZipFile(io.BytesIO(r.content))
        self.assertIn("project.json", z.namelist())
        self.assertTrue(any(n.startswith("assets/") for n in z.namelist()))
        Asset.objects.all().delete()
        r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("p.nigar", r.content)})
        self.assertEqual(r.status_code, 200, r.content)
        q = Project.objects.get(pk=js(r)["id"])
        new_id = q.payload()["scenes"][0]["data"]["asset"]
        self.assertEqual(Asset.objects.get(pk=new_id).size, len(PNG))

    def test_video_asset_survives_bundle_roundtrip(self):
        v = bundle.store(b"\x00\x00\x00\x18ftypmp42" + b"\x01" * 40, "c.mp4", "video", "video/mp4", 640, 360, 3.5)
        data = {"scenes": [{"id": "s", "type": "clip", "data": {"asset": v.pk, "start": 1.0}}]}
        p = Project.objects.create(title="clip", data=json.dumps(data))
        blob = self.client.get(f"/api/projects/{p.pk}/bundle/").content
        Asset.objects.all().delete()
        r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("p.nigar", blob)})
        self.assertEqual(r.status_code, 200, r.content)
        new_id = Project.objects.get(pk=js(r)["id"]).payload()["scenes"][0]["data"]["asset"]
        a = Asset.objects.get(pk=new_id)
        self.assertEqual((a.kind, a.mime, a.duration), ("video", "video/mp4", 3.5))

    def test_live_background_video_survives_bundle_roundtrip(self):
        """P.live.asset sits at project level (not inside a scene): the bundle must still carry and remap it"""
        v = bundle.store(b"\x00\x00\x00\x18ftypmp42" + b"\x02" * 40, "me.mp4", "video", "video/mp4", 1280, 720, 42.0)
        data = {"live": {"on": True, "asset": v.pk, "look": "dark", "dim": 0.3}, "scenes": [{"id": "s", "type": "title", "data": {"title": "x"}}]}
        p = Project.objects.create(title="live", data=json.dumps(data))
        blob = self.client.get(f"/api/projects/{p.pk}/bundle/").content
        Asset.objects.all().delete()
        r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("p.nigar", blob)})
        self.assertEqual(r.status_code, 200, r.content)
        live = Project.objects.get(pk=js(r)["id"]).payload()["live"]
        a = Asset.objects.get(pk=live["asset"])
        self.assertEqual((a.kind, a.duration, live["look"], live["dim"], live["on"]), ("video", 42.0, "dark", 0.3, True))

    def test_live_settings_are_saved_as_given(self):
        pid = js(self.client.post("/api/projects/", json.dumps({"data": {"scenes": [], "live": {"on": True, "asset": 3, "delay": 1.5}}}), "application/json"))["id"]
        self.assertEqual(js(self.client.get(f"/api/projects/{pid}/"))["data"]["live"], {"on": True, "asset": 3, "delay": 1.5})

    def test_import_cannot_plant_an_html_asset(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("assets/1.html", "<script>1</script>")
            z.writestr("project.json", json.dumps({"magic": bundle.MAGIC, "data": {"scenes": []},
                                                   "assets": [{"id": 1, "ext": "html", "mime": "text/html"}]}))
        self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("a.nigar", buf.getvalue())})
        a = Asset.objects.get()
        self.assertEqual(a.mime, "application/octet-stream")
        Asset.objects.filter(pk=a.pk).update(mime="text/html")  # a row imported by an older version
        self.assertEqual(self.client.get(f"/asset/{a.pk}/")["Content-Type"], "application/octet-stream")

    def test_import_garbage(self):
        r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("x.nigar", b"garbage")})
        self.assertEqual(r.status_code, 400)


@override_settings(MEDIA_ROOT=_MEDIA)
class BackupTests(TestCase):
    def make(self):
        a = bundle.store(PNG, "pic.png", "image", "image/png")
        data = json.dumps({"scenes": [{"bg": {"asset": a.pk}}]})
        p = Project.objects.create(title="سلام", data=data, starred=True)
        Asset.objects.filter(pk=a.pk).update(project=p)
        ProjectVersion.objects.create(project=p, data=data, note="v", auto=False)
        return a, p

    def download(self):
        return b"".join(self.client.get("/api/backup/").streaming_content)

    def upload(self, blob):
        return self.client.post("/api/backup/restore/", {"file": SimpleUploadedFile("b.zip", blob)})

    def test_roundtrip_into_empty_database(self):
        a, p = self.make()
        stamp = p.updated_at
        blob = self.download()
        a.file.delete(save=False)
        Project.objects.all().delete()
        Asset.objects.all().delete()
        self.assertEqual(js(self.upload(blob)), {"ok": True, "projects": 1, "assets": 1})
        q, b = Project.objects.get(), Asset.objects.get()
        self.assertEqual((q.title, q.starred, q.updated_at), ("سلام", True, stamp))
        self.assertEqual(q.payload()["scenes"][0]["bg"]["asset"], b.pk)
        self.assertEqual(json.loads(q.versions.get().data)["scenes"][0]["bg"]["asset"], b.pk)
        self.assertEqual(b.project_id, q.pk)
        with b.file.open("rb") as fh:
            self.assertEqual(fh.read(), PNG)

    def test_backup_copes_with_non_finite_numbers_stored_by_old_versions(self):
        a, p = self.make()
        bad = '{"scenes":[{"bg":{"asset":%d}}],"x":NaN,"y":[Infinity,-Infinity]}' % a.pk
        Project.objects.filter(pk=p.pk).update(data=bad, duration=float("inf"))
        p.versions.update(data=bad, duration=float("inf"))
        Asset.objects.filter(pk=a.pk).update(duration=float("inf"))
        blob = self.download()
        with zipfile.ZipFile(io.BytesIO(blob)) as z:  # the backup itself must be standard JSON
            json.loads(z.read("backup.json"), parse_constant=self.fail)
        self.assertEqual(Project.objects.get().data, bad)  # backing up never changes existing rows
        a.file.delete(save=False)
        Project.objects.all().delete()
        Asset.objects.all().delete()
        self.assertEqual(self.upload(blob).status_code, 200)
        q = Project.objects.get()
        for data in (q.data, q.versions.get().data):
            d = json.loads(data, parse_constant=self.fail)
            self.assertEqual((d["x"], d["y"]), (None, [None, None]))
        self.assertEqual((q.duration, q.versions.get().duration, Asset.objects.get().duration), (0, 0, 0))

    def test_restores_a_backup_that_already_contains_non_finite_numbers(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:  # what versions before 1.23.4 could write
            z.writestr("backup.json", '{"magic":"nigar-studio-backup","format":1,"assets":[],"projects":['
                       '{"id":1,"title":"t","lang":"fa","data":{"scenes":[],"x":NaN},"duration":Infinity,'
                       '"scenes_count":0,"starred":false,"versions":[]}]}')
        self.assertEqual(self.upload(buf.getvalue()).status_code, 200)
        self.assertEqual(Project.objects.get().payload(), {"scenes": [], "x": None})

    def test_very_deep_old_row_is_restored_with_everything_else(self):
        a, p = self.make()
        deep = '{"scenes":[],"x":%s{"asset":%d}%s}' % ("[" * 2000, a.pk, "]" * 2000)  # saved before the depth limit
        old = Project.objects.create(title="deep", data=deep)
        ProjectVersion.objects.create(project=old, data=deep)
        blob = self.download()
        self.assertEqual(Project.objects.get(pk=old.pk).data, deep)  # existing rows are not changed
        a.file.delete(save=False)
        Project.objects.all().delete()
        Asset.objects.all().delete()
        self.assertEqual(js(self.upload(blob)), {"ok": True, "projects": 2, "assets": 1})
        new = '"asset":%d}' % Asset.objects.get().pk
        q = Project.objects.get(title="deep")
        for data in (q.data, q.versions.get().data, Project.objects.get(title="سلام").data):
            self.assertIn(new, data)

    def test_restore_only_adds_and_repairs_lost_files(self):
        a, p = self.make()
        blob = self.download()
        a.file.delete(save=False)
        self.assertEqual(js(self.upload(blob))["assets"], 0)
        self.assertEqual((Project.objects.count(), Asset.objects.count()), (2, 1))
        a.refresh_from_db()
        self.assertTrue(a.file.storage.exists(a.file.name))

    def test_malformed_input_changes_nothing(self):
        def packed(meta):
            buf = io.BytesIO()
            with zipfile.ZipFile(buf, "w") as z:
                z.writestr("backup.json", meta)
                z.writestr("assets/1", b"fresh bytes")
            return buf.getvalue()

        asset = {"id": 1, "name": "x", "kind": "image", "mime": "text/html", "width": 0, "height": 0,
                 "duration": 0, "source": "upload"}
        head = {"magic": "nigar-studio-backup", "format": 1}
        broken = json.dumps({**head, "assets": [asset], "projects": [{"data": []}]})
        for blob in (b"junk", packed("[]"), packed("{"), packed("[" * 100000), packed(broken)):
            r = self.upload(blob)
            self.assertEqual(r.status_code, 400)
        self.assertEqual((Project.objects.count(), Asset.objects.count()), (0, 0))
        self.upload(packed(json.dumps({**head, "assets": [asset], "projects": []})))
        self.assertEqual(Asset.objects.get().mime, "application/octet-stream")


class BackupAccessTests(TestCase):
    """Without a login, backup and restore answer only requests from this machine."""

    def statuses(self, **meta):
        return self.client.get("/api/backup/", **meta).status_code, self.client.post("/api/backup/restore/", **meta).status_code

    def test_this_machine_is_served(self):
        for addr in ("127.0.0.1", "127.8.8.8", "::1", "::ffff:127.0.0.1"):
            self.assertEqual(self.statuses(REMOTE_ADDR=addr), (200, 400), addr)  # 400: no file was sent

    def test_other_machines_are_refused(self):
        for addr in ("192.168.1.20", "10.0.0.5", "2001:db8::1", "::ffff:192.168.1.20", "", "junk"):
            self.assertEqual(self.statuses(REMOTE_ADDR=addr), (403, 403), addr)

    def test_a_proxied_request_is_refused(self):
        for header in ("HTTP_X_FORWARDED_FOR", "HTTP_X_REAL_IP", "HTTP_FORWARDED"):
            self.assertEqual(self.statuses(REMOTE_ADDR="127.0.0.1", **{header: "203.0.113.9"}), (403, 403), header)

    @override_settings(LOGIN_REQUIRED=True)
    def test_with_login_on_the_account_decides(self):
        self.assertEqual(self.statuses(REMOTE_ADDR="192.168.1.20"), (401, 401))
        self.client.force_login(get_user_model().objects.create_user("owner", password="x"))
        self.assertEqual(self.statuses(REMOTE_ADDR="192.168.1.20"), (200, 400))


class AITests(TestCase):
    def test_extract_json_tolerates_fences_and_chatter(self):
        o = ai.extract_json('Here you go:\n```json\n{"title":"a {b}","scenes":[{"type":"title","data":{}}]}\n```\nThanks')
        self.assertEqual(o["title"], "a {b}")

    def test_not_configured(self):
        with override_settings(ANTHROPIC_API_KEY="", OLLAMA_URL=""):
            r = self.client.post("/api/ai/outline/", json.dumps({"topic": "x"}), "application/json")
            self.assertEqual(r.status_code, 503)

    def test_outline_with_mock_anthropic(self):
        reply = {"content": [{"type": "text", "text": json.dumps({"title": "T", "scenes": [
            {"type": "title", "data": {"title": "Hi"}, "narr": "hello"}, {"type": "bullets", "data": {"items": []}}, "junk"]})}]}
        with override_settings(ANTHROPIC_API_KEY="k"), mock.patch.object(ai, "_post", return_value=reply) as m:
            r = self.client.post("/api/ai/outline/", json.dumps({"topic": "x", "lang": "en"}), "application/json")
            self.assertEqual(r.status_code, 200)
            out = js(r)
            self.assertEqual(len(out["scenes"]), 2)       # junk dropped
            self.assertIn("English", m.call_args[0][1]["messages"][0]["content"])


@override_settings(MEDIA_ROOT=_MEDIA)
class Hardening(TestCase):
    """v1.3.1 — regression tests for the bug-fix pass."""

    def _put(self, pid, payload):
        return self.client.put(f"/api/projects/{pid}/", json.dumps(payload), "application/json")

    def test_bad_duration_is_not_a_500(self):
        r = self.client.post("/api/projects/", json.dumps({"duration": "abc", "data": {"scenes": []}}), "application/json")
        self.assertEqual(r.status_code, 200)
        pid = js(r)["id"]
        self.assertEqual(self._put(pid, {"duration": "NaN"}).status_code, 200)
        self.assertEqual(Project.objects.get(pk=pid).duration, 0)

    def test_auto_version_keeps_count_and_listing_backfills(self):
        p = Project.objects.create(title="t", data=json.dumps({"scenes": [{"id": "1"}, {"id": "2"}]}), scenes_count=2, duration=7)
        self._put(p.pk, {"data": {"scenes": [{"id": "1"}]}})
        v = ProjectVersion.objects.get(project=p)
        self.assertEqual((v.scenes_count, v.duration), (2, 7))
        v.scenes_count = 0                       # simulate a row written by an older version
        v.save()
        vs = js(self.client.get(f"/api/projects/{p.pk}/versions/"))["versions"]
        self.assertEqual(vs[0]["scenes"], 2)
        v.refresh_from_db()
        self.assertEqual(v.scenes_count, 2)      # stored, so it is never parsed again

    def test_conflict_detection(self):
        pid = js(self.client.post("/api/projects/", json.dumps({"data": {"scenes": []}}), "application/json"))["id"]
        stamp = js(self.client.get(f"/api/projects/{pid}/"))["updated"]
        r = self._put(pid, {"data": {"scenes": [{"id": "a"}]}, "base": stamp})          # first tab saves
        self.assertEqual(r.status_code, 200)
        r = self._put(pid, {"data": {"scenes": [{"id": "b"}]}, "base": stamp})          # second tab has a stale stamp
        self.assertEqual(r.status_code, 409)
        self.assertEqual(js(r)["error"], "conflict")
        r = self._put(pid, {"data": {"scenes": [{"id": "b"}]}, "base": stamp, "force": True})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self._put(pid, {"data": {"scenes": []}}).status_code, 200)     # old clients (no stamp) still work

    def test_zip_bomb_json_is_rejected(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("project.json", b" " * (bundle.MAX_JSON_BYTES + 1))   # tiny when compressed, huge when inflated
        r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("b.nigar", buf.getvalue())})
        self.assertEqual(r.status_code, 400)

    def test_timed_autosaves_prune_old_auto_versions(self):
        from . import views
        p = Project.objects.create(title="t", data='{"scenes":[],"n":0}')
        ProjectVersion.objects.create(project=p, data="{}", auto=False, note="manual")
        with mock.patch.object(views, "KEEP_AUTO_VERSIONS", 3), \
                mock.patch.object(views, "AUTO_VERSION_EVERY", timedelta(seconds=-1)):
            for n in range(1, 7):
                r = self.client.put(f"/api/projects/{p.pk}/", json.dumps({"data": {"scenes": [], "n": n}}), "application/json")
                self.assertEqual(r.status_code, 200)
        autos = [json.loads(v.data)["n"] for v in p.versions.filter(auto=True).order_by(*views.NEWEST_FIRST)]
        self.assertEqual(autos, [5, 4, 3])  # newest first, each holding the state before its save
        self.assertEqual(p.versions.filter(auto=False).count(), 1)  # manual versions are never pruned

    def test_autosaves_with_identical_timestamps_keep_the_newest(self):
        """A coarse clock (Windows) can stamp several saves alike; the id must then decide which one is newer."""
        with mock.patch("django.utils.timezone.now", return_value=timezone.now()):
            self.test_timed_autosaves_prune_old_auto_versions()

    def test_failed_import_leaves_no_asset_behind(self):
        """A bundle that fails after some files were stored must not leave rows or files."""
        def files():
            return {str(f) for f in Path(_MEDIA).rglob("*") if f.is_file()}

        first = {"id": 1, "ext": "png"}
        cases = {
            "second asset is broken": ({"scenes": []}, [first, {"id": 2, "ext": "png", "width": [1]}]),
            "project data is rejected": ({"scenes": 5}, [first]),
            "database refuses the row": ({"scenes": []}, [first, {"id": 2, "ext": "png", "width": 10 ** 30}]),
        }
        for name, (data, assets) in cases.items():
            with self.subTest(name):
                buf = io.BytesIO()
                with zipfile.ZipFile(buf, "w") as z:
                    z.writestr("project.json", json.dumps({"magic": bundle.MAGIC, "data": data, "assets": assets}))
                    z.writestr("assets/1.png", PNG + name.encode())
                    z.writestr("assets/2.png", PNG + name.encode() + b"2")
                before = files()
                r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("b.nigar", buf.getvalue())})
                self.assertEqual(r.status_code, 400)
                self.assertEqual((Project.objects.count(), Asset.objects.count()), (0, 0))
                self.assertEqual(files(), before)

    def test_failed_import_keeps_assets_that_already_existed(self):
        a = bundle.store(PNG, "old.png", "image", "image/png")
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("project.json", json.dumps({"magic": bundle.MAGIC, "data": {"scenes": 5},
                                                   "assets": [{"id": 1, "ext": "png"}]}))
            z.writestr("assets/1.png", PNG)
        r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("b.nigar", buf.getvalue())})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(Asset.objects.get().pk, a.pk)
        self.assertTrue(a.file.storage.exists(a.file.name))

    def test_non_finite_asset_numbers_are_rejected(self):
        for field in ("duration", "width", "height"):
            for value in (float("nan"), float("inf"), float("-inf"), "nan", "inf"):
                with self.subTest(field=field, value=value):
                    buf = io.BytesIO()
                    with zipfile.ZipFile(buf, "w") as z:
                        z.writestr("project.json", json.dumps({"magic": bundle.MAGIC, "data": {"scenes": []},
                                                               "assets": [{"id": 1, "ext": "png", field: value}]}))
                        z.writestr("assets/1.png", PNG + f"{field}{value}".encode())
                    r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("b.nigar", buf.getvalue())})
                    self.assertEqual(r.status_code, 400)
                    self.assertEqual((Project.objects.count(), Asset.objects.count()), (0, 0))

    def test_upload_ignores_non_finite_numbers(self):
        self.client.raise_request_exception = False
        for i, value in enumerate(("inf", "-inf", "nan", "1e999")):
            with self.subTest(value):
                r = self.client.post("/api/assets/", {"kind": "image", "w": value, "h": value, "dur": value,
                                                      "file": SimpleUploadedFile("a.png", PNG + bytes([i]), "image/png")})
                self.assertEqual(r.status_code, 200)
                self.assertEqual((js(r)["w"], js(r)["h"], js(r)["dur"]), (0, 0, 0))

    def test_project_data_with_non_finite_numbers_is_rejected(self):
        self.client.raise_request_exception = False
        pid = js(self.client.post("/api/projects/", '{"data": {"scenes": []}}', "application/json"))["id"]
        before = Project.objects.get(pk=pid).data
        for value in ("NaN", "Infinity", "-Infinity", "1e999"):
            body = '{"data": {"scenes": [], "x": %s}}' % value
            with self.subTest(value):
                self.assertEqual(self.client.post("/api/projects/", body, "application/json").status_code, 400)
                self.assertEqual(self.client.put(f"/api/projects/{pid}/", body, "application/json").status_code, 400)
        self.assertEqual((Project.objects.count(), Project.objects.get(pk=pid).data), (1, before))

    def test_old_rows_with_non_finite_numbers_are_served_as_standard_json(self):
        def strict(r):
            self.assertEqual(r.status_code, 200)
            return json.loads(r.content, parse_constant=self.fail)

        a = bundle.store(PNG, "old.png", "image", "image/png")
        bad = '{"scenes":[{"bg":{"asset":%d}}],"x":NaN,"y":[Infinity,-Infinity]}' % a.pk
        p = Project.objects.create(title="old", data=bad, duration=float("inf"))
        v = ProjectVersion.objects.create(project=p, data=bad, duration=float("inf"))
        Asset.objects.filter(pk=a.pk).update(duration=float("inf"))
        self.assertEqual(strict(self.client.get(f"/api/projects/{p.pk}/"))["data"]["y"], [None, None])
        self.assertEqual(strict(self.client.get("/api/projects/"))["projects"][0]["duration"], 0)
        self.assertEqual(strict(self.client.get("/api/assets/"))["assets"][0]["dur"], 0)
        strict(self.client.get(f"/api/projects/{p.pk}/versions/"))
        blob = self.client.get(f"/api/projects/{p.pk}/bundle/").content
        with zipfile.ZipFile(io.BytesIO(blob)) as z:
            json.loads(z.read("project.json"), parse_constant=self.fail)
        strict(self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("b.nigar", blob)}))
        strict(self.client.post(f"/api/projects/{p.pk}/versions/{v.pk}/restore/"))

    def test_asset_used_by_a_very_deep_old_row_is_still_protected(self):
        a = bundle.store(PNG, "deep.png", "image", "image/png")
        Project.objects.create(title="deep", data='{"x":%s{"asset":%d}%s}' % ("[" * 2000, a.pk, "]" * 2000))
        self.assertEqual(self.client.delete(f"/api/assets/{a.pk}/").status_code, 409)
        self.assertTrue(Asset.objects.filter(pk=a.pk).exists())

    def test_too_deeply_nested_json_is_rejected(self):
        self.client.raise_request_exception = False
        j = "application/json"
        pid = js(self.client.post("/api/projects/", "{}", j))["id"]
        before = Project.objects.get(pk=pid).data
        for n in (500, 2000, 100000):
            deep = "[" * n + "]" * n
            data = '{"scenes":[],"x":%s}' % deep
            for body in ('{"data":%s}' % data, json.dumps({"data": data}), '{"title":%s}' % deep):
                with self.subTest(n=n, body=body[:20]):
                    self.assertEqual(self.client.post("/api/projects/", body, j).status_code, 400)
                    self.assertEqual(self.client.put(f"/api/projects/{pid}/", body, j).status_code, 400)
            self.assertLess(self.client.post(f"/api/projects/{pid}/versions/", deep, j).status_code, 500)
        self.assertEqual((Project.objects.count(), Project.objects.get(pk=pid).data), (1, before))

    def test_reasonably_nested_project_data_is_still_accepted(self):
        x = []
        for _ in range(150):
            x = [x]
        body = json.dumps({"data": {"scenes": [], "x": x}})
        self.assertEqual(self.client.post("/api/projects/", body, "application/json").status_code, 200)

    def test_malformed_bundles_are_rejected_not_500(self):
        good = {"magic": bundle.MAGIC, "data": {"scenes": []}}
        asset = [{"id": 1, "ext": "png", "width": [1]}]
        cases = {
            "root is a list": "[1]",
            "root is a string": '"x"',
            "assets is a number": json.dumps({**good, "assets": 5}),
            "assets is null": json.dumps({**good, "assets": None}),
            "bad asset number": json.dumps({**good, "assets": asset}),
            "nested too deep": "[" * 100000 + "]" * 100000,
            "deep data": '{"magic":"%s","data":{"scenes":[],"x":%s%s}}' % (bundle.MAGIC, "[" * 5000, "]" * 5000),
        }
        for name, text in cases.items():
            with self.subTest(name):
                buf = io.BytesIO()
                with zipfile.ZipFile(buf, "w") as z:
                    z.writestr("project.json", text)
                    z.writestr("assets/1.png", PNG)
                r = self.client.post("/api/projects/import/", {"file": SimpleUploadedFile("b.nigar", buf.getvalue())})
                self.assertEqual(r.status_code, 400)
        self.assertEqual(Project.objects.count(), 0)


class Misc(TestCase):
    def test_health_and_stats(self):
        self.assertTrue(js(self.client.get("/healthz"))["ok"])
        self.assertIn("projects", js(self.client.get("/api/stats/")))

    @override_settings(LOGIN_REQUIRED=True)
    def test_login_required(self):
        self.assertEqual(self.client.get("/api/projects/").status_code, 401)
        self.assertEqual(self.client.get("/").status_code, 302)


class Pages(TestCase):
    def test_home_editor_guide_login(self):
        r = self.client.get("/")
        self.assertContains(r, 'dir="rtl"')
        self.assertContains(r, "studio/js/engine/core.js")
        p = Project.objects.create(title="درس", data=json.dumps({"scenes": []}))
        r = self.client.get(f"/p/{p.pk}/")
        self.assertEqual(r.status_code, 200)
        for name in ("scenes_data.js", "export.js", "narrate.js", "boot.js"):
            self.assertContains(r, name)
        self.assertEqual(self.client.get("/p/9999/").status_code, 404)
        self.assertEqual(self.client.get("/guide/").status_code, 200)
        self.assertEqual(self.client.get("/accounts/login/").status_code, 200)

    def test_language_cookie_sets_direction(self):
        self.client.cookies["ns_lang"] = "en"
        self.assertContains(self.client.get("/"), 'dir="ltr"')
        self.client.cookies["ns_lang"] = "ku"
        r = self.client.get("/")
        self.assertContains(r, 'lang="ckb"')
        self.assertContains(r, 'dir="rtl"')

    def test_every_script_in_the_editor_exists(self):
        from pathlib import Path
        from .engine import scripts
        from .views import EDITOR_JS
        static = Path(__file__).resolve().parent / "static"
        base = static / "studio" / "js"
        for path in scripts():
            self.assertTrue((static / path).exists(), path)
        for n in EDITOR_JS:
            self.assertTrue((base / "editor" / f"{n}.js").exists(), n)


class DiagnosticsTests(TestCase):
    def _record(self):
        import logging
        import sys
        try:
            raise ValueError("secret-project-text")
        except ValueError:
            return logging.LogRecord("django.request", logging.ERROR, __file__, 1, "boom %s", ("secret-arg",), sys.exc_info())

    def test_log_line_has_type_and_location_but_no_message(self):
        from .logsafe import SafeFormatter
        record = self._record()
        record.status_code = 500
        line = SafeFormatter().format(record)
        self.assertIn("ValueError @ studio/tests.py:", line)
        self.assertIn("status=500", line)
        self.assertNotIn("secret", line)
        self.assertNotIn("\n", line)

    def test_tail_of_missing_file_is_empty(self):
        from .logsafe import tail
        self.assertEqual(tail("/nonexistent/studio.log"), [])

    def test_page_shows_version_and_no_secrets(self):
        from django.conf import settings
        r = self.client.get("/diagnostics/")
        self.assertContains(r, settings.STUDIO_VERSION)
        self.assertNotContains(r, settings.SECRET_KEY)


class EnvSetupTests(TestCase):
    def _run(self, root, *args, **env):
        import os
        import subprocess
        import sys
        from django.conf import settings
        clean = {k: v for k, v in os.environ.items() if k != "STUDIO_DB"}
        return subprocess.run([sys.executable, str(settings.BASE_DIR / "tools" / "env_setup.py"), "--root", str(root), *args],
                              check=True, capture_output=True, text=True, env={**clean, **env}).stdout.strip()

    def test_env_is_created_once_with_a_random_key(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / ".env.example").write_text("DJANGO_SECRET_KEY=change-me-to-a-long-random-string\n")
            self._run(root)
            first = (root / ".env").read_text()
            self.assertNotIn("change-me", first)
            self.assertGreater(len(first.strip().split("=", 1)[1]), 40)
            self._run(root)
            self.assertEqual((root / ".env").read_text(), first)

    def test_old_placeholder_key_is_reported_not_rewritten(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            text = "DJANGO_SECRET_KEY=change-me-to-a-long-random-string\n"
            (root / ".env.example").write_text(text)
            (root / ".env").write_text(text)
            self.assertIn("WARNING", self._run(root))
            self.assertEqual((root / ".env").read_text(), text)

    def test_database_choice(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            self.assertEqual(self._run(root, "--db"), "sqlite")
            (root / ".env").write_text(' STUDIO_DB = "postgres"\r\n')
            self.assertEqual(self._run(root, "--db"), "postgres")
            self.assertEqual(self._run(root, "--db", STUDIO_DB="sqlite"), "sqlite")


class EngineManifestTests(TestCase):
    def test_manifest_matches_the_engine_folder(self):
        from django.conf import settings
        from .engine import _M, scripts
        folder = settings.BASE_DIR / "studio" / "static" / "studio" / "js" / "engine"
        self.assertEqual(sorted(_M["files"]), sorted(p.stem for p in folder.glob("*.js")))
        self.assertEqual(len(_M["files"]), len(set(_M["files"])))
        for names in _M["skip"].values():
            self.assertLessEqual(set(names), set(_M["files"]))
        self.assertEqual(len(scripts()), len(_M["files"]))

    def test_home_loads_its_scripts_in_manifest_order(self):
        import re
        from .engine import scripts
        html = self.client.get("/").content.decode()
        found = re.findall(r"studio/js/engine/\w+\.js", html)
        self.assertEqual(found, scripts("home"))


@override_settings(MEDIA_ROOT=_MEDIA)
class CleanupTests(TestCase):
    def setUp(self):
        shutil.rmtree(Path(_MEDIA) / "assets", ignore_errors=True)

    def asset(self, n):
        return bundle.store(PNG + bytes([n]), f"{n}.png", "image", "image/png")

    def run_command(self, *args):
        out = io.StringIO()
        call_command("cleanup_media", *args, stdout=out)
        return out.getvalue()

    def test_only_unreferenced_media_is_deleted(self):
        a, second, background, in_history, unused = (self.asset(n) for n in range(5))
        p = Project.objects.create(data=json.dumps(
            {"theme": {"over": {"bgAsset": background.pk}}, "scenes": [{"data": {"asset": a.pk, "asset2": second.pk}}]}))
        ProjectVersion.objects.create(project=p, data=json.dumps({"scenes": [{"data": {"asset": in_history.pk}}]}))
        orphan = Path(_MEDIA) / "assets" / "zz" / "lost.bin"
        orphan.parent.mkdir(parents=True, exist_ok=True)
        orphan.write_bytes(b"x")

        listed = self.run_command("--min-age-days", "0")
        self.assertIn("1 unused media, 1 orphan files", listed)
        self.assertEqual(Asset.objects.count(), 5)
        self.assertTrue(orphan.exists())

        path = Path(unused.file.path)
        self.run_command("--min-age-days", "0", "--delete")
        self.assertEqual(set(Asset.objects.values_list("pk", flat=True)), {a.pk, second.pk, background.pk, in_history.pk})
        self.assertFalse(path.exists() or orphan.exists())
        self.assertTrue(all(Path(x.file.path).exists() for x in Asset.objects.all()))

    def test_recent_media_is_kept(self):
        self.asset(1)
        self.run_command("--delete")
        self.assertEqual(Asset.objects.count(), 1)

    def test_unreadable_project_stops_the_command(self):
        self.asset(1)
        Project.objects.create(data="{broken")
        with self.assertRaises(CommandError):
            self.run_command("--min-age-days", "0", "--delete")
        self.assertEqual(Asset.objects.count(), 1)

    def test_second_image_and_background_are_protected_and_remapped(self):
        second, background = self.asset(1), self.asset(2)
        data = {"theme": {"over": {"bgAsset": background.pk}}, "scenes": [{"data": {"asset2": second.pk}}]}
        Project.objects.create(data=json.dumps(data))
        for x in (second, background):
            self.assertEqual(self.client.delete(f"/api/assets/{x.pk}/").status_code, 409)
        bundle.remap(data, {second.pk: 70, background.pk: 80})
        self.assertEqual(bundle.asset_ids(data), {70, 80})

    def test_asset_keys_cover_the_engine_fields(self):
        keys = set()
        for f in (Path(settings.BASE_DIR) / "studio/static/studio/js").rglob("*.js"):
            text = f.read_text(encoding="utf-8")
            keys |= set(re.findall(r'F\("(\w+)", "asset"', text))
            keys |= set(re.findall(r'k: "(\w+)", t: "asset"', text))
        self.assertIn("asset2", keys)
        self.assertLessEqual(keys, set(bundle.ASSET_KEYS))
