import unittest, sqlite3
from datetime import date,datetime,timezone
import holiday_core as h
class TestHoliday(unittest.TestCase):
 def setUp(self):
    self.db=sqlite3.connect(":memory:")
    h.initialize(self.db)
 def test_switch(self):
    self.assertFalse(h.active(date(2026,12,27)))
    self.assertTrue(h.active(date(2026,12,28)))
    self.assertTrue(h.active(date(2027,1,10)))
    self.assertFalse(h.active(date(2027,1,11)))
    self.assertTrue(h.active(datetime(2026,12,27,21,tzinfo=timezone.utc)))
 def test_prediction(self):
    d=date(2026,12,28)
    self.assertEqual(h.open_prediction(self.db,1,d),h.open_prediction(self.db,1,d))
    self.assertNotEqual(h.open_prediction(self.db,1,d),h.open_prediction(self.db,1,date(2026,12,29)))
    self.assertEqual(len(h.collection(self.db,1,date(2027,1,10))),2)
    self.assertEqual(h.collection(self.db,2,d),[])
    self.assertEqual(h.expire_predictions(self.db,date(2027,1,11)),2)
    self.assertEqual(h.collection(self.db,1,date(2027,1,11)),[])
 def test_media_and_permissions(self):
    d=date(2026,12,28)
    self.assertTrue(h.add_media(self.db,"max",1,7,"photo","x",d))
    self.assertFalse(h.add_media(self.db,"max",1,7,"photo","x",d))
    self.assertTrue(h.add_media(self.db,"max",2,7,"video","y",d,True))
    self.assertEqual(h.album_candidates(self.db),[("2026-12-28","video","y")])
 def test_slots(self):
    d=date(2026,12,28)
    self.assertTrue(h.claim_slot(self.db,"morning",d))
    self.assertFalse(h.claim_slot(self.db,"morning",d))
    self.assertFalse(h.claim_slot(self.db,"tip",d))
    self.assertNotIn("evening",dict(h.schedule(date(2026,12,31))))
    self.assertEqual(dict(h.schedule(date(2027,1,1)))["morning"],"11:30")
 def test_mood(self):
    d=date(2026,12,28)
    h.checkin(self.db,1,"am","Оливье",d)
    h.checkin(self.db,1,"am","Коньки",d)
    self.assertEqual(self.db.execute("SELECT mood FROM holiday_checkins").fetchall(),[("Коньки",)])
if __name__=="__main__":unittest.main()
